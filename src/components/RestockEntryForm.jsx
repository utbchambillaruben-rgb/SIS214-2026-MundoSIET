import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { formatearFechaLocal } from '../lib/storage';

export default function RestockEntryForm({ repuestos, ingresosReposicion, onRegistrarReposicion }) {
  const defaultSku =
    repuestos.find((r) => r.stockActual === 0)?.sku || (repuestos[0] ? repuestos[0].sku : '');
  const [sku, setSku] = useState(defaultSku);
  const [cantidad, setCantidad] = useState(2);
  const [nroGuia, setNroGuia] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!sku) return;
    const ok = onRegistrarReposicion(sku, Number(cantidad), nroGuia);
    if (ok) {
      setCantidad(1);
      setNroGuia('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <Package className="w-4 h-4 text-[#1B365D]" />
          <h3 className="text-sm font-bold text-slate-900">Registrar ingreso de reposición</h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Repuesto (SKU)
            </label>
            <select
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#1B365D] focus:outline-none"
            >
              {repuestos.map((r) => (
                <option key={r.sku} value={r.sku}>
                  {r.sku} — stock {r.stockActual}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cantidad recibida
              </label>
              <input
                type="number"
                min="1"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-[#1B365D] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                N.º guía / remito del Repartidor
              </label>
              <input
                type="text"
                value={nroGuia}
                onChange={(e) => setNroGuia(e.target.value)}
                placeholder="Ej.: GR-0153"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-[#1B365D] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#1B365D] hover:bg-[#142947] text-white font-bold py-2.5 text-xs transition cursor-pointer"
          >
            Registrar ingreso y actualizar stock
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <h4 className="text-xs font-bold text-slate-800 mb-2">Últimos ingresos del Repartidor</h4>
        {ingresosReposicion.length === 0 ? (
          <p className="text-xs text-slate-400">Aún no se registraron ingresos en esta sesión.</p>
        ) : (
          <ul className="space-y-2">
            {ingresosReposicion.slice(0, 6).map((ing) => (
              <li
                key={ing.idIngreso}
                className="text-xs text-slate-700 border-l-2 border-emerald-500 pl-2.5 py-0.5"
              >
                <strong className="font-mono">{ing.sku}</strong> +{ing.cantidad} ·{' '}
                <span className="font-mono font-semibold">{ing.nroGuia}</span> ·{' '}
                <span className="text-slate-500">{formatearFechaLocal(ing.fechaHora)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
