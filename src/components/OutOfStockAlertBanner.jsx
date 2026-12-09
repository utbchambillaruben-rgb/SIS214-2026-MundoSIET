import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function OutOfStockAlertBanner({ repuestos, alertasFaltantes }) {
  const agotados = repuestos.filter((r) => r.stockActual === 0);
  const alertasPendientes = alertasFaltantes.filter((a) => a.estado === 'PENDIENTE');

  if (agotados.length === 0) return null;

  return (
    <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 mb-4">
      <div className="flex items-center gap-2 text-red-800 font-bold text-sm">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          {agotados.length} repuesto(s) agotado(s) · {alertasPendientes.length} alerta(s)
          pendiente(s) para Almacén Central
        </span>
      </div>
      <div className="mt-1.5 space-y-1">
        {agotados.map((item) => {
          const tieneAlerta = alertasPendientes.some((a) => a.sku === item.sku);
          return (
            <p key={item.sku} className="text-xs text-red-700">
              <strong className="font-mono">{item.sku}</strong> — {item.descripcionExacta} ·{' '}
              {tieneAlerta ? 'alerta enviada a Almacén Central' : 'sin consulta reciente'}
            </p>
          );
        })}
      </div>
    </div>
  );
}
