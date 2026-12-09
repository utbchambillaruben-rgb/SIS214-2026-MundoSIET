import React from 'react';
import { ShoppingCart, Clock, Trash2, Printer } from 'lucide-react';
import BarcodeQuickInput from './BarcodeQuickInput';
import { formatearBs } from '../lib/storage';

export default function POSCheckoutPanel({
  carrito,
  repuestos,
  segundosAtencion,
  onScanSku,
  onChangeCantidad,
  onRemoveItem,
  onConfirmarVenta,
}) {
  const formatTimer = (secs) => {
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  let hayErrorStock = false;
  const itemsEvaluados = carrito.map((item) => {
    const rep = repuestos.find((r) => r.sku === item.sku);
    const stockReal = rep ? rep.stockActual : 0;
    const invalido = !Number.isInteger(item.cantidad) || item.cantidad <= 0 || item.cantidad > stockReal;
    if (invalido) hayErrorStock = true;
    return {
      ...item,
      stockReal,
      invalido,
      subtotal: Number(item.cantidad || 0) * Number(item.precioUnitario),
    };
  });

  const totalCalculado = hayErrorStock
    ? 0
    : itemsEvaluados.reduce((acc, it) => acc + it.subtotal, 0);

  const puedeConfirmar = itemsEvaluados.length > 0 && !hayErrorStock;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between h-full">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-[#1B365D]" />
            <h2 className="text-sm font-bold text-slate-900">Venta en curso</h2>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
              segundosAtencion >= 45
                ? 'bg-red-100 text-red-800'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Atención: {formatTimer(segundosAtencion)} · meta &lt; 45 s
          </span>
        </div>

        <BarcodeQuickInput onScanSku={onScanSku} />

        <div className="border-t border-slate-200 pt-2">
          <div className="grid grid-cols-12 text-[10px] font-bold uppercase tracking-wider text-slate-500 pb-1.5 border-b border-slate-100">
            <div className="col-span-5">SKU / DESCRIPCIÓN</div>
            <div className="col-span-2 text-center">CANT.</div>
            <div className="col-span-2 text-right">P/U</div>
            <div className="col-span-3 text-right">SUBTOTAL</div>
          </div>

          {itemsEvaluados.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">
              Sin ítems. Agregue repuestos por SKU.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {itemsEvaluados.map((item) => (
                <div
                  key={item.sku}
                  className={`grid grid-cols-12 items-center py-2.5 px-1.5 text-xs rounded transition ${
                    item.invalido ? 'bg-red-50' : ''
                  }`}
                >
                  <div className="col-span-5 pr-2">
                    <p className="font-mono text-[10px] font-bold text-slate-500">{item.sku}</p>
                    <p className="font-medium text-slate-800 leading-snug">
                      {item.descripcionExacta}
                    </p>
                    {item.invalido && (
                      <p className="text-[11px] font-bold text-red-700 mt-0.5">
                        Cantidad supera el stock disponible ({item.stockReal})
                      </p>
                    )}
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <input
                      type="number"
                      min="1"
                      value={item.cantidad}
                      onChange={(e) => onChangeCantidad(item.sku, parseInt(e.target.value, 10) || 0)}
                      className={`w-14 text-center rounded border px-1.5 py-1 text-xs font-bold ${
                        item.invalido
                          ? 'border-red-500 bg-white text-red-700'
                          : 'border-slate-300 bg-white text-slate-900'
                      }`}
                    />
                  </div>
                  <div className="col-span-2 text-right text-slate-600">
                    {formatearBs(item.precioUnitario)}
                  </div>
                  <div className="col-span-3 flex items-center justify-end gap-1.5">
                    <span className="font-bold text-slate-900">
                      {formatearBs(item.subtotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.sku)}
                      title="Quitar ítem"
                      className="text-slate-400 hover:text-red-600 p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t-2 border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-slate-600">
            Total calculado por SKU (no existe monto global libre)
          </span>
          <span className="text-xl font-extrabold text-[#1B365D]">
            {formatearBs(totalCalculado)}
          </span>
        </div>

        <button
          type="button"
          disabled={!puedeConfirmar}
          onClick={onConfirmarVenta}
          className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold transition ${
            puedeConfirmar
              ? 'bg-[#1B365D] hover:bg-[#142947] text-white shadow-sm cursor-pointer'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Printer className="w-4 h-4" />
          Confirmar venta e imprimir ticket
        </button>
      </div>
    </div>
  );
}
