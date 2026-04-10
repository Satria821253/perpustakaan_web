import React, { memo } from 'react';

const BukuTerlambatRow = memo(({ 
  item, 
  isSelected, 
  onSelectItem, 
  onSendReminder, 
  onExtend, 
  onMarkLost, 
  getSeverityLevel 
}) => {
  const severity = getSeverityLevel(item.hari_terlambat);

  return (
    <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
      <td style={{ padding: '12px' }}>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => onSelectItem(item.id, e.target.checked)}
        />
      </td>
      
      <td style={{ padding: '12px' }}>
        <div>
          <div style={{ fontSize: '14px', fontWeight: '500', color: '#1a1d23' }}>
            {item.anggota_nama}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>
            {item.nomor_anggota}
          </div>
        </div>
      </td>
      
      <td style={{ padding: '12px' }}>
        <div style={{ fontSize: '14px', color: '#1a1d23' }}>
          {item.judul}
        </div>
      </td>
      
      <td style={{ padding: '12px' }}>
        <div style={{ fontSize: '14px', color: '#1a1d23' }}>
          {new Date(item.tanggal_kembali).toLocaleDateString('id-ID')}
        </div>
      </td>
      
      <td style={{ padding: '12px' }}>
        <span style={{
          background: severity.color,
          color: '#fff',
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '12px',
          fontWeight: '500'
        }}>
          {item.hari_terlambat} hari
        </span>
      </td>
      
      <td style={{ padding: '12px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#ef4444' }}>
          Rp {item.denda?.toLocaleString('id') || 0}
        </div>
      </td>
      
      <td style={{ padding: '12px' }}>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            onClick={() => onSendReminder(item.id)}
            style={{
              background: '#f59e0b',
              color: '#fff',
              border: 'none',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            📧
          </button>
          
          <button
            onClick={() => onExtend(item)}
            style={{
              background: '#10b981',
              color: '#fff',
              border: 'none',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            📅
          </button>
          
          <button
            onClick={() => onMarkLost(item)}
            style={{
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            ❌
          </button>
        </div>
      </td>
    </tr>
  );
});

BukuTerlambatRow.displayName = 'BukuTerlambatRow';

export default BukuTerlambatRow;