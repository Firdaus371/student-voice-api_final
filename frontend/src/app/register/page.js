"use client"

import { useState, useEffect } from 'react'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Toaster, toast } from 'react-hot-toast'
import { 
  UserPlus, User, Hash, Mail, LockKeyhole, 
  ArrowLeft, ArrowRight, Loader2, Sparkles,
  Phone, BookOpen, Users, ShieldCheck
} from 'lucide-react'

export default function Register() {
  const router = useRouter()
  
  // IP Laptop/Server Backend
  const API_URL = 'http://localhost:8080'

  // State Data Form
  const [form, setForm] = useState({ 
    name: '', nim: '', email: '', password: '',
    phone: '', prodi: '', gender: ''
  })
  
  // State OTP & Logika Step
  const [otp, setOtp] = useState("")
  const [step, setStep] = useState(1) // 1 = Form Data, 2 = Input OTP
  
  const [loading, setLoading] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // STEP 1: Kirim Data Diri -> Minta OTP
  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    const toastId = toast.loading("Memproses pendaftaran...")

    try {
      // Panggil endpoint register untuk trigger kirim OTP
      await axios.post(`${API_URL}/auth/register`, form)
      
      toast.success("Cek WhatsApp untuk Kode OTP!", { id: toastId })
      setStep(2) // Pindah ke tampilan OTP
      setLoading(false)

    } catch (error) {
      console.error("Error Detail:", error)
      const pesanError = error.response?.data?.error || "Gagal mendaftar. Cek koneksi server."
      toast.error(pesanError, { id: toastId })
      setLoading(false)
    }
  }

  // STEP 2: Verifikasi OTP -> Finalisasi Akun
  const handleVerify = async (e) => {
    e.preventDefault()
    setLoading(true)
    const toastId = toast.loading("Memverifikasi OTP...")

    try {
      await axios.post(`${API_URL}/auth/verify-otp`, {
        email: form.email,
        otp: otp
      })
      
      toast.success("Akun Berhasil Dibuat!", { id: toastId })
      setTimeout(() => router.push('/login'), 1500)

    } catch (error) {
      console.error("Error Detail:", error)
      const pesanError = error.response?.data?.error || "Kode OTP Salah/Kadaluarsa."
      toast.error(pesanError, { id: toastId })
      setLoading(false)
    }
  }

  if (!isMounted) return null

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f1115] p-6 font-sans relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      <Toaster position="top-center" /> 

      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-2xl w-full relative z-10 animate-fade-in">
        
        {/* Tombol Kembali */}
        <Link href="/">
          <button className="flex items-center gap-2 text-gray-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest mb-8 group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Kembali
          </button>
        </Link>

        <div className="bg-[#191c24] p-10 rounded-[40px] border border-white/5 shadow-2xl">
          <div className="text-center mb-10">
              <div className="bg-emerald-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/20 text-emerald-500">
                  {/* Ikon berubah tergantung Step */}
                  {step === 1 ? <UserPlus size={32} /> : <ShieldCheck size={32} />}
              </div>
              <h2 className="text-3xl font-black text-white tracking-tight uppercase">
                {step === 1 ? "Buat Akun" : "Verifikasi OTP"}
              </h2>
              <p className="text-gray-500 text-[11px] font-bold mt-2 uppercase tracking-widest">
                {step === 1 ? "Bergabung dengan komunitas mahasiswa UNU." : "Masukkan kode yang dikirim ke WhatsApp."}
              </p>
          </div>
          
          {/* --- TAMPILAN LANGKAH 1: FORM DATA DIRI --- */}
          {step === 1 && (
            <form onSubmit={handleRegister} className="space-y-5">
              
              {/* BARIS 1: NAMA & NIM */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                      <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Nama Lengkap</label>
                      <div className="relative group">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                          <input type="text" placeholder="Nama Anda" className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 outline-none text-white text-sm font-medium transition-all" onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                      </div>
                  </div>
                  <div>
                      <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">NIM</label>
                      <div className="relative group">
                          <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                          <input type="text" placeholder="2021XXXX" className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 outline-none text-white text-sm font-medium transition-all" onChange={(e) => setForm({ ...form, nim: e.target.value })} />
                      </div>
                  </div>
              </div>

              {/* BARIS 2: EMAIL & HP */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Alamat Email</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                      <input type="email" placeholder="mahasiswa@unu.ac.id" className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 outline-none text-white text-sm font-medium transition-all" onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">WhatsApp</label>
                    <div className="relative group">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                      <input type="text" placeholder="08..." className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 outline-none text-white text-sm font-medium transition-all" onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
                    </div>
                  </div>
              </div>

              {/* BARIS 3: PRODI & GENDER */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                      <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Program Studi</label>
                      <div className="relative group">
                          <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                          <select className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 outline-none text-white text-sm font-medium transition-all appearance-none cursor-pointer" onChange={(e) => setForm({ ...form, prodi: e.target.value })} defaultValue="">
                              <option value="" disabled>Pilih Prodi...</option>
                              <option value="Teknik Informatika">Teknik Informatika</option>
                              <option value="Sistem Informasi">Sistem Informasi</option>
                              <option value="Teknik Sipil">Teknik Sipil</option>
                              <option value="Hukum">Hukum</option>
                              <option value="Manajemen">Manajemen</option>
                          </select>
                      </div>
                  </div>
                  <div>
                      <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Jenis Kelamin</label>
                      <div className="relative group">
                          <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                          <select className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 outline-none text-white text-sm font-medium transition-all appearance-none cursor-pointer" onChange={(e) => setForm({ ...form, gender: e.target.value })} defaultValue="">
                              <option value="" disabled>Pilih Gender...</option>
                              <option value="Laki-laki">Laki-laki</option>
                              <option value="Perempuan">Perempuan</option>
                          </select>
                      </div>
                  </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Kata Sandi</label>
                <div className="relative group">
                  <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                  <input type="password" placeholder="Min. 8 Karakter" className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 outline-none text-white text-sm font-medium transition-all" onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                </div>
              </div>
              
              <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 group disabled:opacity-50 uppercase text-xs tracking-widest mt-4">
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    <span>Daftar & Kirim OTP</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* --- TAMPILAN LANGKAH 2: INPUT OTP --- */}
          {step === 2 && (
             <form onSubmit={handleVerify} className="space-y-5 animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="text-center bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 mb-4">
                  <p className="text-emerald-400 text-xs font-bold uppercase tracking-wider">Kode dikirim ke WhatsApp:</p>
                  <p className="text-white font-black mt-2 text-xl tracking-widest">{form.phone}</p>
                </div>

                <div>
                    <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Masukkan 6 Digit Kode OTP</label>
                    <div className="relative group">
                        <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                        <input 
                          type="text" 
                          placeholder="______" 
                          className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 bg-[#0f1115] focus:border-emerald-500/50 outline-none text-white text-2xl font-bold tracking-[0.5em] text-center transition-all placeholder:tracking-[0.5em]" 
                          maxLength={6}
                          onChange={(e) => setOtp(e.target.value)} 
                          required 
                          autoFocus
                        />
                    </div>
                </div>

                <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 group disabled:opacity-50 uppercase text-xs tracking-widest mt-4">
                  {loading ? (
                     <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <>
                       <span>Verifikasi & Masuk</span>
                       <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>

                <div className="text-center mt-6">
                   <button type="button" onClick={() => setStep(1)} className="text-gray-500 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors">
                      Salah Nomor? Kembali
                   </button>
                </div>
             </form>
          )}
          
          <div className="mt-10 pt-8 border-t border-white/5">
            <p className="text-center text-xs text-gray-500 font-medium">
              Sudah memiliki akun? <Link href="/login" className="text-emerald-500 font-black hover:text-emerald-400 transition-colors">Masuk Di Sini</Link>
            </p>
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-6 opacity-20">
            <Sparkles size={24} />
            <p className="text-[9px] font-black uppercase tracking-[0.4em] text-gray-600">UNU Voice Registration</p>
            <Sparkles size={24} />
        </div>
      </div>
    </div>
  )
}