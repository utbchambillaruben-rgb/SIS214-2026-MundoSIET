import React from 'react';
import { Search } from 'lucide-react';
import { StockSyncService } from '../services/StockSyncService';

export default function SKUSearchBar({
  query,
  onQueryChange,
  repuestos,
  ubicaciones,
  selectedSku,
  onSelectRepuesto,
}) {
  const termino = query.trim().toLowerCase();
  const resultados = repuestos.filter((r) => {
    if (!termino) return true;
    return (
      r.sku.toLowerCase().includes(termino) ||
      r.descripcionExacta.toLowerCase().includes(termino) ||
      r.categoria.toLowerCase().includes(termino)
    );
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
        BUSCAR REPUESTO (SKU, MODELO O DESCRIPCIÓN)
      </label>
      <div className="relative mb-3">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Ej. A52, iPhone 11, PANT-A52-OLED..."
          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border-2 border-[#1B365D] bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B365D]/20"
        />
      </div>

      <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
        {resultados.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">
            No se encontraron repuestos que coincidan con «{query}».
          </p>
        ) : (
          resultados.map((rep) => {
            const ub = StockSyncService.obtenerUbicacionDeRepuesto(rep, ubicaciones);
            const agotado = rep.stockActual === 0;
            const isSelected = selectedSku === rep.sku;
            return (
              <button
                key={rep.sku}
                type="button"
                onClick={() => onSelectRepuesto(rep)}
                className={`w-full text-left px-3 py-2.5 rounded-lg border transition flex items-center justify-between gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50/80 border-[#1B365D] ring-1 ring-[#1B365D]/30'
                    : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-200'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono font-bold text-slate-500">{rep.sku}</p>
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {rep.descripcionExacta}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  {agotado ? (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700">
                      AGOTADO
                    </span>
                  ) : (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                      Stock {rep.stockActual}
                    </span>
                  )}
                  <p className="text-[11px] font-mono text-slate-500 mt-0.5">{ub.textoCorto}</p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
