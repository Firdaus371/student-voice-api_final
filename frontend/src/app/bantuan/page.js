"use client"

import Link from 'next/link'

export default function BantuanPage() {
  // Link WhatsApp Otomatis
  const waNumber = "6285609726211" // Format internasional (0 ganti 62)
  const message = "Halo Admin UNU Voice, saya mengalami kendala dan butuh bantuan."
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`

  return (
    <div className="min-h-screen bg-[#0f1115] text-white font-sans selection:bg-green-500 selection:text-black">
      
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      <div className="fixed top-[-20%] right-[-10%] w-[400px] h-[400px] bg-green-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-4xl mx-auto p-6 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 mt-8 gap-4">
            <div>
                <h1 className="text-3xl font-extrabold tracking-tight mb-1">Pusat Bantuan 🛠️</h1>
                <p className="text-gray-400 text-sm">Temukan jawaban atau hubungi tim support kami.</p>
            </div>
            <Link href="/">
                <button className="text-xs font-bold bg-[#191c24] hover:bg-[#222630] border border-gray-700 px-5 py-2.5 rounded-full transition flex items-center gap-2">
                    <span>←</span> Kembali ke Beranda
                </button>
            </Link>
        </div>

        {/* FAQ Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            
            {/* Kartu 1 */}
            <div className="bg-[#191c24] p-6 rounded-2xl border border-gray-800 hover:border-green-500/30 transition duration-300 group">
                <div className="w-10 h-10 bg-blue-900/20 rounded-lg flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition">📝</div>
                <h3 className="font-bold text-lg mb-2 text-white group-hover:text-blue-400 transition">Cara Melapor?</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                    Masuk ke menu <span className="text-white font-bold">Aspirasi</span>, klik tombol "Tulis Aspirasi Baru". Isi judul, pilih kategori, dan jelaskan detail masalahmu.
                </p>
            </div>

            {/* Kartu 2 */}
            <div className="bg-[#191c24] p-6 rounded-2xl border border-gray-800 hover:border-green-500/30 transition duration-300 group">
                <div className="w-10 h-10 bg-purple-900/20 rounded-lg flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition">🕵️</div>
                <h3 className="font-bold text-lg mb-2 text-white group-hover:text-purple-400 transition">Privasi Aman?</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                    Sangat aman. Gunakan fitur <span className="text-white font-bold">Anonim</span> saat melapor jika Anda tidak ingin identitas (Nama/NIM) terlihat oleh publik.
                </p>
            </div>

            {/* Kartu 3 */}
            <div className="bg-[#191c24] p-6 rounded-2xl border border-gray-800 hover:border-green-500/30 transition duration-300 group">
                <div className="w-10 h-10 bg-yellow-900/20 rounded-lg flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition">⏳</div>
                <h3 className="font-bold text-lg mb-2 text-white group-hover:text-yellow-400 transition">Berapa Lama Direspon?</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                    Admin kami memantau sistem setiap hari. Rata-rata respon diberikan dalam waktu <span className="text-white font-bold">1x24 jam</span> pada hari kerja.
                </p>
            </div>

            {/* Kartu 4 */}
            <div className="bg-[#191c24] p-6 rounded-2xl border border-gray-800 hover:border-green-500/30 transition duration-300 group">
                <div className="w-10 h-10 bg-red-900/20 rounded-lg flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition">🚫</div>
                <h3 className="font-bold text-lg mb-2 text-white group-hover:text-red-400 transition">Laporan Ditolak?</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                    Laporan yang mengandung unsur SARA, fitnah tanpa bukti, atau bahasa kasar akan otomatis ditolak dan dihapus oleh sistem.
                </p>
            </div>
        </div>

        {/* Contact Support Section */}
        <div className="bg-gradient-to-r from-green-900/20 to-[#191c24] border border-green-900/50 rounded-2xl p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10 text-8xl rotate-12 pointer-events-none">💬</div>
            
            <h2 className="text-2xl font-bold text-white mb-2">Masih Mengalami Kendala?</h2>
            <p className="text-gray-400 text-sm mb-6 max-w-lg mx-auto">
                Jangan ragu untuk menghubungi tim teknis kami secara langsung. Kami siap membantu menyelesaikan masalah akun atau teknis lainnya.
            </p>
            
            <a href={waLink} target="_blank" rel="noopener noreferrer">
                <button className="bg-[#25D366] hover:bg-[#20bd5a] text-black px-8 py-3 rounded-full font-bold text-sm transition transform hover:scale-105 shadow-lg shadow-green-900/50 flex items-center gap-2 mx-auto">
                    <span className="text-lg">📞</span> Chat Admin via WhatsApp
                </button>
            </a>
            <p className="text-[10px] text-gray-500 mt-4 font-mono">Respon tercepat: 08:00 - 16:00 WIB</p>
        </div>

      </div>
    </div>
  )
}