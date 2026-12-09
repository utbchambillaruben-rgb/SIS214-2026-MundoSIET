import React, { useState } from 'react';
import { KeyRound, X } from 'lucide-react';
import { formatearBs } from '../lib/storage';

export default function AdminAuthModal({ venta, onClose, onConfirmarAnulacion }) {
  const [pinAdmin, setPinAdmin] = useState('');
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState('');

  if (!venta) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onConfirmarAnulacion(venta.idVenta, pinAdmin, motivo);
    if (!res.ok) {
      setError(res.error);
    } else {
      setPinAdmin('');
      setMotivo('');
      setError('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-[#1B365D] text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            <KeyRound className="w-4 h-4" />
            <span>Autorización de Administrador</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-blue-200 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-slate-700">
            Anular <strong className="font-mono text-slate-900">{venta.nroTicket}</strong> (
            <strong>{formatearBs(venta.montoTotal)}</strong>). El registro original se conserva y el
            stock se reintegra.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              PIN / credencial del Administrador
            </label>
            <input
              type="password"
              value={pinAdmin}
              onChange={(e) => {
                setPinAdmin(e.target.value);
                setError('');
              }}
              placeholder="Ingrese PIN de Administrador (ADMIN2026)"
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Motivo obligatorio
            </label>
            <textarea
              rows="3"
              value={motivo}
              onChange={(e) => {
                setMotivo(e.target.value);
                setError('');
              }}
              placeholder="Ej.: Devolución justificada por falla de fábrica verificada en mostrador"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/20"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-100 border border-red-200 px-3 py-2 text-xs font-semibold text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold py-2.5 text-sm transition cursor-pointer"
          >
            Autorizar anulación
          </button>
        </form>
      </div>
    </div>
  );
}
