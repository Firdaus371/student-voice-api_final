"use client"

import Link from 'next/link'

export default function TentangPage() {
  return (
    <div className="min-h-screen bg-[#0f1115] text-gray-300 font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden selection:bg-green-500 selection:text-black">
      
      {/* Background Ambience (Glow Effect) */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-green-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-900/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-3xl text-center relative z-10">
        
        {/* Icon / Logo Symbol */}
        <div className="mb-8 flex justify-center">
            <div className="w-20 h-20 bg-gradient-to-tr from-green-500 to-emerald-800 rounded-2xl rotate-3 flex items-center justify-center shadow-lg shadow-green-900/50">
                <span className="text-4xl text-white drop-shadow-md">🔥</span>
            </div>
        </div>

        {/* Headline Filosofis */}
        <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-white leading-tight">
          Karena Diam Bukanlah <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">Pilihan Kita.</span>
        </h1>

        {/* Paragraf Narasi (Storytelling) */}
        <div className="space-y-6 text-sm md:text-base leading-relaxed text-gray-400 font-light mb-12 px-4 md:px-12">
            <p>
                Di setiap sudut lorong kampus, di antara tumpukan buku dan riuh diskusi, 
                tersimpan gagasan-gagasan liar yang seringkali terbentur tembok birokrasi. 
                Kami percaya, <strong>UNU Lampung Timur</strong> bukan sekadar bangunan fisik, 
                melainkan organisme hidup yang bernapas dari aspirasi mahasiswanya.
            </p>
            <p>
                <span className="text-white font-bold">UNU Voice</span> lahir sebagai jembatan. 
                Bukan sekadar kotak saran digital, melainkan sebuah manifesto bahwa 
                suara kalian adalah bahan bakar utama evolusi kampus ini. 
                Kami mengubah keluhan menjadi data, dan data menjadi aksi nyata.
            </p>
        </div>
        
        {/* Kartu Nilai (Core Values) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12 text-left">
            {/* Kartu 1 */}
            <div className="bg-[#191c24]/60 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-green-500/50 transition duration-300 group">
                <div className="bg-green-900/20 w-10 h-10 rounded-lg flex items-center justify-center mb-4 border border-green-900/50 group-hover:bg-green-500 group-hover:text-black transition">
                    💡
                </div>
                <h3 className="font-bold text-white text-lg mb-2">Transparansi Radikal</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                    Tidak ada lagi aspirasi yang hilang ditelan bumi. Pantau setiap jejak langkah laporanmu secara 
                    <span className="text-green-400 font-mono"> Real-time</span>. Kami membuka tirai birokrasi agar cahaya kebenaran bisa masuk.
                </p>
            </div>

            {/* Kartu 2 */}
            <div className="bg-[#191c24]/60 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-blue-500/50 transition duration-300 group">
                <div className="bg-blue-900/20 w-10 h-10 rounded-lg flex items-center justify-center mb-4 border border-blue-900/50 group-hover:bg-blue-500 group-hover:text-black transition">
                    🛡️
                </div>
                <h3 className="font-bold text-white text-lg mb-2">Ruang Aman Berekspresi</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                    Ketakutan adalah musuh kemajuan. Dengan sistem <span className="text-blue-400 font-mono">Enkripsi & Anonimitas</span>, 
                    identitasmu adalah rahasia mutlak. Berbicaralah lantang tanpa rasa was-was.
                </p>
            </div>
        </div>

        {/* Footer Quote & Action */}
        <div className="border-t border-gray-800 pt-8">
            <p className="text-xs font-mono text-gray-500 mb-6 uppercase tracking-[0.2em]">
                "Changes begin with a whisper."
            </p>
            <Link href="/">
                <button className="bg-white hover:bg-gray-200 text-black px-8 py-3 rounded-full font-bold text-sm transition transform hover:scale-105 shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                    Kembali Membangun Peradaban →
                </button>
            </Link>
        </div>

      </div>
    </div>
  )
}