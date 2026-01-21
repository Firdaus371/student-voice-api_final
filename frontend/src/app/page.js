"use client"

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { Toaster, toast } from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import axios from 'axios'

export default function LandingPage() {
  const [user, setUser] = useState(null)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 })
  const profileRef = useRef(null)
  const fileInputRef = useRef(null)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) { setUser(JSON.parse(userData)) }
    
    // Ambil Data Statistik untuk dipamerkan di depan
    axios.get('http://localhost:8080/aspirations/stats')
        .then(res => setStats({
            total: res.data.data.total_aspirations || 0,
            completed: res.data.data.total_completed || 0,
            pending: res.data.data.total_pending || 0
        }))
        .catch(err => console.log(err))
  }, [])

  useEffect(() => {
    function handleClickOutside(event) { if (profileRef.current && !profileRef.current.contains(event.target)) setIsProfileOpen(false) }
    document.addEventListener("mousedown", handleClickOutside); return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [profileRef])

  const handleLogout = () => { 
    toast.success("Sampai jumpa!")
    localStorage.clear()
    setTimeout(() => { setUser(null); window.location.reload() }, 1000) 
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append("avatar", file)
    const toastId = toast.loading("Mengupload...")
    try {
        const token = localStorage.getItem('token')
        const res = await axios.post('http://localhost:8080/auth/upload-avatar', formData, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
        })
        const updatedUser = { ...user, avatar_url: res.data.avatar_url }
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setUser(updatedUser)
        toast.success("Profil diperbarui!", { id: toastId })
    } catch (error) { toast.error("Gagal upload", { id: toastId }) }
  }

  const getAvatar = (usr) => {
    if (!usr) return ""
    if (usr.avatar_url && usr.avatar_url !== "") { return `http://localhost:8080${usr.avatar_url}` }
    return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(usr.name)}&backgroundColor=2A3038,191c24`
  }

  return (
    // Background disamakan dengan halaman Aspirasi
    <div className="min-h-screen bg-[#0f1115] font-sans text-white selection:bg-green-500 selection:text-black">
      <Toaster position="top-center"/>
      
      {/* NAVBAR (Sama persis dengan halaman lain) */}
      <nav className="bg-[#191c24]/90 backdrop-blur-md border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <span className="text-2xl">🎓</span>
            <div className="flex flex-col">
                <span className="font-extrabold text-lg tracking-wide leading-none">UNU <span className="text-green-500">Voice</span></span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-0.5">LAMPUNG TIMUR</span>
            </div>
          </div>

          {/* MENU NAVIGASI (BANTUAN ADA DISINI) */}
          <div className="hidden md:flex items-center">
             {user ? (
                <>
                    <button className="flex items-center gap-2 text-white text-xs font-bold bg-green-600 border border-green-500 px-4 py-1.5 rounded-full mr-4 shadow-lg shadow-green-900/50">
                        <span>🏠</span> Beranda
                    </button>
                    <div className="h-6 w-px bg-gray-700 mr-4"></div>
                    <div className="flex items-center gap-6">
                        <Link href="/aspirasi" className="text-gray-400 hover:text-white text-sm font-medium transition">Aspirasi</Link>
                        <Link href="/statistik" className="text-gray-400 hover:text-white text-sm font-medium transition">Statistik</Link>
                        <Link href="/tentang" className="text-gray-400 hover:text-white text-sm font-medium transition">Tentang</Link>
                        <Link href="/bantuan" className="text-gray-400 hover:text-white text-sm font-medium transition">Bantuan</Link>
                    </div>
                </>
             ) : (
                <div className="flex gap-4">
                    <Link href="/login" className="text-sm font-bold text-gray-300 hover:text-white flex items-center">Masuk</Link>
                    <Link href="/register" className="bg-green-600 px-5 py-2 rounded-full text-sm font-bold hover:bg-green-700 transition">Daftar</Link>
                </div>
             )}
          </div>

          {/* PROFILE DROPDOWN */}
          {user && (
             <div className="relative" ref={profileRef}>
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 focus:outline-none hover:bg-[#2A3038] py-1.5 px-2 rounded-lg transition">
                  <div className="text-right hidden sm:block">
                      <p className="text-xs text-gray-400">Halo,</p>
                      <p className="text-sm font-bold leading-none">{user.name.split(' ')[0]}</p>
                  </div>
                  <img src={getAvatar(user)} className="w-9 h-9 rounded-full bg-gray-700 border border-gray-600 object-cover"/>
                  <span className="text-gray-500 text-xs">▼</span>
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-3 w-64 bg-[#191c24] rounded-xl border border-gray-700 shadow-xl overflow-hidden z-50 animate-fade-in">
                    <div className="p-5 flex flex-col items-center border-b border-gray-700 text-center">
                        <div className="relative group cursor-pointer mb-3" onClick={() => fileInputRef.current.click()}>
                             <img src={getAvatar(user)} className="w-16 h-16 rounded-full object-cover border-2 border-gray-500 group-hover:opacity-50 transition"/>
                             <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100"><span className="text-xs font-bold">Ubah</span></div>
                             <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*"/>
                        </div>
                        <p className="font-bold text-white text-md truncate w-full">{user.name}</p>
                        <p className="text-xs text-gray-400 truncate w-full mb-2">{user.email}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider border ${user.role === 'admin' ? 'bg-purple-900/30 text-purple-400 border-purple-800' : 'bg-green-900/30 text-green-400 border-green-800'}`}>{user.role}</span>
                    </div>
                    <div className="p-2 bg-[#0f1115]">
                         {user.role === 'admin' && (
                            <Link href="/admin">
                                <button className="w-full text-left px-3 py-2.5 text-sm text-white hover:bg-[#2A3038] rounded-lg flex items-center gap-3 transition mb-1">
                                    <span>🛡️</span> Dashboard Admin
                                </button>
                            </Link>
                         )}
                        <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-sm text-red-400 hover:bg-red-900/20 rounded-lg flex items-center gap-3 transition">
                            <span>🚪</span> Keluar Aplikasi
                        </button>
                    </div>
                  </div>
                )}
             </div>
          )}
        </div>
      </nav>

      {/* HERO SECTION (Style disamakan dengan tema gelap abu-abu) */}
      <div className="max-w-7xl mx-auto px-6 py-20 flex flex-col items-center text-center relative overflow-hidden">
        
        {/* Latar Belakang Halus */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-green-500/5 rounded-full blur-[120px] -z-10"></div>

        <span className="bg-[#191c24] border border-gray-700 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest text-green-400 mb-6 shadow-sm">
            Platform Aspirasi Resmi
        </span>
        
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight text-white">
            Suara Mahasiswa,<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">Perubahan Nyata.</span>
        </h1>
        
        <p className="text-gray-400 text-lg max-w-2xl mb-10 leading-relaxed">
            Sampaikan kritik, saran, dan pengaduan layanan kampus secara transparan. 
            Identitas aman, respon cepat, dan tindak lanjut yang jelas.
        </p>

        <div className="flex gap-4">
            <Link href={user ? "/aspirasi" : "/login"}>
                <button className="bg-green-600 hover:bg-green-500 text-white px-8 py-3 rounded-full font-bold text-sm shadow-lg shadow-green-900/40 transition hover:scale-105 flex items-center gap-2">
                    📢 {user ? "Mulai Lapor" : "Login untuk Lapor"}
                </button>
            </Link>
            <Link href="/tentang">
                <button className="bg-[#191c24] border border-gray-700 hover:bg-gray-800 text-white px-8 py-3 rounded-full font-bold text-sm transition hover:border-gray-500">
                    Pelajari Alur
                </button>
            </Link>
        </div>

        {/* LIVE STATS WIDGET (Pamer Data) */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-4xl">
            <div className="bg-[#191c24] border border-gray-800 p-6 rounded-2xl">
                <p className="text-3xl font-extrabold text-white mb-1">{stats.total}</p>
                <p className="text-xs text-gray-500 font-bold uppercase">Total Aspirasi</p>
            </div>
            <div className="bg-[#191c24] border border-gray-800 p-6 rounded-2xl">
                <p className="text-3xl font-extrabold text-green-500 mb-1">{stats.completed}</p>
                <p className="text-xs text-gray-500 font-bold uppercase">Masalah Selesai</p>
            </div>
            <div className="bg-[#191c24] border border-gray-800 p-6 rounded-2xl">
                <p className="text-3xl font-extrabold text-yellow-500 mb-1">{stats.pending}</p>
                <p className="text-xs text-gray-500 font-bold uppercase">Sedang Diproses</p>
            </div>
        </div>
      </div>

      {/* FEATURES SECTION (Kartu senada dengan halaman Aspirasi) */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-[#191c24] p-8 rounded-2xl border border-gray-800 hover:border-gray-700 transition group">
                <div className="w-12 h-12 bg-green-900/20 rounded-xl flex items-center justify-center text-2xl mb-4 border border-green-900/30 group-hover:bg-green-500 group-hover:text-black transition">🔒</div>
                <h3 className="font-bold text-lg mb-2 text-white">Privasi Aman</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                    Fitur <span className="text-green-400 font-bold">Anonim</span> melindungi identitasmu sepenuhnya. Lapor tanpa rasa takut.
                </p>
            </div>
            {/* Feature 2 */}
            <div className="bg-[#191c24] p-8 rounded-2xl border border-gray-800 hover:border-gray-700 transition group">
                <div className="w-12 h-12 bg-blue-900/20 rounded-xl flex items-center justify-center text-2xl mb-4 border border-blue-900/30 group-hover:bg-blue-500 group-hover:text-black transition">⚡</div>
                <h3 className="font-bold text-lg mb-2 text-white">Respon Cepat</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                    Notifikasi langsung ke Admin Kampus. Memastikan setiap suara didengar dan ditindaklanjuti.
                </p>
            </div>
            {/* Feature 3 */}
            <div className="bg-[#191c24] p-8 rounded-2xl border border-gray-800 hover:border-gray-700 transition group">
                <div className="w-12 h-12 bg-purple-900/20 rounded-xl flex items-center justify-center text-2xl mb-4 border border-purple-900/30 group-hover:bg-purple-500 group-hover:text-black transition">📊</div>
                <h3 className="font-bold text-lg mb-2 text-white">Transparan</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                    Pantau status laporan secara <em>real-time</em>. Lihat statistik perubahan di kampus kita.
                </p>
            </div>
        </div>
      </div>

      <footer className="border-t border-gray-800 py-8 text-center text-xs text-gray-500 bg-[#0f1115]">
        &copy; 2026 UNU Lampung Timur. Built with ❤️ by Mahasiswa.
      </footer>
    </div>
  )
}