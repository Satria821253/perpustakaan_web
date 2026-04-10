import React, { useState, useEffect, useMemo } from 'react';
import BukuTerlambatRow from './BukuTerlambatRow';

const VirtualTable = ({ 
  data, 
  selectedItems, 
  onSelectItem, 
  onSendReminder, 
  onExtend, 
  onMarkLost, 
  getSeverityLevel,
  itemHeight = 60,
  containerHeight = 400
}) => {
  const [scrollTop, setScrollTop] = useState(0);
  
  const visibleItems = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight) + 1,
      data.length
    );
    
    return data.slice(startIndex, endIndex).map((item, index) => ({
      ...item,
      index: startIndex + index
    }));
  }, [data, scrollTop, itemHeight, containerHeight]);

  const totalHeight = data.length * itemHeight;
  const offsetY = Math.floor(scrollTop / itemHeight) * itemHeight;

  const handleScroll = (e) => {
    setScrollTop(e.target.scrollTop);
  };

  if (data.length <= 50) {
    // Untuk data kecil, render normal tanpa virtualisasi
    return (
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f9fafb' }}>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
              <input type="checkbox" />
            </th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
              Anggota
            </th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
              Buku
            </th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
              Tgl Kembali
            </th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
              Terlambat
            </th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
              Denda
            </th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <BukuTerlambatRow
              key={item.id}
              item={item}
              isSelected={selectedItems.includes(item.id)}
              onSelectItem={onSelectItem}
              onSendReminder={onSendReminder}
              onExtend={onExtend}
              onMarkLost={onMarkLost}
              getSeverityLevel={getSeverityLevel}
            />
          ))}
        </tbody>
      </table>
    );
  }

  // Untuk data besar, gunakan virtual scrolling
  return (
    <div style={{ height: containerHeight, overflow: 'auto' }} onScroll={handleScroll}>
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ position: 'sticky', top: 0, background: '#fff', zIndex: 1 }}>
              <tr style={{ background: '#f9fafb' }}>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                  <input type="checkbox" />
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                  Anggota
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                  Buku
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                  Tgl Kembali
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                  Terlambat
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                  Denda
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => (
                <BukuTerlambatRow
                  key={item.id}
                  item={item}
                  isSelected={selectedItems.includes(item.id)}
                  onSelectItem={onSelectItem}
                  onSendReminder={onSendReminder}
                  onExtend={onExtend}
                  onMarkLost={onMarkLost}
                  getSeverityLevel={getSeverityLevel}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VirtualTable;