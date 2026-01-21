"use client"

import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Toaster, toast } from 'react-hot-toast'

export default function AspirasiPage() {
  const router = useRouter()
  
  // --- STATE ---
  const [aspirations, setAspirations] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  
  const [expandedAspirationId, setExpandedAspirationId] = useState(null)
  const [commentsData, setCommentsData] = useState({})
  const [newComment, setNewComment] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [highlightedId, setHighlightedId] = useState(null)
  const [votedLocalIds, setVotedLocalIds] = useState(new Set()) 
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  
  const [darkMode, setDarkMode] = useState(true) 
  const profileRef = useRef(null)
  const fileInputRef = useRef(null)

  // --- LOGIC UTAMA ---
  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      const savedVotes = localStorage.getItem(`votes_${parsedUser.id}`)
      if (savedVotes) {
          try { setVotedLocalIds(new Set(JSON.parse(savedVotes))) } catch (e) { setVotedLocalIds(new Set()) }
      }
      fetchAspirations()
    } else { 
      setLoading(false) 
    }
    document.documentElement.classList.add('dark')
    localStorage.setItem('theme', 'dark')
    
    const interval = setInterval(() => { 
        if (userData) fetchAspirations(true) 
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const toggleTheme = () => {
    if (darkMode) {
        document.documentElement.classList.remove('dark')
        localStorage.setItem('theme', 'light')
        setDarkMode(false)
    } else {
        document.documentElement.classList.add('dark')
        localStorage.setItem('theme', 'dark')
        setDarkMode(true)
    }
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false)
      }
      if (expandedAspirationId !== null) {
        const isClickInsideComment = event.target.closest('.comment-area')
        const isClickOnButton = event.target.closest('.comment-trigger')
        if (!isClickInsideComment && !isClickOnButton) {
            setExpandedAspirationId(null)
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => { document.removeEventListener("mousedown", handleClickOutside) }
  }, [profileRef, expandedAspirationId]) 

  const handleLogout = () => {
    toast("Sampai jumpa! 👋")
    localStorage.clear() 
    setTimeout(() => { 
        setUser(null)
        window.location.href = '/' 
    }, 1000)
  }

  const fetchAspirations = async (silent = false) => {
    try {
      if (!silent) setLoading(true)
      const res = await axios.get('http://localhost:8080/aspirations')
      
      const rawData = res.data.data || []
      const uniqueMap = new Map()
      rawData.forEach(item => uniqueMap.set(item.id, item))
      const cleanData = Array.from(uniqueMap.values())

      setAspirations(prev => {
          if (JSON.stringify(prev) === JSON.stringify(cleanData)) return prev
          return cleanData
      })

      // Auto fetch komentar
      cleanData.forEach(async (asp) => {
          try {
              if (silent && commentsData[asp.id]) return;
              const resComments = await axios.get(`http://localhost:8080/aspirations/${asp.id}/comments`)
              setCommentsData(prev => ({ ...prev, [asp.id]: resComments.data.data || [] }))
          } catch (err) { }
      })

      if (!silent) setLoading(false)
    } catch (error) { if (!silent) setLoading(false) }
  }

  const saveVoteToMemory = (id, isAdding) => {
      setVotedLocalIds(prev => {
          const next = new Set(prev)
          if (isAdding) next.add(id)
          else next.delete(id)
          if (user) localStorage.setItem(`votes_${user.id}`, JSON.stringify([...next]))
          return next
      })
  }

  // --- LOGIKA VOTE (DENGAN CEK STATUS TERKUNCI) ---
  const handleVote = async (id, status) => {
    const token = localStorage.getItem('token')
    if (!token) return toast.error("Login dulu untuk vote! 🔒")

    // CEK STATUS: Kalau Terkunci, tolak vote!
    if (status === 'Terkunci' || status === 'Ditolak') {
        return toast.error("Aspirasi ini sudah dikunci/selesai.", { icon: '🔒' })
    }

    const isAlreadyVoted = votedLocalIds.has(id) 

    if (isAlreadyVoted) {
        saveVoteToMemory(id, false)
        setAspirations(prev => prev.map(asp => asp.id === id ? { ...asp, vote_count: Math.max(0, asp.vote_count - 1) } : asp))
        try { await axios.delete(`http://localhost:8080/aspirations/${id}/vote`, { headers: { Authorization: `Bearer ${token}` } }); fetchAspirations(true) } catch (error) { saveVoteToMemory(id, true); fetchAspirations(true) }
        return
    }
    saveVoteToMemory(id, true)
    setAspirations(prev => prev.map(asp => asp.id === id ? { ...asp, vote_count: asp.vote_count + 1 } : asp))
    try {
      await axios.post(`http://localhost:8080/aspirations/${id}/vote`, {}, { headers: { Authorization: `Bearer ${token}` } })
      toast.success("Dukungan tercatat! 🔥")
      fetchAspirations(true)
    } catch (error) { 
        if (error.response && error.response.status === 400) { saveVoteToMemory(id, true); fetchAspirations(true) } 
        else { saveVoteToMemory(id, false); setAspirations(prev => prev.map(asp => asp.id === id ? { ...asp, vote_count: asp.vote_count - 1 } : asp)) }
    }
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append("avatar", file)
    const toastId = toast.loading("Mengupload foto...")
    try {
        const token = localStorage.getItem('token')
        const res = await axios.post('http://localhost:8080/auth/upload-avatar', formData, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
        })
        const updatedUser = { ...user, avatar_url: res.data.avatar_url }
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setUser(updatedUser)
        toast.success("Foto profil diperbarui!", { id: toastId })
    } catch (error) { toast.error("Gagal upload", { id: toastId }) }
  }

  const getAvatar = (usr) => {
    if (!usr) return ""
    if (usr.avatar_url && usr.avatar_url !== "") { return `http://localhost:8080${usr.avatar_url}` }
    return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(usr.name)}&backgroundColor=2A3038,191c24`
  }

  const toggleComments = async (id) => {
    if (expandedAspirationId === id) { setExpandedAspirationId(null) } else {
      setExpandedAspirationId(id)
      try {
        const token = localStorage.getItem('token')
        const res = await axios.get(`http://localhost:8080/aspirations/${id}/comments`, { headers: { Authorization: `Bearer ${token}` } })
        setCommentsData(prev => ({ ...prev, [id]: res.data.data || [] }))
      } catch (e) { }
    }
  }
  
  const submitComment = async (id) => {
    if (!newComment.trim()) return;
    const token = localStorage.getItem('token')
    try {
        await axios.post(`http://localhost:8080/aspirations/${id}/comments`, { content: newComment }, { headers: { Authorization: `Bearer ${token}` } })
        setNewComment('') 
        const res = await axios.get(`http://localhost:8080/aspirations/${id}/comments`, { headers: { Authorization: `Bearer ${token}` } })
        setCommentsData(prev => ({ ...prev, [id]: res.data.data || [] }))
        toast.success("Komentar terkirim.")
        setTimeout(() => setExpandedAspirationId(null), 1500) 
    } catch (e) { toast.error("Gagal mengirim komentar.") }
  }

  const handleShare = () => { navigator.clipboard.writeText(window.location.href); toast.success("Link disalin!") }

  // --- STATISTIK ---
  const topTrending = aspirations.length > 0 ? aspirations.reduce((prev, current) => (prev.vote_count > current.vote_count) ? prev : current) : null;
  const totalSelesai = aspirations.filter(a => a.status === 'Selesai').length;
  const totalProses = aspirations.filter(a => a.status === 'Sedang Ditindaklanjuti').length;
  const top3Aspirations = [...aspirations].sort((a, b) => b.vote_count - a.vote_count).slice(0, 3);
  const mostPopularWeek = top3Aspirations[0]; 

  const handleTrendingClick = (id) => {
    const targetId = id || topTrending?.id;
    if (!targetId) return
    setSearchQuery('')
    setActiveCategory('Semua')
    setTimeout(() => {
        const element = document.getElementById(`asp-${targetId}`)
        if (element) { element.scrollIntoView({ behavior: 'smooth', block: 'center' }); setHighlightedId(targetId); setTimeout(() => setHighlightedId(null), 2500) }
    }, 100)
  }

  const categories = ['Semua', 'Akademik', 'Fasilitas Kampus', 'Kemahasiswaan/BEM', 'Keamanan']
  const filteredAspirations = aspirations
    .filter((asp) => {
        const matchCategory = activeCategory === 'Semua' ? true : asp.category === activeCategory
        const matchSearch = asp.title.toLowerCase().includes(searchQuery.toLowerCase()) || asp.content.toLowerCase().includes(searchQuery.toLowerCase())
        return matchCategory && matchSearch
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const formatDate = (dateString) => { return new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }

  // --- HELPER UNTUK BADGE STATUS ---
  const getStatusBadge = (status) => {
      switch(status) {
          case 'Selesai': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 border-green-200 dark:border-green-800';
          case 'Sedang Ditindaklanjuti': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 border-blue-200 dark:border-blue-800';
          case 'Terkunci': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 border-red-200 dark:border-red-800'; // Merah untuk Terkunci
          case 'Ditolak': return 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700';
          default: return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800'; // Menunggu
      }
  }

  const getStatusLabel = (status) => {
      if (status === 'Terkunci') return '🔒 Terkunci';
      if (status === 'Ditolak') return '🚫 Ditolak';
      if (status === 'Sedang Ditindaklanjuti') return '📝 Diproses';
      if (status === 'Selesai') return '✅ Selesai';
      return '⏳ Menunggu';
  }

  return (
    <div className="min-h-screen font-sans bg-gray-50 dark:bg-[#0f1115] text-gray-900 dark:text-gray-200 selection:bg-green-500 selection:text-white transition-colors duration-300">
      <Toaster position="top-center" />

      {/* NAVBAR SAMA SEPERTI SEBELUMNYA */}
      <nav className="bg-white/90 dark:bg-[#191c24]/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push('/')}>
            <span className="text-2xl">🎓</span>
            <div className="flex flex-col">
                <span className="font-extrabold text-lg text-gray-900 dark:text-white tracking-wide leading-none">UNU <span className="text-green-600 dark:text-green-500">Voice</span></span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-0.5">LAMPUNG TIMUR</span>
            </div>
          </div>
          {user && (
            <div className="hidden md:flex items-center">
                <Link href="/"><button className="flex items-center gap-2 text-gray-400 hover:text-white text-xs font-bold px-4 py-1.5 rounded-full hover:bg-gray-800 transition mr-4"><span>🏠</span> Beranda</button></Link>
                <div className="h-6 w-px bg-gray-700 mr-4"></div>
                <div className="flex items-center gap-5">
                    <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-green-500 text-sm font-bold border-b-2 border-green-500 pb-0.5 transition">Aspirasi</button>
                    <Link href="/statistik" className="text-gray-400 hover:text-white text-sm font-medium transition">Statistik</Link>
                    <Link href="/tentang" className="text-gray-400 hover:text-white text-sm font-medium transition">Tentang</Link>
                    <Link href="/bantuan" className="text-gray-400 hover:text-white text-sm font-medium transition">Bantuan</Link>
                </div>
            </div>
          )}
          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="text-yellow-500 hover:text-yellow-400 transition text-lg">☀️</button>
            {user ? (
              <div className="relative" ref={profileRef}>
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 focus:outline-none transition"><div className="text-right hidden sm:block"><p className="text-sm font-bold text-white leading-none">Halo, {user.name.split(' ')[0]}</p></div><img src={getAvatar(user)} alt="Avatar" className="w-8 h-8 rounded-full bg-gray-700 object-cover border border-gray-600"/><span className="text-gray-500 text-xs">▼</span></button>
                {isProfileOpen && (<div className="absolute right-0 mt-3 w-64 bg-[#191c24] rounded-xl border border-gray-700 shadow-xl overflow-hidden z-50 animate-fade-in"><div className="p-4 border-b border-gray-700 flex flex-col gap-1 relative"><div className="absolute top-4 right-4 group cursor-pointer" onClick={() => fileInputRef.current.click()}><img src={getAvatar(user)} className="w-8 h-8 rounded-full object-cover border border-gray-500 opacity-50 hover:opacity-100 transition"/><input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*"/></div><p className="font-bold text-white truncate text-sm pr-8">{user.name}</p><p className="text-xs text-gray-400 truncate">{user.email}</p><span className="text-[10px] bg-green-900/30 text-green-400 border border-green-900 px-2 py-0.5 rounded w-fit mt-2 uppercase font-bold tracking-wide">{user.role}</span></div><div className="p-1.5">{user.role === 'admin' && (<Link href="/admin"><button className="w-full text-left px-3 py-2 text-sm text-green-400 hover:bg-gray-800 rounded-lg flex items-center gap-2 transition"><span>🛡️</span> Dashboard Admin</button></Link>)}<button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-gray-800 rounded-lg flex items-center gap-2 transition"><span>🚪</span> Keluar</button></div></div>)}
              </div>
            ) : (<div className="flex gap-2"><Link href="/login"><button className="text-xs font-bold px-3 py-2 text-white">Masuk</button></Link></div>)}
          </div>
        </div>
      </nav>

      {/* KONTEN UTAMA */}
      <div className="p-6 pt-10 max-w-7xl mx-auto animate-fade-in">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-extrabold text-white mb-3">Aspirasi Kampus 📢</h1>
                <p className="text-gray-400 text-sm max-w-xl mx-auto mb-8">Sampaikan aspirasi, kritik, dan saran untuk kemajuan kampus UNU Lampung Timur.</p>
                <Link href="/submit"><button className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-green-900/20 transition transform hover:scale-105">✏️ Tulis Aspirasi Baru</button></Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                <div className="lg:col-span-3 space-y-6">
                    {/* SEARCH & FILTER */}
                    <div className="bg-[#191c24] p-1.5 rounded-lg border border-gray-800 flex items-center mb-6">
                         <div className="relative w-full"><input type="text" placeholder="Cari aspirasi..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-transparent text-gray-300 text-sm outline-none placeholder-gray-500"/><span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">🔍</span></div>
                         <div className="border-l border-gray-700 pl-4 pr-4 py-1 text-xs text-gray-400 whitespace-nowrap">Urutkan: <span className="text-white font-bold">Terbaru</span></div>
                    </div>
                    <div className="flex gap-3 overflow-x-auto scrollbar-hide mb-4">{categories.map((cat) => (<button key={cat} onClick={() => setActiveCategory(cat)} className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold transition ${activeCategory === cat ? 'bg-green-600 text-white' : 'bg-[#191c24] border border-gray-800 text-gray-400 hover:bg-gray-800'}`}>{cat}</button>))}</div>
                    
                    {/* LIST ASPIRASI */}
                    <div className="space-y-4">
                    {loading ? (<div className="text-center py-20 text-gray-500 text-xs">Memuat data...</div>) : filteredAspirations.length === 0 ? (
                        <div className="text-center py-16 bg-[#191c24] rounded-xl border border-dashed border-gray-800"><h3 className="font-bold text-gray-500 text-sm">Belum ada aspirasi.</h3></div>
                    ) : (
                        filteredAspirations.map((asp) => (
                        <div key={asp.id} id={`asp-${asp.id}`} className={`bg-[#191c24] p-6 rounded-xl border transition-all duration-300 ${highlightedId === asp.id ? 'border-orange-500 ring-1 ring-orange-500' : 'border-gray-800 hover:border-gray-700'}`}>
                            
                            {/* HEADER KARTU */}
                            <div className="flex justify-between items-start mb-2">
                                <div className="space-y-2">
                                    <h2 className="text-lg font-bold text-white leading-snug">{asp.title}</h2>
                                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold inline-block bg-[#0f1115] text-green-500`}>#{asp.category}</span>
                                </div>
                                {/* BADGE STATUS DINAMIS (BISA MERAH 'TERKUNCI') */}
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border ${getStatusBadge(asp.status)}`}>
                                    {getStatusLabel(asp.status)}
                                </span>
                            </div>

                            <p className="text-gray-400 text-sm leading-relaxed mb-4 mt-3">{asp.content}</p>
                            
                            {/* RESPON KAMPUS */}
                            {asp.response && (<div className="mb-4 bg-[#0f1115] p-3 rounded-lg border border-green-900/30 flex gap-2"><span className="text-lg">✅</span><div><p className="text-[10px] font-bold text-green-500">Respon Kampus:</p><p className="text-xs text-gray-400">{asp.response}</p></div></div>)}
                            
                            {/* AREA KOMENTAR (CEK STATUS TERKUNCI) */}
                            {expandedAspirationId === asp.id && (
                                <div className="mb-4 bg-black p-4 rounded-lg border border-gray-800 animate-fade-in comment-area">
                                    <div className="space-y-3 mb-3 max-h-48 overflow-y-auto custom-scrollbar">{commentsData[asp.id]?.length > 0 ? commentsData[asp.id].map((c) => (<div key={c.id} className="bg-[#191c24] p-3 rounded border border-gray-800 text-xs"><div className="flex justify-between mb-1"><span className="font-bold text-white">{c.user_name}</span><span className="text-gray-500">{c.created_at}</span></div><p className="text-gray-300">{c.content}</p></div>)) : (<p className="text-gray-500 text-xs italic text-center">Belum ada komentar.</p>)}</div>
                                    
                                    {/* JIKA TERKUNCI -> FORM HILANG */}
                                    {(asp.status === 'Terkunci' || asp.status === 'Ditolak') ? (
                                        <div className="bg-red-900/20 border border-red-900 p-2 rounded text-center">
                                            <p className="text-xs text-red-400 font-bold">🔒 Komentar dinonaktifkan karena topik ini telah dikunci/ditolak.</p>
                                        </div>
                                    ) : (
                                        <div className="flex gap-2">
                                            <input type="text" placeholder="Tulis komentar..." className="flex-1 bg-[#191c24] border border-gray-700 rounded px-3 py-2 text-xs outline-none focus:border-green-500 text-white" value={newComment} onChange={(e) => setNewComment(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && submitComment(asp.id)}/>
                                            <button onClick={() => submitComment(asp.id)} className="bg-green-600 text-white px-4 py-2 rounded text-xs font-bold">Kirim</button>
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                                <div className="flex gap-4">
                                    <button onClick={(e) => { e.stopPropagation(); toggleComments(asp.id); }} className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white transition comment-trigger">
                                        💬 {commentsData[asp.id] ? commentsData[asp.id].length : (asp.comment_count || 0)}
                                    </button>
                                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400">👤 {asp.is_anonymous ? "Anonim" : "Mahasiswa"}</div><div className="text-xs text-gray-500">• {formatDate(asp.created_at)}</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {/* TOMBOL VOTE (NONAKTIF JIKA TERKUNCI) */}
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleVote(asp.id, asp.status); }} // KIRIM STATUS KE FUNGSI
                                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition 
                                            ${(asp.status === 'Terkunci' || asp.status === 'Ditolak') 
                                                ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed opacity-50' 
                                                : votedLocalIds.has(asp.id) ? 'bg-red-900/20 border-red-900 text-red-500' : 'bg-[#0f1115] border-gray-800 text-gray-400 hover:text-red-500 hover:border-red-900'}`
                                        }
                                    >
                                        <span className={votedLocalIds.has(asp.id) ? 'scale-110' : ''}>
                                            {(asp.status === 'Terkunci' || asp.status === 'Ditolak') ? '🔒' : '❤️'}
                                        </span> 
                                        {asp.vote_count} Vote
                                    </button>
                                </div>
                            </div>
                        </div>
                        ))
                    )}
                    </div>
                </div>
                {/* SIDEBAR SAMA SAJA */}
                <div className="space-y-6">
                    {topTrending ? (<div onClick={() => handleTrendingClick(topTrending.id)} className="bg-gradient-to-r from-orange-500 to-red-600 rounded-xl p-5 shadow-lg relative overflow-hidden cursor-pointer transform hover:scale-[1.02] transition"><div className="flex items-start justify-between mb-2"><div className="flex items-center gap-1 text-white text-[10px] font-bold uppercase tracking-wide bg-white/20 px-2 py-0.5 rounded"><span>🔥</span> TRENDING TOPIK</div></div><h3 className="text-xl font-bold text-white leading-tight mb-2 line-clamp-2">{topTrending.title}</h3><div className="text-white/90 text-xs font-medium">{topTrending.vote_count} Suara • {topTrending.category}</div></div>) : (<div className="bg-[#191c24] rounded-xl p-5 text-center text-gray-500 text-xs">Belum ada trending topik</div>)}
                    <div className="grid grid-cols-2 gap-3"><div className="bg-[#191c24] p-4 rounded-xl text-center border border-gray-800"><p className="text-3xl font-bold text-white mb-0.5">{aspirations.length}</p><p className="text-[10px] text-gray-400 uppercase font-bold leading-tight">TOTAL ASPIRASI</p><p className="text-[10px] text-gray-500 mt-1">{aspirations.length}</p></div><div className="bg-[#191c24] p-4 rounded-xl text-center border border-gray-800"><p className="text-3xl font-bold text-white mb-0.5">{mostPopularWeek ? '1' : '0'}</p><p className="text-[10px] text-gray-400 uppercase font-bold leading-tight">TERPOPULER MINGGU INI</p></div></div>
                    <div className="bg-[#191c24] rounded-xl border border-gray-800 overflow-hidden"><div className="p-4 border-b border-gray-800 flex items-start gap-3"><div className="text-yellow-500 text-lg">⭐</div><div><div className="flex justify-between w-full gap-8"><p className="text-[10px] font-bold text-gray-400 uppercase">TOTAL ASPIRASI</p><p className="text-sm font-bold text-white">{aspirations.length}</p></div></div></div>{topTrending && (<div className="p-4 border-b border-gray-800 flex items-start gap-3 bg-[#191c24]"><div className="text-orange-500 text-lg">🔥</div><div className="w-full"><div className="flex justify-between w-full mb-1"><p className="text-[10px] font-bold text-gray-400 uppercase">TRENDING TOPIK</p><p className="text-sm font-bold text-white">1</p></div><p className="text-xs font-bold text-white">{topTrending.title}</p><p className="text-[10px] text-gray-500">{topTrending.vote_count} Suara • {topTrending.category}</p></div></div>)}<div className="p-4 border-b border-gray-800 flex items-start gap-3"><div className="text-green-500 text-lg">✅</div><div className="w-full"><div className="flex justify-between w-full mb-1"><p className="text-[10px] font-bold text-gray-400 uppercase">DITINDAKLANJUTI</p><p className="text-sm font-bold text-white">{totalProses + totalSelesai}</p></div><p className="text-[10px] text-gray-500">{totalProses + totalSelesai} Suara • Akademik</p></div></div>{mostPopularWeek && (<div className="p-4 flex items-start gap-3"><div className="text-orange-300 text-lg">☁️</div><div className="w-full"><div className="flex justify-between w-full mb-1"><p className="text-[10px] font-bold text-gray-400 uppercase">TERPOPULER MINGGU INI</p></div><p className="text-xs font-bold text-white">{mostPopularWeek.title}</p><p className="text-[10px] text-gray-500">{mostPopularWeek.vote_count} Suara • {mostPopularWeek.category}</p></div></div>)}</div>
                </div>
            </div>
      </div>
    </div>
  )
}