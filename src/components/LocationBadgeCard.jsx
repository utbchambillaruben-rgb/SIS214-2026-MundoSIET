import React from 'react';
import { MapPin, Plus, AlertTriangle } from 'lucide-react';
import { StockSyncService } from '../services/StockSyncService';
import { formatearBs } from '../lib/storage';

export default function LocationBadgeCard({ repuesto, ubicaciones, onAgregarCarrito }) {
  if (!repuesto) {
    return (
      <div className="bg-slate-100/70 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
        Seleccione un repuesto del listado superior para ver su localización física (Estante y Gaveta).
      </div>
    );
  }

  const ub = StockSyncService.obtenerUbicacionDeRepuesto(repuesto, ubicaciones);
  const agotado = repuesto.stockActual === 0;

  return (
    <div
      className={`bg-white rounded-xl border-2 shadow-sm p-4 transition ${
        agotado ? 'border-red-400' : 'border-[#1B365D]'
      }`}
    >
      <p className="text-xs font-mono font-bold text-slate-500">{repuesto.sku}</p>
      <h3 className="text-base font-bold text-slate-900 mt-0.5">{repuesto.descripcionExacta}</h3>
      <p className="text-xs text-slate-600 mt-0.5">
        {repuesto.categoria} · Precio afiliado{' '}
        <strong className="text-slate-900">{formatearBs(repuesto.precioAfiliado)}</strong>
      </p>

      <div className="mt-3 rounded-xl bg-[#1B365D] text-white px-4 py-3.5 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-white/10 shrink-0">
          <MapPin className="w-5 h-5 text-blue-200" />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-blue-200 font-semibold">
            LOCALIZACIÓN FÍSICA (RF-03)
          </p>
          <p className="text-lg font-extrabold tracking-wide leading-snug">{ub.textoCompleto}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {agotado ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-100 text-red-800 text-xs font-bold">
            <AlertTriangle className="w-3.5 h-3.5" />
            AGOTADO · alerta registrada
          </span>
        ) : (
          <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
            Stock disponible: {repuesto.stockActual}
          </span>
        )}

        <button
          type="button"
          disabled={agotado}
          onClick={() => onAgregarCarrito(repuesto)}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
            agotado
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-[#1B365D] hover:bg-[#142947] text-white cursor-pointer'
          }`}
        >
          <Plus className="w-4 h-4" />
          Agregar a venta (Enter)
        </button>
      </div>
    </div>
  );
}
