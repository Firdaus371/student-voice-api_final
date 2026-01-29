"use client"

import { useState, useEffect } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Toaster, toast } from 'react-hot-toast'
// Import Ikon Profesional Lucide
import { 
  LayoutDashboard, Users, MessageSquare, ArrowLeft, 
  Trash2, Send, CheckCircle, Lock, Clock, AlertCircle, 
  Flame, Star, Filter, ShieldCheck, Search, Image as ImageIcon, X,
  Download, BarChart2, Paperclip, Camera, Phone, Mail, BookOpen
} from 'lucide-react'

export default function AdminDashboard() {
  const router = useRouter()
  
  // --- STATE DATA ---
  const [aspirations, setAspirations] = useState([])
  const [users, setUsers] = useState([]) 
  const [stats, setStats] = useState(null)
  
  // --- STATE UI & INTERAKSI ---
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('aspirations') 
  const [activeCategory, setActiveCategory] = useState('Semua') 
  const [searchQuery, setSearchQuery] = useState('') 
  const [searchUserQuery, setSearchUserQuery] = useState('') 
  
  // State Balasan
  const [replyMsg, setReplyMsg] = useState({})
  const [replyImage, setReplyImage] = useState({}) 

  const [currentUser, setCurrentUser] = useState(null)
  const [isMounted, setIsMounted] = useState(false) 
  const [selectedImage, setSelectedImage] = useState(null) 

  const categories = ['Semua', 'Akademik', 'Fasilitas Kampus', 'Kemahasiswaan/BEM', 'Keamanan', 'Lainnya']

  useEffect(() => {
    setIsMounted(true) 
    const userData = localStorage.getItem('user')
    if (userData) { setCurrentUser(JSON.parse(userData)) }
    fetchData()
  }, [])

  // Fungsi helper untuk handle expired token
  const handleAuthError = () => {
    toast.error("Sesi berakhir, silakan login ulang.")
    localStorage.clear()
    router.push('/login')
  }

  const fetchData = async () => {
    const token = localStorage.getItem('token')
    if (!token) { router.push('/login'); return }

    try {
      const headers = { Authorization: `Bearer ${token}` }
      const resStats = await axios.get('http://localhost:8080/aspirations/stats', { headers })
      setStats(resStats.data.data) 
      
      const resAsp = await axios.get('http://localhost:8080/aspirations', { headers })
      setAspirations(resAsp.data.data || [])
      
      try {
          const resUsers = await axios.get('http://localhost:8080/auth/users', { headers })
          setUsers(resUsers.data.data || [])
      } catch (err) { console.log("Gagal ambil data user:", err) }
      
      setLoading(false)
    } catch (error) {
      console.error(error)
      if (error.response && error.response.status === 401) {
          handleAuthError()
      } else {
          toast.error("Gagal memuat data dashboard")
      }
      setLoading(false)
    }
  }

  // --- ACTIONS ---
  const updateStatus = async (id, newStatus) => {
    const token = localStorage.getItem('token')
    try {
        await axios.patch(`http://localhost:8080/aspirations/${id}/status`, { status: newStatus }, { headers: { Authorization: `Bearer ${token}` } })
        toast.success(`Status diubah menjadi: ${newStatus}`)
        fetchData()
    } catch (error) {
        if (error.response && error.response.status === 401) {
            handleAuthError()
        } else {
            toast.error("Gagal update status")
        }
    }
  }

  const handleReplyImageChange = (e, id) => {
    const file = e.target.files[0]
    if (file) {
        setReplyImage(prev => ({ ...prev, [id]: file }))
        toast.success("Foto bukti dipilih")
    }
  }

  const removeReplyImage = (id) => {
    setReplyImage(prev => {
        const newState = { ...prev }
        delete newState[id]
        return newState
    })
  }

  const sendReply = async (id) => {
    if (!replyMsg[id]) return toast.error("Isi pesan balasan dulu!")
    
    const token = localStorage.getItem('token')
    const toastId = toast.loading("Mengirim balasan & bukti...")

    try {
        const formData = new FormData()
        formData.append('message', replyMsg[id])
        
        if (replyImage[id]) {
            formData.append('image', replyImage[id])
        }

        await axios.post(`http://localhost:8080/aspirations/${id}/reply`, formData, { 
            headers: { 
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data' 
            } 
        })

        toast.success("Balasan & Bukti terkirim!", { id: toastId })
        
        setReplyMsg(prev => ({ ...prev, [id]: '' })) 
        setReplyImage(prev => {
            const newState = { ...prev }
            delete newState[id]
            return newState
        })

        fetchData()
    } catch (error) {
        console.error(error)
        if (error.response && error.response.status === 401) {
            toast.dismiss(toastId)
            handleAuthError()
        } else {
            toast.error("Gagal mengirim balasan", { id: toastId })
        }
    }
  }

  const deleteAspiration = async (id) => {
    if(!confirm("Hapus aspirasi ini permanen?")) return
    const token = localStorage.getItem('token')
    try {
        await axios.delete(`http://localhost:8080/aspirations/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        toast.success("Aspirasi dihapus")
        fetchData()
    } catch (error) {
        if (error.response && error.response.status === 401) {
            handleAuthError()
        } else {
            toast.error("Gagal menghapus aspirasi")
        }
    }
  }

  const deleteUser = async (id, name) => {
    if(!confirm(`Hapus user "${name}"?`)) return
    const token = localStorage.getItem('token')
    const toastId = toast.loading("Menghapus user...")
    try {
        await axios.delete(`http://localhost:8080/auth/users/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        toast.success("User dihapus", { id: toastId })
        fetchData()
    } catch (error) { 
        if (error.response && error.response.status === 401) {
            toast.dismiss(toastId)
            handleAuthError()
        } else {
            toast.error("Gagal hapus", { id: toastId }) 
        }
    }
  }

  // --- FITUR EKSPOR KE EXCEL DENGAN TABEL & GARIS ---
  const downloadExcel = () => {
    // 1. Header Tabel
    const headers = ["ID", "Judul", "Kategori", "Status", "Pengirim", "NIM", "Tanggal", "Isi Aspirasi", "Respon Admin"];

    // 2. Buat Struktur HTML Table dengan Border
    let tableHTML = `
      <table border="1" style="border-collapse: collapse; width: 100%;">
        <thead>
          <tr style="background-color: #f2f2f2;">
            ${headers.map(h => `<th style="border: 1px solid #000; padding: 8px; text-align: left; font-weight: bold;">${h}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${filteredAspirations.map(a => `
            <tr>
              <td style="border: 1px solid #000; padding: 8px;">${a.id}</td>
              <td style="border: 1px solid #000; padding: 8px;">${a.title}</td>
              <td style="border: 1px solid #000; padding: 8px;">${a.category}</td>
              <td style="border: 1px solid #000; padding: 8px;">${a.status}</td>
              <td style="border: 1px solid #000; padding: 8px;">${a.is_anonymous ? "Anonim" : a.user_name}</td>
              <td style="border: 1px solid #000; padding: 8px; mso-number-format:'\@';">${a.user_nim || "-"}</td> 
              <td style="border: 1px solid #000; padding: 8px;">${new Date(a.created_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</td>
              <td style="border: 1px solid #000; padding: 8px;">${a.content}</td>
              <td style="border: 1px solid #000; padding: 8px;">${a.response || "-"}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    // 3. Bungkus dengan Template XML Excel agar dikenali
    const excelTemplate = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="content-type" content="text/plain; charset=UTF-8"/>
      </head>
      <body>
        ${tableHTML}
      </body>
      </html>
    `;

    // 4. Download File sebagai .xls
    const blob = new Blob([excelTemplate], { type: 'application/vnd.ms-excel' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_Aspirasi_${new Date().toLocaleDateString('id-ID').replace(/\//g, '-')}.xls`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("Laporan Excel (Tabel) berhasil diunduh!");
  }

  // --- LOGIKA GRAFIK STATISTIK KATEGORI ---
  const getCategoryStats = () => {
    const total = aspirations.length || 1; 
    return categories.filter(c => c !== 'Semua').map(cat => {
      const count = aspirations.filter(a => a.category === cat).length;
      return { 
        name: cat, 
        count: count, 
        percentage: Math.round((count / total) * 100) 
      };
    }).sort((a, b) => b.count - a.count); 
  }

  // LOGIKA FILTER & CARI
  const filteredAspirations = aspirations.filter(asp => {
    const matchCategory = activeCategory === 'Semua' ? true : asp.category === activeCategory
    const matchSearch = asp.title.toLowerCase().includes(searchQuery.toLowerCase()) || asp.content.toLowerCase().includes(searchQuery.toLowerCase())
    return matchCategory && matchSearch
  })

  // LOGIKA FILTER USER (BARU: Support pencarian Prodi & HP)
  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchUserQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchUserQuery.toLowerCase()) ||
    (u.nim && u.nim.toLowerCase().includes(searchUserQuery.toLowerCase())) ||
    (u.prodi && u.prodi.toLowerCase().includes(searchUserQuery.toLowerCase())) ||
    (u.phone && u.phone.toLowerCase().includes(searchUserQuery.toLowerCase()))
  )

  if (!isMounted) return null

  if (loading) return (
    <div className="min-h-screen bg-[#0f1115] text-white flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Otorisasi Akses Admin...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0f1115] font-sans pb-20 text-gray-300 selection:bg-emerald-500 selection:text-white transition-colors duration-300">
      <Toaster position="top-center" />

      {/* NAVBAR */}
      <nav className="bg-[#191c24]/90 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="bg-emerald-500 p-1.5 rounded-lg shadow-lg shadow-emerald-500/20 text-black">
                <ShieldCheck size={20} />
             </div>
             <span className="font-black text-lg text-white tracking-tight uppercase leading-none">Admin <span className="text-emerald-500">Panel</span></span>
          </div>
          <Link href="/"><button className="text-xs text-emerald-400 font-black hover:text-white transition flex items-center gap-2 bg-emerald-400/5 px-4 py-2 rounded-xl border border-emerald-400/20 tracking-wider uppercase leading-none">
            <ArrowLeft size={14} /> Kembali ke Beranda
          </button></Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 mt-10">
        
        {/* STATS CARDS */}
        {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <div className="bg-[#191c24] p-6 rounded-[24px] border border-white/5 shadow-xl">
                    <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1 leading-none">Total Aspirasi</p>
                    <p className="text-3xl font-black text-white leading-none">{stats.total_aspirations}</p>
                </div>
                <div className="bg-[#191c24] p-6 rounded-[24px] border border-white/5 shadow-xl">
                    <p className="text-amber-500 text-[10px] font-black uppercase tracking-widest mb-1 leading-none">Menunggu</p>
                    <p className="text-3xl font-black text-amber-500 leading-none">{stats.total_pending}</p>
                </div>
                <div className="bg-[#191c24] p-6 rounded-[24px] border border-white/5 shadow-xl">
                    <p className="text-emerald-500 text-[10px] font-black uppercase tracking-widest mb-1 leading-none">Selesai</p>
                    <p className="text-3xl font-black text-emerald-500 leading-none">{stats.total_completed}</p>
                </div>
                <div className="bg-[#191c24] p-6 rounded-[24px] border border-white/5 shadow-xl">
                    <p className="text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-1 leading-none">Topik Utama</p>
                    <p className="text-sm font-black text-white truncate mt-1 uppercase leading-none tracking-tight">{stats.top_category || "-"}</p>
                </div>
                <div className="bg-gradient-to-br from-orange-500/10 to-[#191c24] p-6 rounded-[24px] border border-orange-500/20 shadow-xl relative overflow-hidden group">
                    <Flame className="absolute top-0 right-0 p-4 opacity-10 text-orange-500 group-hover:scale-125 transition-transform" size={80}/>
                    <p className="text-orange-500 text-[10px] font-black uppercase tracking-widest mb-1 leading-none">Juara Vote</p>
                    <p className="text-sm font-black text-white truncate leading-none mb-2 tracking-tight">{stats.most_voted_title || "-"}</p>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{stats.most_voted_total} Suara</p>
                </div>
            </div>
        )}

        {/* --- STATISTIK GRAFIK BAR --- */}
        <div className="bg-[#191c24] p-6 rounded-[24px] border border-white/5 shadow-xl mb-12">
            <div className="flex items-center gap-2 mb-4">
                <BarChart2 size={16} className="text-emerald-500" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Distribusi Topik Aspirasi</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {getCategoryStats().map(cat => (
                    <div key={cat.name} className="space-y-2">
                        <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
                            <span>{cat.name}</span>
                            <span className="text-emerald-500">{cat.percentage}% ({cat.count})</span>
                        </div>
                        <div className="w-full bg-[#0f1115] rounded-full h-2.5 border border-white/5">
                            <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{ width: `${cat.percentage}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* TAB NAVIGATION */}
        <div className="flex gap-2 mb-8 bg-[#191c24] p-1.5 rounded-2xl border border-white/5 w-fit">
            <button 
                onClick={() => setActiveTab('aspirations')} 
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black transition-all ${activeTab === 'aspirations' ? 'bg-white text-black shadow-lg shadow-white/10' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
            >
                <MessageSquare size={16} /> Kelola Aspirasi
            </button>
            <button 
                onClick={() => setActiveTab('users')} 
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black transition-all ${activeTab === 'users' ? 'bg-white text-black shadow-lg shadow-white/10' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
            >
                <Users size={16} /> Manajemen User
            </button>
        </div>

        {/* --- KONTEN 1: KELOLA ASPIRASI --- */}
        {activeTab === 'aspirations' && (
            <div className="space-y-6">
                
                {/* SEARCH & EXPORT BAR */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
                    <div className="bg-[#191c24] p-1.5 rounded-2xl border border-white/5 flex items-center shadow-xl group focus-within:border-emerald-500/50 transition-all w-full md:max-w-lg">
                          <div className="relative w-full">
                            <input type="text" placeholder="Cari judul atau isi aspirasi..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-3 text-xs bg-transparent text-gray-200 outline-none placeholder-gray-600"/>
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                          </div>
                    </div>

                    <button 
                        onClick={downloadExcel} 
                        className="flex items-center gap-2 bg-emerald-500 text-black px-6 py-3.5 rounded-2xl text-xs font-black hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 tracking-wider uppercase"
                    >
                        <Download size={16} /> Unduh Laporan (Excel)
                    </button>
                </div>

                {/* FILTER KATEGORI */}
                <div className="flex gap-2 overflow-x-auto scrollbar-hide py-2 border-b border-white/5 mb-6 items-center">
                    <div className="flex items-center gap-2 mr-2 px-2 border-r border-white/10 shrink-0">
                        <Filter size={14} className="text-gray-500" />
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Kategori</span>
                    </div>
                    {categories.map((cat) => (
                        <button 
                            key={cat} 
                            onClick={() => setActiveCategory(cat)} 
                            className={`whitespace-nowrap px-4 py-2 rounded-full text-[10px] font-black transition-all border uppercase tracking-wider ${activeCategory === cat ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-transparent border-white/5 text-gray-500 hover:border-white/20 hover:text-white'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {filteredAspirations.length === 0 ? (
                    <div className="text-center py-20 bg-[#191c24]/50 rounded-[32px] border border-dashed border-white/5 text-gray-500">
                        <AlertCircle className="mx-auto mb-3 opacity-20" size={40} />
                        <p className="font-bold text-xs uppercase tracking-widest leading-none">Tidak ada aspirasi ditemukan</p>
                    </div>
                ) : filteredAspirations.map((asp) => (
                    <div key={asp.id} className="bg-[#191c24] p-8 rounded-[32px] border border-white/5 shadow-xl hover:border-white/10 transition-all group">
                        <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors tracking-tight uppercase leading-none">{asp.title}</h3>
                                    
                                    <div className="flex items-center gap-2 bg-[#0f1115] border border-white/5 px-3 py-1.5 rounded-lg w-fit mt-2">
                                        <Users size={12} className="text-emerald-500" />
                                        <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                                            {asp.is_anonymous ? (
                                                <span className="text-rose-500 italic">Pengirim: Anonim (Disembunyikan)</span>
                                            ) : (
                                                <span className="text-emerald-400">Pengirim: {asp.user_name} ({asp.user_nim || 'TANPA NIM'})</span>
                                            )}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex gap-3 items-center">
                                    <span className="text-[10px] font-black bg-[#0f1115] text-emerald-400 px-3 py-1 rounded-full border border-white/5 uppercase tracking-wider leading-none">#{asp.category}</span>
                                    <span className="text-[10px] font-black bg-rose-500/10 text-rose-500 px-3 py-1 rounded-full border border-rose-500/10 uppercase tracking-wider flex items-center gap-1 leading-none">
                                        <Star size={10} className="fill-rose-500" /> {asp.vote_count} Vote
                                    </span>
                                    <span className={`text-[10px] font-black px-3 py-1 rounded-full border uppercase tracking-wider leading-none ${
                                        asp.status === 'Selesai' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                                        'bg-amber-500/10 text-amber-500 border-amber-500/20'
                                    }`}>
                                        Status: {asp.status}
                                    </span>
                                </div>
                            </div>
                            
                            {/* KONTROL STATUS */}
                            <div className="flex flex-wrap gap-2 w-full sm:w-auto bg-[#0f1115] p-1.5 rounded-2xl border border-white/5">
                                <select 
                                    value={asp.status} 
                                    onChange={(e) => updateStatus(asp.id, e.target.value)} 
                                    className="flex-1 sm:flex-none text-[10px] font-black uppercase tracking-wider border border-white/5 rounded-xl px-4 py-2 bg-[#0f1115] text-white focus:border-emerald-500 outline-none cursor-pointer transition-all appearance-none text-center"
                                >
                                    <option value="Menunggu Tinjauan">Menunggu</option>
                                    <option value="Sedang Ditindaklanjuti">Diproses</option>
                                    <option value="Selesai">Selesai</option>
                                    <option value="Terkunci">Terkunci</option>
                                </select>
                                <button onClick={() => deleteAspiration(asp.id)} className="p-2.5 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-xl hover:bg-rose-500 hover:text-black transition-all shadow-lg leading-none">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>

                        <p className="text-gray-400 text-sm mb-6 bg-[#0f1115]/50 p-6 rounded-2xl border border-white/5 leading-relaxed font-medium">{asp.content}</p>
                        
                        {/* GALERI FOTO BUKTI */}
                        {asp.image_urls && asp.image_urls.length > 0 && (
                            <div className="mb-6">
                                <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 leading-none">
                                    <ImageIcon size={12} /> Lampiran Bukti Foto ({asp.image_urls.length})
                                </div>
                                <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                                    {asp.image_urls.map((url, idx) => (
                                        <div key={idx} className="shrink-0 group relative">
                                            <img 
                                                src={`http://localhost:8080${url}`} 
                                                className="h-32 w-48 object-cover rounded-2xl border border-white/10 cursor-zoom-in hover:border-emerald-500/50 transition-all shadow-xl" 
                                                onClick={() => setSelectedImage(`http://localhost:8080${url}`)} 
                                            />
                                            {idx === 0 && asp.image_urls.length > 1 && (
                                                <span className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md text-[9px] font-black text-white px-2 py-1 rounded-lg border border-white/10 leading-none">
                                                    +{asp.image_urls.length - 1} Foto
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="pt-6 border-t border-white/5">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 leading-none">Respon Admin</p>
                            {asp.response ? (
                                <div className="bg-emerald-500/5 text-emerald-500 text-sm p-5 rounded-2xl border border-emerald-500/10 flex items-start gap-3 leading-relaxed font-medium">
                                    <CheckCircle size={18} className="shrink-0 mt-0.5" /> 
                                    <span>{asp.response}</span>
                                </div>
                            ) : (
                                <div className="flex gap-2 bg-[#0f1115] p-1.5 rounded-2xl border border-white/5 focus-within:border-emerald-500/50 transition-all items-center">
                                    
                                    {/* INPUT GAMBAR BALASAN */}
                                    <label className="p-3 cursor-pointer text-gray-500 hover:text-emerald-500 transition-colors">
                                        <Paperclip size={16} />
                                        <input 
                                            type="file" 
                                            className="hidden" 
                                            accept="image/*"
                                            onChange={(e) => handleReplyImageChange(e, asp.id)}
                                        />
                                    </label>

                                    {/* Preview Kecil Jika Ada Gambar */}
                                    {replyImage[asp.id] && (
                                        <div className="flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded text-[9px] text-emerald-500 border border-emerald-500/20">
                                            <ImageIcon size={10} /> 1 Foto 
                                            <X size={10} className="cursor-pointer hover:text-white" onClick={() => removeReplyImage(asp.id)} />
                                        </div>
                                    )}

                                    <input 
                                        type="text" 
                                        placeholder="Tulis balasan resmi..." 
                                        className="flex-1 bg-transparent px-2 py-3 text-xs text-white placeholder-gray-600 outline-none" 
                                        value={replyMsg[asp.id] || ''}
                                        onChange={(e) => setReplyMsg({...replyMsg, [asp.id]: e.target.value})}
                                    />
                                    <button onClick={() => sendReply(asp.id)} className="bg-emerald-600 text-white px-6 py-3 rounded-xl text-xs font-black flex items-center gap-2 hover:bg-emerald-500 transition shadow-lg shadow-emerald-600/10 tracking-widest uppercase leading-none">
                                        <Send size={14} /> Kirim
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* --- KONTEN 2: TABEL PENGGUNA --- */}
        {activeTab === 'users' && (
            <div className="space-y-6 animate-fade-in">
                <div className="bg-[#191c24] p-1.5 rounded-2xl border border-white/5 flex items-center shadow-2xl group focus-within:border-emerald-500/50 transition-all max-w-md">
                      <div className="relative w-full">
                        <input 
                            type="text" 
                            placeholder="Cari Nama, Email, NIM, atau Prodi..." 
                            value={searchUserQuery} 
                            onChange={(e) => setSearchUserQuery(e.target.value)} 
                            className="w-full pl-12 pr-4 py-3 text-xs bg-transparent text-gray-200 outline-none placeholder-gray-600"
                        />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                      </div>
                </div>

                <div className="bg-[#191c24] rounded-[32px] border border-white/5 overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-400">
                            <thead className="bg-[#0f1115] text-gray-500 font-black border-b border-white/5 text-[10px] uppercase tracking-[0.2em]">
                                <tr>
                                    <th className="p-6">Profil</th>
                                    <th className="p-6">Identitas</th>
                                    <th className="p-6">Prodi</th>
                                    <th className="p-6">Kontak</th>
                                    <th className="p-6">Role</th>
                                    <th className="p-6 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredUsers.length > 0 ? filteredUsers.map((u) => (
                                    <tr key={u.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="p-6">
                                            <div className="w-10 h-10 rounded-xl bg-[#0f1115] overflow-hidden border border-white/10 group-hover:border-emerald-500/50 transition-all shadow-lg">
                                                {u.avatar_url ? (
                                                    <img src={`http://localhost:8080${u.avatar_url}`} alt={u.name} className="w-full h-full object-cover"/>
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-xs font-black text-gray-500 uppercase">{u.name.charAt(0)}</div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-2">
                                                <p className="font-bold text-white tracking-tight leading-none uppercase">{u.name}</p>
                                                {u.gender && <span className="text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-gray-400">{u.gender === 'Laki-laki' ? 'L' : 'P'}</span>}
                                            </div>
                                            <p className="text-[10px] font-mono text-gray-600 tracking-widest mt-2 uppercase leading-none">{u.nim || 'TANPA NIM'}</p>
                                        </td>
                                        <td className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-wide leading-none">{u.prodi || '-'}</td>
                                        <td className="p-6">
                                            <div className="flex flex-col gap-1">
                                                <span className="flex items-center gap-2 text-[10px] text-gray-400"><Mail size={10}/> {u.email}</span>
                                                {u.phone && <span className="flex items-center gap-2 text-[10px] text-gray-400"><Phone size={10}/> {u.phone}</span>}
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border leading-none ${u.role === 'admin' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="p-6 text-center">
                                            {currentUser && currentUser.email !== u.email ? (
                                                <button 
                                                    onClick={() => deleteUser(u.id, u.name)} 
                                                    className="bg-rose-500/10 text-rose-500 border border-rose-500/20 p-2.5 rounded-xl hover:bg-rose-500 hover:text-black transition-all flex items-center gap-1 mx-auto shadow-md leading-none"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            ) : (
                                                <span className="text-[10px] font-black text-gray-700 uppercase tracking-widest italic leading-none">Host</span>
                                            )}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="6" className="p-10 text-center text-gray-600 font-black uppercase text-[10px] tracking-widest italic">Data Pengguna Tidak Ditemukan</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* --- MODAL LIGHTBOX --- */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300"
          onClick={() => setSelectedImage(null)} 
        >
          <button className="absolute top-8 right-8 text-white/40 hover:text-white transition-all"><X size={40} /></button>
          
          <div className="relative max-w-5xl max-h-full flex flex-col items-center gap-4">
            <img 
              src={selectedImage} 
              className="max-w-full max-h-[85vh] object-contain rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.8)] border border-white/5 animate-in zoom-in-95 duration-300"
              onClick={(e) => e.stopPropagation()} 
            />
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] whitespace-nowrap leading-none">Klik di luar gambar untuk menutup</p>
          </div>
        </div>
      )}
    </div>
  )
}