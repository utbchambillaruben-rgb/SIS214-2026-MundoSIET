// Capa Controller (Patrón Boundary-Controller-Entity — Sección 4.5.2)
// Centraliza las operaciones transaccionales garantizando RF-01 a RF-05 y RNF-01 a RNF-03.

import {
  UbicacionFisica,
  Repuesto,
  Usuario,
  DetalleVenta,
  Venta,
  Comprobante,
  RegistroAuditoria,
} from '../domain/modelo';
import { USUARIOS_SEED, UBICACIONES_SEED, REPUESTOS_SEED } from '../data/seed';
import { cargarEstadoLocal, guardarEstadoLocal, limpiarEstadoLocal, getTimestampISO } from '../lib/storage';

export function crearEstadoInicial() {
  return {
    repuestos: REPUESTOS_SEED.map((r) => ({ ...r })),
    ubicaciones: UBICACIONES_SEED.map((u) => ({ ...u })),
    ventas: [],
    auditoria: [],
    alertasFaltantes: [],
    ingresosReposicion: [],
    correlativoTicket: 1,
  };
}

export const StockSyncService = {
  cargarEstado() {
    const guardado = cargarEstadoLocal();
    if (guardado && Array.isArray(guardado.repuestos) && Array.isArray(guardado.ubicaciones)) {
      return guardado;
    }
    const inicial = crearEstadoInicial();
    guardarEstadoLocal(inicial);
    return inicial;
  },

  guardarEstado(estado) {
    guardarEstadoLocal(estado);
    return estado;
  },

  restablecerDemo() {
    limpiarEstadoLocal();
    const inicial = crearEstadoInicial();
    guardarEstadoLocal(inicial);
    return inicial;
  },

  autenticarUsuario(idUsuario, pinIngresado, estadoActual) {
    const rawUser = USUARIOS_SEED.find((u) => u.idUsuario === Number(idUsuario));
    if (!rawUser) return { ok: false, error: 'Usuario no encontrado.' };

    const usuario = new Usuario(rawUser);
    if (!usuario.autenticar(pinIngresado)) {
      return { ok: false, error: 'PIN / contraseña incorrectos.' };
    }

    const evento = RegistroAuditoria.registrarEventoInmutable(
      'INICIO_SESION',
      usuario.nombreCompleto,
      `Ingreso al sistema con rol ${usuario.rol}`
    );

    const nuevoEstado = {
      ...estadoActual,
      auditoria: [evento, ...estadoActual.auditoria],
    };
    this.guardarEstado(nuevoEstado);

    return { ok: true, usuario: rawUser, estado: nuevoEstado };
  },

  obtenerUbicacionDeRepuesto(repuesto, ubicaciones) {
    const rawUb = ubicaciones.find((u) => u.idUbicacion === repuesto.ubicacionId);
    if (!rawUb) {
      return { codigoEstante: 'S/A', numeroGaveta: 'S/A', textoCompleto: 'SIN UBICACIÓN', textoCorto: 'S/A' };
    }
    const ub = new UbicacionFisica(rawUb);
    return {
      ...rawUb,
      textoCompleto: ub.obtenerCodigoCompleto(),
      textoCorto: `${ub.codigoEstante} · ${ub.numeroGaveta}`,
    };
  },

  registrarAlertaStockAgotado(estadoActual, repuesto, usuarioActivo) {
    const yaPendiente = estadoActual.alertasFaltantes.some(
      (a) => a.sku === repuesto.sku && a.estado === 'PENDIENTE'
    );
    if (yaPendiente) {
      return { registrada: false, estado: estadoActual };
    }

    const nuevaAlerta = {
      sku: repuesto.sku,
      descripcionExacta: repuesto.descripcionExacta,
      fechaHora: getTimestampISO(),
      estado: 'PENDIENTE',
      reportadoPor: usuarioActivo.nombreCompleto,
    };

    const evento = RegistroAuditoria.registrarEventoInmutable(
      'ALERTA_STOCK_AGOTADO',
      usuarioActivo.nombreCompleto,
      `Faltante ${repuesto.sku} notificado a Almacén Central`
    );

    const nuevoEstado = {
      ...estadoActual,
      alertasFaltantes: [nuevaAlerta, ...estadoActual.alertasFaltantes],
      auditoria: [evento, ...estadoActual.auditoria],
    };
    this.guardarEstado(nuevoEstado);

    return { registrada: true, estado: nuevoEstado };
  },

  procesarVentaAtomica(estadoActual, itemsCarrito, usuarioActivo, duracionSeg) {
    const t0 = performance.now();

    if (!itemsCarrito || itemsCarrito.length === 0) {
      return { ok: false, error: 'Agregue al menos un repuesto por SKU (prohibido monto global).' };
    }

    // 1. Validar stock disponible con DetalleVenta.validarStockDisponible() (RF-01)
    const detalles = [];
    for (let i = 0; i < itemsCarrito.length; i++) {
      const item = itemsCarrito[i];
      const repRaw = estadoActual.repuestos.find((r) => r.sku === item.sku);
      if (!repRaw) {
        return { ok: false, error: `SKU no encontrado: ${item.sku}` };
      }
      const repModelo = new Repuesto(repRaw);
      const det = new DetalleVenta({
        idDetalle: i + 1,
        sku: repModelo.sku,
        descripcionExacta: repModelo.descripcionExacta,
        cantidad: item.cantidad,
        precioUnitario: repModelo.precioAfiliado,
      });

      if (!det.validarStockDisponible(repModelo.consultarDisponibilidad())) {
        return {
          ok: false,
          error: `Stock insuficiente para ${repModelo.sku} (disponible: ${repModelo.stockActual}).`,
        };
      }
      detalles.push(det);
    }

    // 2. Descontar stock con Repuesto.descontarStock()
    const repuestosActualizados = estadoActual.repuestos.map((r) => {
      const det = detalles.find((d) => d.sku === r.sku);
      if (!det) return r;
      const repModelo = new Repuesto(r);
      repModelo.descontarStock(det.cantidad);
      return { ...r, stockActual: repModelo.stockActual };
    });

    // 3. Crear Venta y confirmar transacción (RF-01 / RF-02)
    const nroTicket = `T-${String(estadoActual.correlativoTicket).padStart(6, '0')}`;
    const venta = new Venta({
      nroTicket,
      items: detalles.map((d) => ({
        idDetalle: d.idDetalle,
        sku: d.sku,
        descripcionExacta: d.descripcionExacta,
        cantidad: d.cantidad,
        precioUnitario: d.precioUnitario,
        subtotal: d.subtotal,
      })),
      usuarioResponsable: usuarioActivo.nombreCompleto,
      duracionSeg: Math.max(1, Number(duracionSeg || 1)),
    });
    venta.confirmarTransaccion();

    // 4. Emitir Comprobante digitalizado (RF-02)
    const comprobante = new Comprobante({
      nroTicket: venta.nroTicket,
      idVenta: venta.idVenta,
      fechaEmision: venta.fechaHora,
      items: venta.items,
      montoImpreso: venta.montoTotal,
      usuarioResponsable: venta.usuarioResponsable,
      duracionSeg: venta.duracionSeg,
    }).generarPDFTicket();

    // 5. Registrar Auditoría Inmutable (RNF-02)
    const resumenItems = venta.items.map((it) => `${it.cantidad}x ${it.sku}`).join(', ');
    const evento = RegistroAuditoria.registrarEventoInmutable(
      'VENTA_CONFIRMADA',
      usuarioActivo.nombreCompleto,
      `${venta.nroTicket} · ${resumenItems} · Bs ${venta.montoTotal.toFixed(2)}`
    );

    const nuevoEstado = {
      ...estadoActual,
      repuestos: repuestosActualizados,
      ventas: [{ ...venta }, ...estadoActual.ventas],
      auditoria: [evento, ...estadoActual.auditoria],
      correlativoTicket: estadoActual.correlativoTicket + 1,
    };
    this.guardarEstado(nuevoEstado);

    const latenciaMs = Math.max(1, Math.round(performance.now() - t0));

    return {
      ok: true,
      venta: { ...venta },
      comprobante,
      latenciaMs,
      estado: nuevoEstado,
    };
  },

  registrarReposicion(estadoActual, sku, cantidad, nroGuia, usuarioActivo) {
    const cant = Number(cantidad);
    if (!Number.isInteger(cant) || cant <= 0) {
      return { ok: false, error: 'La cantidad recibida debe ser un entero mayor a 0.' };
    }
    const repRaw = estadoActual.repuestos.find((r) => r.sku === sku);
    if (!repRaw) return { ok: false, error: 'Repuesto no encontrado.' };

    const repModelo = new Repuesto(repRaw);
    repModelo.incrementarStock(cant);

    const repuestosActualizados = estadoActual.repuestos.map((r) =>
      r.sku === sku ? { ...r, stockActual: repModelo.stockActual } : r
    );

    const alertasActualizadas = estadoActual.alertasFaltantes.map((a) =>
      a.sku === sku && a.estado === 'PENDIENTE' ? { ...a, estado: 'ATENDIDA' } : a
    );

    const guiaLimpia = (nroGuia || '').trim() || 'SIN-GUIA';
    const registroIngreso = {
      idIngreso: Date.now(),
      sku,
      cantidad: cant,
      nroGuia: guiaLimpia,
      fechaHora: getTimestampISO(),
      usuarioResponsable: usuarioActivo.nombreCompleto,
    };

    const evento = RegistroAuditoria.registrarEventoInmutable(
      'REPOSICION_REGISTRADA',
      usuarioActivo.nombreCompleto,
      `+${cant} ${sku} · Guía ${guiaLimpia}`
    );

    const nuevoEstado = {
      ...estadoActual,
      repuestos: repuestosActualizados,
      alertasFaltantes: alertasActualizadas,
      ingresosReposicion: [registroIngreso, ...estadoActual.ingresosReposicion],
      auditoria: [evento, ...estadoActual.auditoria],
    };
    this.guardarEstado(nuevoEstado);

    return { ok: true, estado: nuevoEstado };
  },

  autorizarAnulacionVenta(estadoActual, idVenta, pinAdmin, motivo, usuarioActivo) {
    const motivoLimpio = (motivo || '').trim();
    if (!motivoLimpio) {
      return { ok: false, error: 'Debe especificar un motivo obligatorio de anulación.', estado: estadoActual };
    }

    const ventaTarget = estadoActual.ventas.find((v) => v.idVenta === idVenta);
    if (!ventaTarget) {
      return { ok: false, error: 'Venta no encontrada.', estado: estadoActual };
    }
    if (ventaTarget.estado === 'ANULADA') {
      return { ok: false, error: 'Esta venta ya fue anulada previamente.', estado: estadoActual };
    }

    const adminRaw = USUARIOS_SEED.find((u) => u.rol === 'ADMIN');
    const admin = new Usuario(adminRaw);

    if (!admin.autorizarAnulacion(pinAdmin)) {
      const eventoRechazo = RegistroAuditoria.registrarEventoInmutable(
        'ANULACION_RECHAZADA',
        usuarioActivo.nombreCompleto,
        `Intento sin credencial válida sobre ${ventaTarget.nroTicket}`
      );
      const estadoConIntento = {
        ...estadoActual,
        auditoria: [eventoRechazo, ...estadoActual.auditoria],
      };
      this.guardarEstado(estadoConIntento);
      return {
        ok: false,
        error: 'Credencial de Administrador inválida. El intento quedó registrado en auditoría.',
        estado: estadoConIntento,
      };
    }

    // Reintegrar stock de cada ítem de la venta anulada
    const repuestosActualizados = estadoActual.repuestos.map((r) => {
      const itemVenta = ventaTarget.items.find((it) => it.sku === r.sku);
      if (!itemVenta) return r;
      const repModelo = new Repuesto(r);
      repModelo.incrementarStock(itemVenta.cantidad);
      return { ...r, stockActual: repModelo.stockActual };
    });

    // Cambiar estado a ANULADA (conservando el registro original intacto — RNF-02)
    const ventasActualizadas = estadoActual.ventas.map((v) => {
      if (v.idVenta !== idVenta) return v;
      return {
        ...v,
        estado: 'ANULADA',
        autorizadoPor: admin.nombreCompleto,
        motivoAnulacion: motivoLimpio,
      };
    });

    const eventoAuth = RegistroAuditoria.registrarEventoInmutable(
      'ANULACION_AUTORIZADA',
      admin.nombreCompleto,
      `${ventaTarget.nroTicket} anulado · Motivo: ${motivoLimpio} · Stock reintegrado`
    );

    const nuevoEstado = {
      ...estadoActual,
      repuestos: repuestosActualizados,
      ventas: ventasActualizadas,
      auditoria: [eventoAuth, ...estadoActual.auditoria],
    };
    this.guardarEstado(nuevoEstado);

    return { ok: true, estado: nuevoEstado };
  },
};
