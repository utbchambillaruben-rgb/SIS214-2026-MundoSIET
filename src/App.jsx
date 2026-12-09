import React, { useState, useEffect } from 'react';
import { Store, LogOut, RotateCcw } from 'lucide-react';
import { StockSyncService } from './services/StockSyncService';
import { formatearBs } from './lib/storage';
import LoginScreen from './components/LoginScreen';
import SKUSearchBar from './components/SKUSearchBar';
import LocationBadgeCard from './components/LocationBadgeCard';
import POSCheckoutPanel from './components/POSCheckoutPanel';
import TicketPreviewModal from './components/TicketPreviewModal';
import OutOfStockAlertBanner from './components/OutOfStockAlertBanner';
import RestockEntryForm from './components/RestockEntryForm';
import AuditLogTable from './components/AuditLogTable';
import AdminAuthModal from './components/AdminAuthModal';

export default function App() {
  const [estado, setEstado] = useState(() => StockSyncService.cargarEstado());
  const [usuarioActivo, setUsuarioActivo] = useState(null);
  const [tab, setTab] = useState('pos'); // 'pos' | 'inventario' | 'auditoria'

  // Estado POS
  const [query, setQuery] = useState('');
  const [selectedSku, setSelectedSku] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [segundosAtencion, setSegundosAtencion] = useState(0);
  const [timerActivo, setTimerActivo] = useState(false);

  // Modales & Toast
  const [resultadoVenta, setResultadoVenta] = useState(null);
  const [ventaParaAnular, setVentaParaAnular] = useState(null);
  const [toast, setToast] = useState(null);

  const mostrarToast = (mensaje, tipo = 'info') => {
    setToast({ mensaje, tipo });
  };

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  // Temporizador de atención en mostrador (RNF-01: meta < 45 s)
  useEffect(() => {
    if (!timerActivo) return;
    const id = setInterval(() => {
      setSegundosAtencion((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerActivo]);

  const handleLogin = (idUsuario, pin) => {
    const res = StockSyncService.autenticarUsuario(idUsuario, pin, estado);
    if (res.ok) {
      setEstado(res.estado);
      setUsuarioActivo(res.usuario);
    }
    return res;
  };

  const handleLogout = () => {
    setUsuarioActivo(null);
    setCarrito([]);
    setSelectedSku(null);
    setTimerActivo(false);
    setSegundosAtencion(0);
    setTab('pos');
  };

  const handleQueryChange = (val) => {
    setQuery(val);
    if (val.trim() && !timerActivo) {
      setTimerActivo(true);
    }
  };

  const handleSelectRepuesto = (rep) => {
    setSelectedSku(rep.sku);
    if (!timerActivo) setTimerActivo(true);

    if (rep.stockActual === 0 && usuarioActivo) {
      const res = StockSyncService.registrarAlertaStockAgotado(estado, rep, usuarioActivo);
      if (res.registrada) {
        setEstado(res.estado);
      }
      mostrarToast(
        `AGOTADO: alerta de faltante ${rep.sku} registrada para Almacén Central`,
        'error'
      );
    }
  };

  const handleAgregarCarrito = (rep) => {
    if (!rep || rep.stockActual === 0) return;
    if (!timerActivo) setTimerActivo(true);

    setCarrito((prev) => {
      const existe = prev.find((it) => it.sku === rep.sku);
      if (existe) {
        return prev.map((it) =>
          it.sku === rep.sku ? { ...it, cantidad: it.cantidad + 1 } : it
        );
      }
      return [
        ...prev,
        {
          sku: rep.sku,
          descripcionExacta: rep.descripcionExacta,
          precioUnitario: rep.precioAfiliado,
          cantidad: 1,
        },
      ];
    });
  };

  const handleScanSku = (skuEscaneado) => {
    const rep = estado.repuestos.find((r) => r.sku.toUpperCase() === skuEscaneado);
    if (!rep) {
      mostrarToast(`SKU no encontrado en catálogo: ${skuEscaneado}`, 'error');
      return;
    }
    handleSelectRepuesto(rep);
    if (rep.stockActual > 0) {
      handleAgregarCarrito(rep);
      mostrarToast(`Agregado por lector SKU: ${rep.sku}`, 'success');
    }
  };

  const handleChangeCantidad = (sku, nuevaCant) => {
    setCarrito((prev) =>
      prev.map((it) => (it.sku === sku ? { ...it, cantidad: nuevaCant } : it))
    );
  };

  const handleRemoveItem = (sku) => {
    setCarrito((prev) => prev.filter((it) => it.sku !== sku));
  };

  const handleConfirmarVenta = () => {
    const res = StockSyncService.procesarVentaAtomica(
      estado,
      carrito,
      usuarioActivo,
      segundosAtencion
    );
    if (!res.ok) {
      mostrarToast(res.error, 'error');
      return;
    }
    setEstado(res.estado);
    setResultadoVenta(res);
    setCarrito([]);
    setSelectedSku(null);
    setTimerActivo(false);
    setSegundosAtencion(0);
  };

  const handleRegistrarReposicion = (sku, cantidad, nroGuia) => {
    const res = StockSyncService.registrarReposicion(
      estado,
      sku,
      cantidad,
      nroGuia,
      usuarioActivo
    );
    if (!res.ok) {
      mostrarToast(res.error, 'error');
      return false;
    }
    setEstado(res.estado);
    mostrarToast(`Ingreso registrado: +${cantidad} ${sku}`, 'success');
    return true;
  };

  const handleConfirmarAnulacion = (idVenta, pinAdmin, motivo) => {
    const res = StockSyncService.autorizarAnulacionVenta(
      estado,
      idVenta,
      pinAdmin,
      motivo,
      usuarioActivo
    );
    setEstado(res.estado);
    if (res.ok) {
      mostrarToast('Anulación autorizada y stock reintegrado en auditoría.', 'success');
    }
    return res;
  };

  const handleResetDemo = () => {
    const nuevo = StockSyncService.restablecerDemo();
    setEstado(nuevo);
    setCarrito([]);
    setSelectedSku(null);
    setTimerActivo(false);
    setSegundosAtencion(0);
    setQuery('');
    mostrarToast('Datos semilla de demostración restablecidos.', 'info');
  };

  if (!usuarioActivo) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const repuestoSeleccionado = estado.repuestos.find((r) => r.sku === selectedSku) || null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header Corporativo */}
      <header className="bg-[#1B365D] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Store className="w-5 h-5 text-blue-200" />
            <div>
              <h1 className="text-sm font-extrabold leading-tight">
                Mundo SIET · Sucursal Ballivián
              </h1>
              <p className="text-[11px] text-blue-200">
                Sistema TO-BE de Inventario y Ventas
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-white/10 p-1 rounded-xl">
            {[
              { id: 'pos', label: 'Búsqueda y Venta POS' },
              { id: 'inventario', label: 'Inventario y Reposición' },
              { id: 'auditoria', label: 'Auditoría Inmutable' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  tab === item.id
                    ? 'bg-white text-[#1B365D] shadow-xs'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 text-xs">
            <span className="hidden sm:inline text-blue-100">{usuarioActivo.nombreCompleto}</span>
            <span className="px-2 py-0.5 rounded bg-blue-900/80 border border-blue-400/30 text-[10px] font-bold tracking-wider">
              {usuarioActivo.rol}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-blue-200 hover:text-white font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Toast flotante */}
      {toast && (
        <div className="fixed top-16 right-4 z-40 max-w-sm">
          <div
            className={`rounded-xl px-4 py-2.5 text-xs font-bold shadow-lg border ${
              toast.tipo === 'error'
                ? 'bg-red-100 text-red-800 border-red-300'
                : toast.tipo === 'success'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                : 'bg-blue-100 text-[#1B365D] border-blue-300'
            }`}
          >
            {toast.mensaje}
          </div>
        </div>
      )}

      {/* Contenido Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5">
        {tab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-6 space-y-4">
              <SKUSearchBar
                query={query}
                onQueryChange={handleQueryChange}
                repuestos={estado.repuestos}
                ubicaciones={estado.ubicaciones}
                selectedSku={selectedSku}
                onSelectRepuesto={handleSelectRepuesto}
              />
              <LocationBadgeCard
                repuesto={repuestoSeleccionado}
                ubicaciones={estado.ubicaciones}
                onAgregarCarrito={handleAgregarCarrito}
              />
            </div>

            <div className="lg:col-span-6">
              <POSCheckoutPanel
                carrito={carrito}
                repuestos={estado.repuestos}
                segundosAtencion={segundosAtencion}
                onScanSku={handleScanSku}
                onChangeCantidad={handleChangeCantidad}
                onRemoveItem={handleRemoveItem}
                onConfirmarVenta={handleConfirmarVenta}
              />
            </div>
          </div>
        )}

        {tab === 'inventario' && (
          <div>
            <OutOfStockAlertBanner
              repuestos={estado.repuestos}
              alertasFaltantes={estado.alertasFaltantes}
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4">
                <RestockEntryForm
                  repuestos={estado.repuestos}
                  ingresosReposicion={estado.ingresosReposicion}
                  onRegistrarReposicion={handleRegistrarReposicion}
                />
              </div>
              <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900">
                    Inventario de la sucursal con localización física
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 px-4">SKU</th>
                        <th className="py-2.5 px-4">DESCRIPCIÓN EXACTA</th>
                        <th className="py-2.5 px-4">UBICACIÓN</th>
                        <th className="py-2.5 px-4 text-right">PRECIO AFILIADO</th>
                        <th className="py-2.5 px-4 text-right">STOCK</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {estado.repuestos.map((rep) => {
                        const ub = StockSyncService.obtenerUbicacionDeRepuesto(
                          rep,
                          estado.ubicaciones
                        );
                        const agotado = rep.stockActual === 0;
                        return (
                          <tr
                            key={rep.sku}
                            className={agotado ? 'bg-red-100/70 text-red-900' : 'hover:bg-slate-50'}
                          >
                            <td className="py-2.5 px-4 font-mono font-bold text-[11px]">
                              {rep.sku}
                            </td>
                            <td className="py-2.5 px-4 font-medium">{rep.descripcionExacta}</td>
                            <td className="py-2.5 px-4 font-mono text-[11px]">{ub.textoCorto}</td>
                            <td className="py-2.5 px-4 text-right">
                              {formatearBs(rep.precioAfiliado)}
                            </td>
                            <td className="py-2.5 px-4 text-right font-extrabold">
                              {agotado ? (
                                <span className="text-red-800">AGOTADO</span>
                              ) : (
                                rep.stockActual
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'auditoria' && (
          <AuditLogTable
            ventas={estado.ventas}
            auditoria={estado.auditoria}
            onSolicitarAnulacion={(v) => setVentaParaAnular(v)}
          />
        )}
      </main>

      {/* Pie de página */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            SIS-214 Análisis de Sistemas I | Importadora Mundo SIET — Sucursal Ballivián · datos
            semilla de demostración · persistencia local (localStorage)
          </span>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1 text-slate-600 hover:text-[#1B365D] font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restablecer datos demo
          </button>
        </div>
      </footer>

      {/* Modales */}
      <TicketPreviewModal
        resultadoVenta={resultadoVenta}
        onClose={() => setResultadoVenta(null)}
      />
      <AdminAuthModal
        venta={ventaParaAnular}
        onClose={() => setVentaParaAnular(null)}
        onConfirmarAnulacion={handleConfirmarAnulacion}
      />
    </div>
  );
}
