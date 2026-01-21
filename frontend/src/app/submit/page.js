"use client"

import { useState, useEffect } from 'react'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Toaster, toast } from 'react-hot-toast'

export default function SubmitAspiration() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('Akademik')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [loading, setLoading] = useState(false)

  // Cek Login
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      toast.error("Harap login dulu")
      router.push('/login')
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title || !content) return toast.error("Judul dan isi wajib diisi!")

    setLoading(true)
    const token = localStorage.getItem('token')

    try {
      await axios.post('http://localhost:8080/aspirations', {
        title,
        content,
        category,
        is_anonymous: isAnonymous
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      toast.success("Aspirasi berhasil dikirim! 🚀")
      
      // --- PERBAIKAN: Redirect ke Halaman Aspirasi (Bukan Home) ---
      setTimeout(() => {
        router.push('/aspirasi') 
      }, 1000)

    } catch (error) {
      toast.error("Gagal mengirim aspirasi.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0f1115] text-white flex items-center justify-center p-6 font-sans">
      <Toaster position="top-center" />
      
      <div className="max-w-2xl w-full bg-[#191c24] p-8 rounded-2xl border border-gray-800 shadow-2xl animate-fade-in">
        <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
            <div>
                <h1 className="text-2xl font-extrabold text-white">Tulis Aspirasi 📢</h1>
                <p className="text-gray-400 text-sm mt-1">Suara Anda berharga bagi kemajuan kampus.</p>
            </div>
            {/* TOMBOL BATAL -> KEMBALI KE /aspirasi */}
            <Link href="/aspirasi">
                <button className="text-sm text-gray-500 hover:text-white transition">✕ Batal</button>
            </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* JUDUL */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Judul Singkat</label>
            <input 
              type="text" 
              placeholder="Contoh: AC di Gedung B Rusak" 
              className="w-full bg-[#0f1115] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* KATEGORI */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Kategori</label>
            <div className="flex gap-2 flex-wrap">
                {['Akademik', 'Fasilitas Kampus', 'Kemahasiswaan/BEM', 'Keamanan'].map((cat) => (
                    <button
                        type="button"
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold border transition ${category === cat ? 'bg-green-600 border-green-600 text-white shadow-lg shadow-green-900/50' : 'bg-[#0f1115] border-gray-700 text-gray-400 hover:border-gray-500'}`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
          </div>

          {/* ISI LAPORAN */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Isi Laporan / Saran</label>
            <textarea 
              rows="5"
              placeholder="Jelaskan detail aspirasi Anda..." 
              className="w-full bg-[#0f1115] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition resize-none"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          {/* OPSI ANONIM */}
          <div className="flex items-center gap-3 bg-[#0f1115] p-3 rounded-xl border border-gray-800">
            <input 
                type="checkbox" 
                id="anon" 
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-5 h-5 accent-green-600 cursor-pointer rounded"
            />
            <label htmlFor="anon" className="cursor-pointer select-none">
                <span className="block text-sm font-bold text-white">Kirim sebagai Anonim</span>
                <span className="block text-xs text-gray-500">Nama Anda tidak akan ditampilkan di publik.</span>
            </label>
          </div>

          {/* TOMBOL KIRIM */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-green-900/40 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {loading ? "Mengirim..." : "🚀 Kirim Aspirasi"}
          </button>

        </form>
      </div>
    </div>
  )
}