"use client"

import { useState, useEffect } from 'react'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Toaster, toast } from 'react-hot-toast'
// Import Ikon Profesional
import { 
  LockKeyhole, Mail, Lock, ArrowRight, 
  ShieldCheck, Loader2, ArrowLeft 
} from 'lucide-react'

export default function Login() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  // Mencegah Hydration Error
  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const toastId = toast.loading("Mengautentikasi...")

    try {
      const res = await axios.post('http://localhost:8080/auth/login', form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      
      toast.success("Akses Diterima", { id: toastId })
      setTimeout(() => router.push('/'), 1000)
    } catch (error) {
      toast.error("Kredensial Salah", { id: toastId })
      setLoading(false)
    }
  }

  if (!isMounted) return null

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f1115] p-6 font-sans relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      <Toaster position="top-center" /> 
      
      {/* Background Decor (Gaya Gemini) */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full relative z-10 animate-fade-in">
        
        {/* Tombol Kembali ke Home */}
        <Link href="/">
          <button className="flex items-center gap-2 text-gray-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest mb-10 group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Kembali
          </button>
        </Link>

        <div className="bg-[#191c24] p-10 rounded-[40px] border border-white/5 shadow-2xl">
          
          <div className="text-center mb-10">
              <div className="bg-emerald-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
                  <ShieldCheck size={32} className="text-emerald-500" />
              </div>
              <h2 className="text-3xl font-black text-white tracking-tight uppercase">Masuk Akun</h2>
              <p className="text-gray-500 text-[11px] font-bold mt-2 uppercase tracking-widest">Gunakan kredensial Mahasiswa atau Admin.</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Alamat Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                <input 
                  type="email" 
                  placeholder="name@unu.ac.id"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 outline-none text-white text-sm font-medium transition-all placeholder-gray-700" 
                  onChange={(e) => setForm({ ...form, email: e.target.value })} 
                  required 
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Kata Sandi</label>
              <div className="relative group">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 outline-none text-white text-sm font-medium transition-all placeholder-gray-700" 
                  onChange={(e) => setForm({ ...form, password: e.target.value })} 
                  required 
                />
              </div>
            </div>
            
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-white hover:bg-emerald-500 text-black font-black py-4 rounded-2xl transition-all shadow-xl shadow-white/5 flex items-center justify-center gap-2 group disabled:opacity-50 uppercase text-xs tracking-widest"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  <span>Otorisasi Masuk</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
          
          <div className="mt-10 pt-8 border-t border-white/5">
            <p className="text-center text-xs text-gray-500 font-medium">
              Belum terdaftar? <Link href="/register" className="text-emerald-500 font-black hover:text-emerald-400 transition-colors">Buat Akun Baru</Link>
            </p>
          </div>
        </div>

        {/* Footer info */}
        <p className="mt-8 text-center text-[9px] text-gray-600 font-black uppercase tracking-[0.4em]">
          UNU Voice • Secure Authentication System
        </p>
      </div>
    </div>
  )
}