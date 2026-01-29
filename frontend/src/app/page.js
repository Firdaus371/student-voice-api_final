"use client"

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { Toaster, toast } from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { 
  Megaphone, Home, BarChart2, Info, HelpCircle, 
  LayoutDashboard, LogOut, SquarePen, ShieldCheck, 
  Zap, BarChart3, ChevronDown, User, Star, Flame, CheckCircle, Sun, Moon, ArrowRight, PlayCircle
} from 'lucide-react'

export default function LandingPage() {
  const [user, setUser] = useState(null)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 })
  const [darkMode, setDarkMode] = useState(true)
  const profileRef = useRef(null)
  const fileInputRef = useRef(null)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) { setUser(JSON.parse(userData)) }
    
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
    <div className="min-h-screen bg-[#0f1115] font-sans text-white selection:bg-emerald-500 selection:text-black overflow-x-hidden">
      <Toaster position="top-center"/>
      
      {/* NAVBAR: Proporsional H-16 */}
      <nav className="bg-[#191c24]/90 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="bg-emerald-500 p-1.5 rounded-lg shadow-lg shadow-emerald-500/20">
                <Megaphone size={18} className="text-black" />
            </div>
            <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-wide leading-none uppercase">UNU <span className="text-emerald-500">Voice</span></span>
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-0.5">Lampung Timur</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1">
             {user ? (
                <>
                    <button className="flex items-center gap-2 text-emerald-500 text-[11px] font-black bg-emerald-500/5 border border-emerald-500/20 px-4 py-2 rounded-xl transition-all">
                        <Home size={14} /> BERANDA
                    </button>
                    <div className="h-4 w-px bg-white/10 mx-2"></div>
                    <div className="flex items-center gap-1">
                        <Link href="/aspirasi" className="text-gray-400 hover:text-white px-3 py-2 text-[11px] font-black uppercase tracking-wider transition-all">Aspirasi</Link>
                        <Link href="/statistik" className="text-gray-400 hover:text-white px-3 py-2 text-[11px] font-black uppercase tracking-wider transition-all">Statistik</Link>
                        <Link href="/bantuan" className="text-gray-400 hover:text-white px-3 py-2 text-[11px] font-black uppercase tracking-wider transition-all">Bantuan</Link>
                    </div>
                </>
             ) : (
                <div className="flex items-center gap-6">
                    <Link href="/login" className="text-[11px] font-black text-gray-400 hover:text-white uppercase tracking-widest transition-all">Masuk</Link>
                    <Link href="/register" className="bg-white text-black px-6 py-2.5 rounded-full text-[11px] font-black hover:bg-emerald-500 transition-all shadow-xl">DAFTAR</Link>
                </div>
             )}
          </div>

          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="p-2 text-amber-500 hover:bg-amber-500/10 rounded-full transition-all">
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {user && (
              <div className="relative" ref={profileRef}>
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 hover:bg-white/5 p-1 pr-3 rounded-full transition-all">
                  <img src={getAvatar(user)} className="w-8 h-8 rounded-full border border-white/10 object-cover"/>
                  <div className="text-left hidden sm:block">
                      <p className="text-[9px] text-gray-500 font-black uppercase leading-none mb-0.5">Halo,</p>
                      <p className="text-xs font-black leading-none uppercase">{user.name.split(' ')[0]}</p>
                  </div>
                  <ChevronDown size={14} className={`text-gray-500 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* --- DROPDOWN PROFIL DIPERBARUI --- */}
                {isProfileOpen && (
                    <div className="absolute right-0 mt-3 w-72 bg-[#191c24] rounded-[32px] border border-white/10 shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 flex flex-col items-center border-b border-white/5 text-center gap-1">
                            
                            {/* FOTO PROFIL */}
                            <div className="relative group cursor-pointer mb-2" onClick={() => fileInputRef.current.click()}>
                                <img src={getAvatar(user)} className="w-20 h-20 rounded-full object-cover border-4 border-[#191c24] ring-2 ring-emerald-500/50 group-hover:opacity-50 transition-all"/>
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"><SquarePen size={20} className="text-white"/></div>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*"/>
                            </div>

                            {/* NAMA & EMAIL */}
                            <p className="font-black text-white text-lg uppercase tracking-tight leading-none">{user.name}</p>
                            <p className="text-[10px] text-gray-500 font-bold mb-4">{user.email}</p>

                            {/* DETAIL IDENTITAS (TENGAH) */}
                            <div className="w-full space-y-2 bg-white/5 p-3 rounded-2xl border border-white/5 mb-3">
                                {user.prodi && (
                                    <div className="flex items-center justify-between text-[10px]">
                                        <span className="text-gray-500 uppercase font-bold">Prodi</span>
                                        <span className="text-white font-black uppercase text-right">{user.prodi}</span>
                                    </div>
                                )}
                                {user.nim && (
                                    <div className="flex items-center justify-between text-[10px]">
                                        <span className="text-gray-500 uppercase font-bold">NIM</span>
                                        <span className="text-emerald-500 font-mono font-black">{user.nim}</span>
                                    </div>
                                )}
                                {user.phone && (
                                    <div className="flex items-center justify-between text-[10px]">
                                        <span className="text-gray-500 uppercase font-bold">WhatsApp</span>
                                        <span className="text-white font-medium">{user.phone}</span>
                                    </div>
                                )}
                                {user.gender && (
                                    <div className="flex items-center justify-between text-[10px]">
                                        <span className="text-gray-500 uppercase font-bold">Gender</span>
                                        <span className="text-white font-medium uppercase">{user.gender}</span>
                                    </div>
                                )}
                            </div>

                            <span className="text-[9px] bg-emerald-500 text-black px-3 py-1 rounded-full uppercase font-black tracking-widest">{user.role}</span>
                        </div>
                        
                        {/* MENU BUTTONS */}
                        <div className="p-3 space-y-1">
                            {user.role === 'admin' && (<Link href="/admin"><button className="w-full text-left px-4 py-3 text-xs text-white hover:bg-white/5 rounded-2xl flex items-center gap-3 transition font-bold"><LayoutDashboard size={16} className="text-blue-400" /> Dashboard Admin</button></Link>)}
                            
                            <Link href="/profile">
                                <button className="w-full text-left px-4 py-3 text-xs text-white hover:bg-white/5 rounded-2xl flex items-center gap-3 transition-all font-bold">
                                    <User size={16} className="text-emerald-500" /> Edit Profil
                                </button>
                            </Link>

                            <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-xs text-rose-400 hover:bg-rose-400/10 rounded-2xl flex items-center gap-3 transition font-bold"><LogOut size={16} /> Keluar Aplikasi</button>
                        </div>
                    </div>
                )}
                {/* ------------------------------------------- */}

              </div>
            )}
          </div>
        </div>
      </nav>

      {/* HERO SECTION: Heading lebih proporsional */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/10 rounded-full blur-[120px] -z-10"></div>

        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] text-emerald-500 mb-8">
                <ShieldCheck size={12} /> Platform Resmi Mahasiswa
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight text-white tracking-tight uppercase">
                Suara Mahasiswa,<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">Perubahan Nyata.</span>
            </h1>
            
            <p className="text-gray-400 text-base md:text-lg max-w-2xl mb-10 leading-relaxed font-medium">
                Sampaikan kritik, saran, dan pengaduan layanan kampus secara transparan. 
                Identitas aman, respon cepat, dan tindak lanjut yang jelas.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
                <Link href={user ? "/aspirasi" : "/login"}>
                    <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3.5 rounded-xl font-black text-xs shadow-xl transition-all hover:scale-105 flex items-center gap-3 uppercase tracking-widest">
                        <Megaphone size={16} /> {user ? "Mulai Lapor Sekarang" : "Masuk Untuk Lapor"}
                    </button>
                </Link>
                <Link href="/tentang">
                    <button className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-8 py-3.5 rounded-xl font-black text-xs transition-all flex items-center gap-3 uppercase tracking-widest">
                        <Info size={16} /> Pelajari Alur
                    </button>
                </Link>
            </div>

            {/* STATS WIDGET: Lebih ramping */}
            <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-4xl">
                <div className="bg-[#191c24] border border-white/5 p-6 rounded-[24px] transition-all hover:border-white/10">
                    <Star className="text-amber-500 mx-auto mb-3 opacity-40" size={20} />
                    <p className="text-3xl font-black text-white mb-0.5 tracking-tight">{stats.total}</p>
                    <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Aspirasi Masuk</p>
                </div>
                <div className="bg-[#191c24] border border-white/5 p-6 rounded-[24px] transition-all hover:border-white/10">
                    <CheckCircle className="text-emerald-500 mx-auto mb-3 opacity-40" size={20} />
                    <p className="text-3xl font-black text-emerald-500 mb-0.5 tracking-tight">{stats.completed}</p>
                    <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Tuntas Selesai</p>
                </div>
                <div className="bg-[#191c24] border border-white/5 p-6 rounded-[24px] transition-all hover:border-white/10">
                    <Flame className="text-orange-500 mx-auto mb-3 opacity-40" size={20} />
                    <p className="text-3xl font-black text-amber-500 mb-0.5 tracking-tight">{stats.pending}</p>
                    <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Sedang Diproses</p>
                </div>
            </div>
        </div>
      </section>

      {/* FEATURES SECTION: Card lebih kecil dan rapi */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#191c24] p-8 rounded-[32px] border border-white/5 hover:border-emerald-500/20 transition-all group">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500 mb-6 group-hover:scale-110 transition-transform">
                    <ShieldCheck size={24} />
                </div>
                <h3 className="font-black text-lg mb-2 text-white uppercase">Privasi Aman</h3>
                <p className="text-gray-500 text-xs leading-relaxed font-medium">
                    Fitur anonimitas tingkat lanjut melindungi identitas pengirim sepenuhnya dari publik.
                </p>
            </div>

            <div className="bg-[#191c24] p-8 rounded-[32px] border border-white/5 hover:border-blue-500/20 transition-all group">
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                    <Zap size={24} />
                </div>
                <h3 className="font-black text-lg mb-2 text-white uppercase">Respon Cepat</h3>
                <p className="text-gray-500 text-xs leading-relaxed font-medium">
                    Sistem notifikasi real-time memastikan setiap aspirasi ditanggapi oleh pihak berwenang dengan sigap.
                </p>
            </div>

            <div className="bg-[#191c24] p-8 rounded-[32px] border border-white/5 hover:border-amber-500/20 transition-all group">
                <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500 mb-6 group-hover:scale-110 transition-transform">
                    <BarChart3 size={24} />
                </div>
                <h3 className="font-black text-lg mb-2 text-white uppercase">Data Terbuka</h3>
                <p className="text-gray-500 text-xs leading-relaxed font-medium">
                    Semua laporan dan perkembangan penyelesaian dapat dipantau secara transparan oleh seluruh civitas.
                </p>
            </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-12 text-center bg-[#0a0c10]">
        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-gray-700">
            &copy; 2026 UNU Lampung Timur • Student Voice Ecosystem
        </p>
      </footer>
    </div>
  )
}