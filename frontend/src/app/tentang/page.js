"use client"

import Link from 'next/link'
import { useRouter } from 'next/navigation'
// Import Ikon Profesional
import { 
  Megaphone, Lightbulb, ShieldCheck, ArrowLeft, 
  Sparkles, Quote, Fingerprint, Globe 
} from 'lucide-react'

export default function TentangPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-[#0f1115] text-gray-300 font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      
      {/* Background Ambience (Glow Effect Gaya Gemini) */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-emerald-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl text-center relative z-10 animate-fade-in">
        
        {/* Main Icon Symbol */}
        <div className="mb-10 flex justify-center">
            <div className="w-20 h-20 bg-emerald-500 rounded-[24px] rotate-6 flex items-center justify-center shadow-2xl shadow-emerald-500/20 transition-transform hover:rotate-0 duration-500">
                <Megaphone size={40} className="text-black -rotate-6" />
            </div>
        </div>

        {/* Headline Filosofis dengan Kontras Tinggi */}
        <h1 className="text-4xl md:text-6xl font-black mb-8 text-white tracking-tighter leading-[1.1]">
          Karena Diam Bukanlah <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">Pilihan Kita.</span>
        </h1>

        {/* Paragraf Narasi (Storytelling) */}
        <div className="space-y-6 text-base md:text-lg leading-relaxed text-gray-400 font-medium mb-16 px-4 md:px-20">
            <p>
                Di setiap sudut lorong kampus, di antara riuh diskusi, 
                tersimpan gagasan yang seringkali terbentur tembok birokrasi. 
                Kami percaya, <span className="text-white">UNU Lampung Timur</span> bukan sekadar bangunan fisik, 
                melainkan organisme hidup yang bernapas dari aspirasi mahasiswanya.
            </p>
            <p>
                <span className="text-emerald-500 font-black tracking-widest uppercase text-sm">UNU Voice</span> lahir sebagai jembatan. 
                Bukan sekadar kotak saran digital, melainkan sebuah manifesto bahwa 
                suara Anda adalah bahan bakar utama evolusi kampus ini. 
                Kami mengubah keluhan menjadi data, dan data menjadi aksi nyata.
            </p>
        </div>
        
        {/* Kartu Nilai (Core Values) dengan Border Tipis Kontras */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16 text-left">
            {/* Kartu 1 */}
            <div className="bg-[#191c24] p-8 rounded-[32px] border border-white/5 hover:border-emerald-500/30 transition-all duration-500 group shadow-2xl">
                <div className="bg-emerald-500/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-black transition-colors">
                    <Lightbulb size={24} />
                </div>
                <h3 className="font-black text-white text-xl mb-3 uppercase tracking-tight">Transparansi Radikal</h3>
                <p className="text-sm text-gray-500 leading-relaxed font-medium">
                    Tidak ada lagi aspirasi yang hilang. Pantau setiap jejak laporan Anda secara 
                    <span className="text-emerald-500 font-black"> REAL-TIME</span>. Kami membuka tirai birokrasi agar setiap proses menjadi jelas dan terukur.
                </p>
            </div>

            {/* Kartu 2 */}
            <div className="bg-[#191c24] p-8 rounded-[32px] border border-white/5 hover:border-blue-500/30 transition-all duration-500 group shadow-2xl">
                <div className="bg-blue-500/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/20 group-hover:bg-blue-500 group-hover:text-black transition-colors">
                    <ShieldCheck size={24} />
                </div>
                <h3 className="font-black text-white text-xl mb-3 uppercase tracking-tight">Ruang Aman</h3>
                <p className="text-sm text-gray-500 leading-relaxed font-medium">
                    Ketakutan adalah musuh kemajuan. Dengan sistem <span className="text-blue-400 font-black">ANONIMITAS MUTLAK</span>, 
                    identitas Anda adalah rahasia. Berbicaralah lantang untuk kebaikan kampus tanpa rasa was-was.
                </p>
            </div>
        </div>

        {/* Footer Quote & Action */}
        <div className="border-t border-white/5 pt-12 flex flex-col items-center">
            <div className="flex items-center gap-3 text-gray-600 mb-8">
                <Quote size={20} className="text-emerald-500/50" />
                <p className="text-xs font-black uppercase tracking-[0.4em]">
                    Changes begin with a whisper
                </p>
            </div>
            
            <Link href="/">
                <button className="bg-white hover:bg-emerald-500 text-black px-10 py-4 rounded-2xl font-black text-sm transition-all transform hover:scale-105 shadow-2xl shadow-white/10 flex items-center gap-3">
                    <ArrowLeft size={18} /> Kembali ke Beranda
                </button>
            </Link>
        </div>

      </div>

      {/* Decorative Elements */}
      <div className="absolute top-10 right-10 text-white/5 animate-pulse">
        <Sparkles size={100} />
      </div>
      <div className="absolute bottom-10 left-10 text-white/5">
        <Globe size={150} />
      </div>
    </div>
  )
}