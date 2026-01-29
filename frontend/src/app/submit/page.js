"use client"

import { useState, useEffect } from 'react'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Toaster, toast } from 'react-hot-toast'
// Import Ikon Profesional
import { 
  Megaphone, X, Send, ShieldCheck, 
  ArrowLeft, ImagePlus, Layout 
} from 'lucide-react'

export default function SubmitAspiration() {
  const router = useRouter()
  
  // --- STATE FORM ---
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('Akademik')
  const [isAnonymous, setIsAnonymous] = useState(false)
  
  // --- STATE MEDIA ---
  const [images, setImages] = useState([]) // File asli untuk dikirim ke backend
  const [previews, setPreviews] = useState([]) // URL untuk menampilkan pratinjau
  
  // --- STATE UI ---
  const [loading, setLoading] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  // Cek Login & Cegah Hydration Error
  useEffect(() => {
    setIsMounted(true)
    const token = localStorage.getItem('token')
    if (!token) {
      toast.error("Harap login terlebih dahulu")
      router.push('/login')
    }
  }, [router])

  // --- HANDLER GAMBAR ---
  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files)
    
    // Tambahkan file baru ke state images
    setImages(prev => [...prev, ...selectedFiles])

    // Buat URL pratinjau untuk file baru
    const newPreviews = selectedFiles.map(file => URL.createObjectURL(file))
    setPreviews(prev => [...prev, ...newPreviews])
  }

  const removeImage = (index) => {
    // Hapus file dari list images
    setImages(prev => prev.filter((_, i) => i !== index))
    
    // Revoke URL pratinjau untuk menghemat memori, lalu hapus dari list previews
    URL.revokeObjectURL(previews[index])
    setPreviews(prev => prev.filter((_, i) => i !== index))
  }

  // --- HANDLER SUBMIT ---
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title || !content) return toast.error("Judul dan detail aspirasi wajib diisi!")

    setLoading(true)
    const token = localStorage.getItem('token')
    
    // Gunakan FormData untuk mengirim data multipart (teks + file)
    const formData = new FormData()
    formData.append('title', title)
    formData.append('content', content)
    formData.append('category', category)
    formData.append('is_anonymous', isAnonymous)
    
    // Masukkan semua file foto ke key 'images'
    images.forEach((img) => {
      formData.append('images', img)
    })

    try {
      await axios.post('http://localhost:8080/aspirations', formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data' 
        }
      })

      toast.success("Aspirasi dan Bukti Berhasil Dikirim!")
      
      setTimeout(() => {
        router.push('/aspirasi') 
      }, 1000)

    } catch (error) {
      console.error(error)
      toast.error("Gagal mengirim aspirasi. Silakan coba lagi.")
      setLoading(false)
    }
  }

  if (!isMounted) return null

  return (
    <div className="min-h-screen bg-[#0f1115] text-white flex items-center justify-center p-6 font-sans relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      <Toaster position="top-center" />
      
      {/* Efek Glow Background */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-2xl w-full relative z-10 animate-fade-in">
        
        {/* Navigasi Kembali */}
        <Link href="/aspirasi">
            <button className="flex items-center gap-2 text-gray-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest mb-8 group">
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Daftar Aspirasi
            </button>
        </Link>

        <div className="bg-[#191c24] p-10 rounded-[40px] border border-white/5 shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4 border-b border-white/5 pb-8">
              <div>
                  <div className="flex items-center gap-3 mb-2">
                      <div className="bg-emerald-500 p-2 rounded-xl shadow-lg shadow-emerald-500/20 text-black">
                          <Megaphone size={24} />
                      </div>
                      <h1 className="text-3xl font-black tracking-tight uppercase">Tulis Aspirasi</h1>
                  </div>
                  <p className="text-gray-500 text-[11px] font-bold uppercase tracking-[0.2em]">Lampirkan bukti foto untuk memperkuat laporan Anda.</p>
              </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* INPUT JUDUL */}
            <div>
              <label className="block text-[10px] font-black text-gray-500 mb-3 uppercase tracking-widest">Judul Singkat Laporan</label>
              <input 
                type="text" 
                placeholder="Contoh: Lampu Jalan Gedung C Padam" 
                className="w-full bg-[#0f1115] border border-white/5 rounded-2xl px-6 py-4 text-white outline-none focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 transition-all font-medium placeholder-gray-700"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* PILIH KATEGORI - PERUBAHAN DI SINI MENAMBAHKAN "Lainnya" */}
            <div>
              <label className="block text-[10px] font-black text-gray-500 mb-4 uppercase tracking-widest">Pilih Kategori</label>
              <div className="flex gap-2 flex-wrap">
                  {['Akademik', 'Fasilitas Kampus', 'Kemahasiswaan/BEM', 'Keamanan', 'Lainnya'].map((cat) => (
                      <button
                          type="button"
                          key={cat}
                          onClick={() => setCategory(cat)}
                          className={`px-5 py-2.5 rounded-full text-[10px] font-black border transition-all uppercase tracking-wider ${category === cat ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl shadow-emerald-600/20 scale-105' : 'bg-transparent border-white/5 text-gray-500 hover:border-white/20 hover:text-white'}`}
                      >
                          {cat}
                      </button>
                  ))}
              </div>
            </div>

            {/* AREA UPLOAD FOTO MULTIPLE */}
            <div>
              <label className="block text-[10px] font-black text-gray-500 mb-4 uppercase tracking-widest">Lampiran Barang Bukti (Foto)</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {previews.map((url, index) => (
                  <div key={index} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group animate-in zoom-in-95 duration-200">
                    <img src={url} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                    <button 
                      type="button" 
                      onClick={() => removeImage(index)} 
                      className="absolute top-2 right-2 bg-rose-500 p-1.5 rounded-full text-white shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110 active:scale-90"
                    >
                      <X size={12}/>
                    </button>
                  </div>
                ))}
                
                {/* Tombol Input File */}
                <label className="aspect-square rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:bg-emerald-500/5 hover:border-emerald-500/50 transition-all text-gray-500 hover:text-emerald-500 group">
                  <ImagePlus size={28} className="group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-[9px] font-black uppercase mt-2">Tambah Foto</span>
                  <input 
                    type="file" 
                    multiple 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleImageChange} 
                  />
                </label>
              </div>
            </div>

            {/* DETAIL MASALAH */}
            <div>
              <label className="block text-[10px] font-black text-gray-500 mb-3 uppercase tracking-widest">Detail Aspirasi / Saran</label>
              <textarea 
                rows="5"
                placeholder="Jabarkan masalah atau saran Anda secara lengkap..." 
                className="w-full bg-[#0f1115] border border-white/5 rounded-[24px] px-6 py-5 text-white outline-none focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 transition-all resize-none font-medium leading-relaxed placeholder-gray-700"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            {/* OPSI ANONIM */}
            <div 
              className="flex items-center gap-4 bg-[#0f1115] p-6 rounded-[24px] border border-white/5 group hover:border-emerald-500/20 transition-all cursor-pointer" 
              onClick={() => setIsAnonymous(!isAnonymous)}
            >
              <input 
                  type="checkbox" 
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-6 h-6 accent-emerald-500 cursor-pointer rounded-lg border-white/10"
              />
              <div className="select-none">
                  <div className="flex items-center gap-2 mb-0.5">
                      <ShieldCheck size={14} className={isAnonymous ? "text-emerald-500" : "text-gray-600"} />
                      <span className="text-sm font-black text-white uppercase tracking-tight">Kirim sebagai Anonim</span>
                  </div>
                  <span className="block text-[10px] text-gray-600 font-bold uppercase tracking-wider">Identitas asli Anda tidak akan ditampilkan ke publik.</span>
              </div>
            </div>

            {/* TOMBOL AKSI KIRIM */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-5 rounded-[24px] transition-all shadow-2xl shadow-emerald-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-3 uppercase text-xs tracking-[0.2em] group"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> 
                  Kirim Aspirasi Sekarang
                </>
              )}
            </button>

          </form>
        </div>

        {/* Footer Dekomposisi */}
        <div className="mt-8 flex justify-center items-center gap-3 opacity-20">
            <Layout size={16} />
            <p className="text-[9px] font-black uppercase tracking-[0.4em]">UNU Voice Submission System</p>
        </div>
      </div>
    </div>
  )
}