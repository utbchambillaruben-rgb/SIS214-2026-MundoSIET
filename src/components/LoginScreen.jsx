import React, { useState } from 'react';
import { Store, Lock, AlertTriangle } from 'lucide-react';
import { USUARIOS_SEED } from '../data/seed';

export default function LoginScreen({ onLogin }) {
  const [selectedUserId, setSelectedUserId] = useState(String(USUARIOS_SEED[0].idUsuario));
  const [pin, setPin] = useState('1234');
  const [error, setError] = useState('');

  const handleUserChange = (e) => {
    const newId = e.target.value;
    setSelectedUserId(newId);
    setPin('');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onLogin(Number(selectedUserId), pin);
    if (!res.ok) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-[#1B365D] text-white p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/10 rounded-lg">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold">
                IMPORTADORA
              </p>
              <h1 className="text-2xl font-bold leading-tight">Mundo SIET</h1>
            </div>
          </div>
          <p className="text-sm text-blue-100 mt-2">
            Sistema TO-BE · Sucursal Ballivián · Gestión de Inventario y Ventas
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Usuario
            </label>
            <select
              value={selectedUserId}
              onChange={handleUserChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/20"
            >
              {USUARIOS_SEED.map((u) => (
                <option key={u.idUsuario} value={u.idUsuario}>
                  {u.nombreCompleto} ({u.rol})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              PIN / Contraseña
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError('');
              }}
              placeholder="Ingrese su PIN de acceso"
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/20"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#1B365D] hover:bg-[#142947] text-white font-semibold py-2.5 px-4 text-sm transition cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            Ingresar al sistema
          </button>

          <div className="pt-3 border-t border-slate-200 text-xs text-slate-500">
            Credenciales de demostración: Encargada <strong className="text-slate-700">1234</strong> ·
            Administrador <strong className="text-slate-700">ADMIN2026</strong>.
          </div>
        </form>
      </div>
    </div>
  );
}
