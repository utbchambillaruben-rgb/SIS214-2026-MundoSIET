import React, { useState } from 'react';
import { ScanBarcode } from 'lucide-react';

export default function BarcodeQuickInput({ onScanSku }) {
  const [codigo, setCodigo] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const limpio = codigo.trim().toUpperCase();
      if (!limpio) return;
      onScanSku(limpio);
      setCodigo('');
    }
  };

  return (
    <div className="relative mb-3">
      <ScanBarcode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
      <input
        type="text"
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Escanear código de barras / SKU exacto y presionar Enter"
        className="w-full pl-9 pr-3 py-2 text-xs font-mono rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/20"
      />
    </div>
  );
}
