import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { hari: '1', peminjaman: 12 },
  { hari: '3', peminjaman: 18 },
  { hari: '5', peminjaman: 15 },
  { hari: '7', peminjaman: 22 },
  { hari: '9', peminjaman: 28 },
  { hari: '11', peminjaman: 25 },
  { hari: '13', peminjaman: 30 },
  { hari: '15', peminjaman: 35 },
  { hari: '17', peminjaman: 32 },
  { hari: '19', peminjaman: 38 },
  { hari: '21', peminjaman: 42 },
  { hari: '23', peminjaman: 40 },
  { hari: '25', peminjaman: 45 },
  { hari: '27', peminjaman: 48 },
  { hari: '29', peminjaman: 52 },
  { hari: '31', peminjaman: 50 },
];

export default function StatsChart() {
  return (
    <section className="lp-sec" style={{ background: "var(--white)" }}>
      <div className="lp-sec-hdr">
        <div className="lp-sec-label">Statistik</div>
        <h2 className="lp-sec-title">Aktivitas Peminjaman<br/>1 Bulan Terakhir</h2>
        <p className="lp-sec-desc">Grafik menunjukkan trend peminjaman buku harian selama sebulan terakhir.</p>
      </div>
      <div style={{ 
        background: 'white', 
        padding: '2rem', 
        borderRadius: '16px', 
        boxShadow: '0 4px 16px rgba(11,29,58,.12)',
        border: '1px solid #F3F4F6'
      }}>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis 
              dataKey="hari" 
              stroke="#6B7280"
              style={{ fontSize: '12px', fontWeight: '600' }}
            />
            <YAxis 
              stroke="#6B7280"
              style={{ fontSize: '12px', fontWeight: '600' }}
            />
            <Tooltip 
              contentStyle={{ 
                background: '#0B1D3A', 
                border: 'none', 
                borderRadius: '8px',
                color: 'white',
                fontSize: '13px',
                fontWeight: '600'
              }}
              labelStyle={{ color: '#F59E0B' }}
            />
            <Line 
              type="monotone" 
              dataKey="peminjaman" 
              stroke="#1A56DB" 
              strokeWidth={3}
              dot={{ fill: '#1A56DB', r: 5 }}
              activeDot={{ r: 7, fill: '#F59E0B' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
