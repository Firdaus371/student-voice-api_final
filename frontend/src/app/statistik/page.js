"use client"

import { useState, useEffect } from 'react'
import axios from 'axios'
import Link from 'next/link'

export default function StatistikPage() {
  const [stats, setStats] = useState(null)
  const [aspirations, setAspirations] = useState([])
  const [categoryData, setCategoryData] = useState([])
  const [monthlyData, setMonthlyData] = useState([])
  const [maxMonthValue, setMaxMonthValue] = useState(10) // Default max scale
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
        try {
            // Ambil Data Stats & Semua Aspirasi
            const [resStats, resAsp] = await Promise.all([
                axios.get('http://localhost:8080/aspirations/stats'),
                axios.get('http://localhost:8080/aspirations')
            ])
            
            const rawAspirations = resAsp.data.data || []
            setStats(resStats.data.data)
            setAspirations(rawAspirations)

            // --- 1. OLAH DATA KATEGORI (Sidebar Kiri) ---
            const catCounts = {}
            rawAspirations.forEach(a => {
                const cat = a.category || "Lainnya"
                catCounts[cat] = (catCounts[cat] || 0) + 1
            })
            const catArray = Object.keys(catCounts).map(key => ({
                name: key,
                count: catCounts[key]
            })).sort((a, b) => b.count - a.count)
            setCategoryData(catArray)

            // --- 2. OLAH DATA BULANAN (Grafik Kanan) ---
            const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
            const monthCounts = new Array(12).fill(0)
            
            rawAspirations.forEach(a => {
                const date = new Date(a.created_at)
                // Pastikan tahunnya sesuai (opsional, saat ini ambil semua data)
                // if (date.getFullYear() === 2026) { 
                    const monthIdx = date.getMonth() // 0 = Jan, 11 = Des
                    monthCounts[monthIdx]++
                // }
            })

            const calculatedMax = Math.max(...monthCounts)
            // Set scale minimal 5 supaya grafik bagus kalau data sedikit
            setMaxMonthValue(calculatedMax < 5 ? 5 : calculatedMax) 

            setMonthlyData(months.map((m, i) => ({ name: m, count: monthCounts[i] })))
            setLoading(false)
        } catch (err) {
            console.error(err)
            setLoading(false)
        }
    }
    fetchData()
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-[#0f1115] text-white flex flex-col items-center justify-center font-sans">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 text-sm">Sedang menghitung statistik...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0f1115] text-white font-sans selection:bg-green-500 selection:text-black pb-20">
      
      {/* HEADER */}
      <nav className="border-b border-gray-800 bg-[#191c24]/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <span className="text-2xl">📊</span>
                <h1 className="font-bold text-xl">Data Kampus</h1>
            </div>
            <Link href="/">
                <button className="text-xs font-bold bg-[#2A3038] hover:bg-[#343b46] px-4 py-2 rounded-lg border border-gray-700 transition">
                    Kembali ke Beranda
                </button>
            </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        
        {/* RINGKASAN ATAS (KARTU KECIL) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-[#191c24] p-5 rounded-xl border border-gray-800">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Total Aspirasi</p>
                <p className="text-3xl font-extrabold text-white mt-1">{stats?.total_aspirations || 0}</p>
            </div>
            <div className="bg-[#191c24] p-5 rounded-xl border border-gray-800">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Selesai</p>
                <p className="text-3xl font-extrabold text-green-500 mt-1">{stats?.total_completed || 0}</p>
            </div>
            <div className="bg-[#191c24] p-5 rounded-xl border border-gray-800">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Proses / Pending</p>
                <p className="text-3xl font-extrabold text-yellow-500 mt-1">{stats?.total_pending || 0}</p>
            </div>
            <div className="bg-gradient-to-br from-orange-900/40 to-[#191c24] p-5 rounded-xl border border-orange-500/30">
                <p className="text-[10px] text-orange-400 font-bold uppercase tracking-wider">Topik Terpanas</p>
                <p className="text-xl font-bold text-white mt-1 truncate">{stats?.top_category || "-"}</p>
            </div>
        </div>

        {/* LAYOUT UTAMA */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* --- KOLOM KIRI: KATEGORI --- */}
            <div className="bg-[#191c24] p-6 rounded-2xl border border-gray-800 h-fit">
                <h3 className="font-bold text-md text-yellow-500 mb-6 flex items-center gap-2">
                    📂 Kategori Aspirasi
                </h3>
                
                <div className="space-y-6">
                    {categoryData.length === 0 ? (
                        <p className="text-gray-500 text-xs text-center py-4">Belum ada data.</p>
                    ) : categoryData.map((cat, idx) => (
                        <div key={idx}>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="font-bold text-gray-200">{cat.name}</span>
                                <span className="font-mono text-gray-400 font-bold">{cat.count}</span>
                            </div>
                            <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-blue-600 rounded-full transition-all duration-1000" 
                                    style={{ width: `${(cat.count / stats.total_aspirations) * 100}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 pt-6 border-t border-gray-800">
                    <p className="text-[10px] text-gray-500 text-center uppercase tracking-widest">
                        Total {categoryData.length} Kategori Terdata
                    </p>
                </div>
            </div>

            {/* --- KOLOM KANAN: GRAFIK BATANG --- */}
            <div className="lg:col-span-2 bg-[#191c24] p-6 rounded-2xl border border-gray-800 flex flex-col">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="font-bold text-md text-white flex items-center gap-2">
                            <span>📈</span> Statistik Bulanan (2026)
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">Grafik jumlah aspirasi yang masuk per bulan.</p>
                    </div>
                    <span className="text-[10px] bg-green-900/30 text-green-400 px-2 py-1 rounded border border-green-900 animate-pulse">
                        Real-time
                    </span>
                </div>

                {/* CONTAINER GRAFIK (FIXED HEIGHT) */}
                <div className="flex-1 min-h-[300px] flex flex-col justify-end">
                    
                    {/* AREA BATANG (Relative untuk positioning) */}
                    <div className="relative h-64 border-b border-gray-700 flex items-end gap-2 sm:gap-4 px-2 pb-px">
                        
                        {/* Garis Grid Background */}
                        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10 z-0">
                            <div className="border-t border-gray-400 w-full h-full"></div>
                            <div className="border-t border-gray-400 w-full h-full"></div>
                            <div className="border-t border-gray-400 w-full h-full"></div>
                            <div className="border-t border-gray-400 w-full h-full"></div>
                        </div>

                        {/* RENDER BATANG */}
                        {monthlyData.map((data, idx) => {
                            // Hitung persentase tinggi
                            const heightPercent = Math.round((data.count / maxMonthValue) * 100)
                            const isZero = data.count === 0

                            return (
                                <div key={idx} className="flex-1 h-full flex flex-col justify-end group relative z-10">
                                    
                                    {/* Tooltip Hover */}
                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition shadow-lg pointer-events-none whitespace-nowrap z-20">
                                        {data.count} Aspirasi
                                        <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-white"></div>
                                    </div>

                                    {/* Batang */}
                                    <div 
                                        className={`w-full rounded-t transition-all duration-700 ease-out hover:brightness-110 relative ${isZero ? 'bg-gray-800/50' : 'bg-orange-500'}`}
                                        style={{ height: isZero ? '4px' : `${heightPercent}%` }}
                                    >
                                        {!isZero && <div className="absolute top-0 w-full h-0.5 bg-white/30"></div>}
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* LABEL BULAN (Di luar area grafik agar tidak numpuk) */}
                    <div className="flex gap-2 sm:gap-4 px-2 mt-3">
                        {monthlyData.map((data, idx) => (
                            <div key={idx} className="flex-1 text-center">
                                <p className="text-[10px] text-gray-500 font-mono uppercase truncate">{data.name}</p>
                            </div>
                        ))}
                    </div>
                </div>
                
                {/* Legenda */}
                <div className="mt-6 flex items-center justify-center gap-4 border-t border-gray-800 pt-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-orange-500 rounded-sm"></div>
                        <span className="text-xs text-gray-400">Jumlah Aspirasi</span>
                    </div>
                </div>
            </div>

        </div>
      </div>
    </div>
  )
}