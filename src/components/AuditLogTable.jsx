import React from 'react';
import { Lock, Ban, Clock } from 'lucide-react';
import { formatearBs } from '../lib/storage';

export default function AuditLogTable({ ventas, auditoria, onSolicitarAnulacion }) {
  const ventasActivas = ventas.filter((v) => v.estado === 'ACTIVA');
  const ventasAnuladas = ventas.filter((v) => v.estado === 'ANULADA');
  const totalCaja = ventasActivas.reduce((acc, v) => acc + Number(v.montoTotal || 0), 0);

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            VENTAS ACTIVAS
          </p>
          <p className="text-2xl font-extrabold text-[#1B365D] mt-1">{ventasActivas.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            VENTAS ANULADAS
          </p>
          <p className="text-2xl font-extrabold text-red-700 mt-1">{ventasAnuladas.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            TOTAL EN CAJA (ACTIVAS)
          </p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{formatearBs(totalCaja)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            EVENTOS AUDITADOS
          </p>
          <p className="text-2xl font-extrabold text-slate-800 mt-1">{auditoria.length}</p>
        </div>
      </div>

      {/* Tabla de Ventas Inmutable */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#1B365D]" />
          <h3 className="text-sm font-bold text-slate-900">
            Ventas registradas{' '}
            <span className="font-normal text-xs text-slate-500">
              (no existe opción de borrado; solo anulación autorizada)
            </span>
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-4">TICKET</th>
                <th className="py-2.5 px-4">TIMESTAMP (ISO-8601)</th>
                <th className="py-2.5 px-4">USUARIO</th>
                <th className="py-2.5 px-4">DETALLE POR SKU</th>
                <th className="py-2.5 px-4 text-right">MONTO</th>
                <th className="py-2.5 px-4">ESTADO</th>
                <th className="py-2.5 px-4 text-right">ACCIÓN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ventas.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    No existen ventas registradas todavía. Realice una venta desde el módulo POS.
                  </td>
                </tr>
              ) : (
                ventas.map((v) => {
                  const detalleSku = v.items.map((it) => `${it.cantidad}x ${it.sku}`).join(', ');
                  const anulada = v.estado === 'ANULADA';
                  return (
                    <tr key={v.idVenta} className={anulada ? 'bg-red-50/40' : 'hover:bg-slate-50'}>
                      <td className="py-3 px-4 font-mono font-bold text-[#1B365D]">{v.nroTicket}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                        {v.fechaHora}
                      </td>
                      <td className="py-3 px-4 text-slate-800">{v.usuarioResponsable}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                        {detalleSku}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        {formatearBs(v.montoTotal)}
                      </td>
                      <td className="py-3 px-4">
                        {anulada ? (
                          <div>
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                              ANULADA
                            </span>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              Autorizó: {v.autorizadoPor}
                            </p>
                          </div>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            ACTIVA
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {!anulada && (
                          <button
                            type="button"
                            onClick={() => onSolicitarAnulacion(v)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-bold transition cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Solicitar anulación
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bitácora append-only */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#1B365D]" />
          <h3 className="text-sm font-bold text-slate-900">Bitácora de auditoría (append-only)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-4">TIMESTAMP ISO-8601</th>
                <th className="py-2.5 px-4">EVENTO</th>
                <th className="py-2.5 px-4">USUARIO</th>
                <th className="py-2.5 px-4">DETALLE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditoria.map((ev) => (
                <tr key={ev.idAuditoria} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-600">
                    {ev.timestampISO}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-[11px] text-[#1B365D]">
                    {ev.evento}
                  </td>
                  <td className="py-2.5 px-4 text-slate-800">{ev.usuarioResponsable}</td>
                  <td className="py-2.5 px-4 text-slate-700">{ev.detalle}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
