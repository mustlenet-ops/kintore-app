'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [name, setName] = useState('')
  const [weight, setWeight] = useState('')
  const [ranking, setRanking] = useState<any[]>([])
  const [lastDev, setLastDev] = useState<number | null>(null) // 最新の偏差値

  const fetchRanking = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('bench_press', { ascending: false })
    if (error) console.error(error)
    else setRanking(data || [])
  }

  useEffect(() => { fetchRanking() }, [])

  // 偏差値を計算する関数
  const calculateStandardScore = (currentWeight: number, allData: any[]) => {
    if (allData.length === 0) return 50
    const weights = allData.map(d => d.bench_press)
    const n = weights.length
    const mean = weights.reduce((a, b) => a + b, 0) / n
    const variance = weights.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n
    const stdDev = Math.sqrt(variance)
    
    if (stdDev === 0) return 50
    return Math.round(((currentWeight - mean) * 10 / stdDev) + 50)
  }

  const handleSave = async () => {
    if (!name || !weight) return alert('入力してください')
    const numWeight = Number(weight)
    
    const { error } = await supabase.from('profiles').insert([
      { display_name: name, bench_press: numWeight }
    ])
    
    if (error) {
      alert('エラー: ' + error.message)
    } else {
      // 保存成功したら、その場ですぐ偏差値を計算して表示
      const score = calculateStandardScore(numWeight, ranking)
      setLastDev(score)
      alert(`保存成功！今回の偏差値は【${score}】です！`)
      fetchRanking()
    }
  }

  return (
    <main style={{ padding: '40px', backgroundColor: 'white', minHeight: '100vh', color: 'black', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>🔥 筋トレ偏差値測定</h1>
      
      {/* 偏差値のハイライト表示 */}
      {lastDev !== null && (
        <div style={{ backgroundColor: '#f0f7ff', padding: '20px', borderRadius: '10px', marginBottom: '20px', textAlign: 'center', border: '2px solid #0070f3' }}>
          <p style={{ fontSize: '18px', margin: 0 }}>今回のあなたの偏差値は...</p>
          <p style={{ fontSize: '48px', fontWeight: 'bold', color: '#0070f3', margin: '10px 0' }}>{lastDev}</p>
          <p style={{ fontSize: '14px', color: '#666' }}>（全{ranking.length}件のデータから算出）</p>
        </div>
      )}

      {/* 入力フォーム */}
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #eee', borderRadius: '8px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <input placeholder="名前" onChange={e => setName(e.target.value)} style={{ border: '1px solid #ccc', padding: '10px', borderRadius: '4px' }} />
        <input placeholder="重量(kg)" type="number" onChange={e => setWeight(e.target.value)} style={{ border: '1px solid #ccc', padding: '10px', borderRadius: '4px' }} />
        <button onClick={handleSave} style={{ padding: '10px 20px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>判定！</button>
      </div>

      {/* ランキング表 */}
      <h2 style={{ fontSize: '20px', marginBottom: '10px' }}>🏆 猛者たちの記録（TOP10）</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ backgroundColor: '#f8f8f8' }}>
          <tr>
            <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>順位</th>
            <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>名前</th>
            <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>重量</th>
          </tr>
        </thead>
        <tbody>
          {ranking.slice(0, 10).map((user, index) => (
            <tr key={user.id} style={{ borderBottom: '1px solid #eee', textAlign: 'center' }}>
              <td style={{ padding: '12px' }}>{index + 1}位</td>
              <td style={{ padding: '12px' }}>{user.display_name}</td>
              <td style={{ padding: '12px', fontWeight: 'bold' }}>{user.bench_press} kg</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}