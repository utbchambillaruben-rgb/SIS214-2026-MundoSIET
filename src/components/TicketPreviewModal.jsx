import React from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import { formatearBs, formatearFechaLocal } from '../lib/storage';

export default function TicketPreviewModal({ resultadoVenta, onClose }) {
  if (!resultadoVenta) return null;

  const { comprobante, latenciaMs } = resultadoVenta;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-emerald-700 text-white px-4 py-3 flex items-center gap-2 text-xs font-bold no-print">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            Venta confirmada · stock sincronizado en {latenciaMs} ms (RNF-03: &lt; 2 s)
          </span>
        </div>

        <div id="printable-ticket" className="p-6 font-mono text-xs text-slate-800">
          <div className="text-center border-b border-dashed border-slate-300 pb-3 mb-3">
            <h3 className="text-sm font-extrabold tracking-wide text-slate-900">
              IMPORTADORA MUNDO SIET
            </h3>
            <p className="text-[11px] text-slate-600">Sucursal Ballivián · La Paz, Bolivia</p>
            <p className="text-xs font-bold text-slate-900 mt-1">
              COMPROBANTE DE VENTA N.º {comprobante.nroTicket}
            </p>
          </div>

          <div className="space-y-1 text-[11px] border-b border-dashed border-slate-300 pb-3 mb-3">
            <p>
              <span className="text-slate-500">Fecha/hora:</span>{' '}
              {formatearFechaLocal(comprobante.fechaEmision)}
            </p>
            <p>
              <span className="text-slate-500">Atendido por:</span> {comprobante.usuarioResponsable}
            </p>
            <p className="break-all">
              <span className="text-slate-500">UUID:</span> {comprobante.idVenta}
            </p>
          </div>

          <div className="border-b border-dashed border-slate-300 pb-3 mb-3">
            <div className="grid grid-cols-12 font-bold text-[10px] text-slate-500 mb-2">
              <div className="col-span-7">SKU / Descripción</div>
              <div className="col-span-2 text-center">Cant</div>
              <div className="col-span-3 text-right">Subtotal</div>
            </div>
            <div className="space-y-2">
              {comprobante.items.map((it) => (
                <div key={it.sku} className="grid grid-cols-12 items-start">
                  <div className="col-span-7 pr-1">
                    <p className="font-bold text-slate-900">{it.sku}</p>
                    <p className="text-[10px] text-slate-600 leading-tight">
                      {it.descripcionExacta}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      P/U {formatearBs(it.precioUnitario)}
                    </p>
                  </div>
                  <div className="col-span-2 text-center">{it.cantidad}</div>
                  <div className="col-span-3 text-right font-bold">
                    {formatearBs(it.subtotal)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-sm font-extrabold text-slate-900 mb-3">
            <span>TOTAL</span>
            <span>{formatearBs(comprobante.montoImpreso)}</span>
          </div>

          <p className="text-center text-[10px] text-slate-500">
            Registro inmutable · Atención registrada en {comprobante.duracionSeg} s
          </p>
        </div>

        <div className="px-6 pb-5 flex items-center gap-3 no-print">
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white font-bold py-2.5 text-xs transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Imprimir ticket
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold py-2.5 text-xs transition cursor-pointer"
          >
            Nueva venta
          </button>
        </div>
      </div>
    </div>
  );
}
