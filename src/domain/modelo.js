// Clases del Modelo de Dominio (Sección 4.5.3 del Informe Técnico SIS-214)
// Trazabilidad estricta 1 a 1 con el Diagrama de Clases y Diagrama de Secuencia.

import { generarUUID, getTimestampISO } from '../lib/storage';

export class UbicacionFisica {
  constructor({ idUbicacion, codigoEstante, numeroGaveta, sectorAlmacen }) {
    this.idUbicacion = idUbicacion;
    this.codigoEstante = codigoEstante;
    this.numeroGaveta = numeroGaveta;
    this.sectorAlmacen = sectorAlmacen;
  }

  obtenerCodigoCompleto() {
    return `ESTANTE ${this.codigoEstante} | GAVETA ${this.numeroGaveta}`;
  }

  actualizarUbicacion(nuevoEstante, nuevaGaveta) {
    if (!nuevoEstante || !nuevaGaveta) return false;
    this.codigoEstante = nuevoEstante;
    this.numeroGaveta = nuevaGaveta;
    return true;
  }
}

export class Repuesto {
  constructor({ sku, descripcionExacta, categoria, precioAfiliado, stockActual, ubicacionId }) {
    this.sku = sku;
    this.descripcionExacta = descripcionExacta;
    this.categoria = categoria;
    this.precioAfiliado = Number(precioAfiliado);
    this.stockActual = Number(stockActual);
    this.ubicacionId = ubicacionId;
  }

  consultarDisponibilidad() {
    return this.stockActual;
  }

  descontarStock(cant) {
    const cantidad = Number(cant);
    if (!Number.isInteger(cantidad) || cantidad <= 0) return false;
    if (cantidad > this.stockActual) return false;
    this.stockActual -= cantidad;
    return true;
  }

  incrementarStock(cant) {
    const cantidad = Number(cant);
    if (!Number.isInteger(cantidad) || cantidad <= 0) return false;
    this.stockActual += cantidad;
    return true;
  }
}

export class Usuario {
  constructor({ idUsuario, nombreCompleto, rol, pinDemo }) {
    this.idUsuario = idUsuario;
    this.nombreCompleto = nombreCompleto;
    this.rol = rol;
    this.pinDemo = pinDemo;
  }

  autenticar(pinIngresado) {
    return String(pinIngresado || '').trim() === String(this.pinDemo);
  }

  autorizarAnulacion(pinIngresado) {
    return this.rol === 'ADMIN' && this.autenticar(pinIngresado);
  }
}

export class DetalleVenta {
  constructor({ idDetalle, sku, descripcionExacta, cantidad, precioUnitario }) {
    this.idDetalle = idDetalle;
    this.sku = sku;
    this.descripcionExacta = descripcionExacta;
    this.cantidad = Number(cantidad);
    this.precioUnitario = Number(precioUnitario);
    this.subtotal = this.calcularSubtotal();
  }

  calcularSubtotal() {
    this.subtotal = Number((this.cantidad * this.precioUnitario).toFixed(2));
    return this.subtotal;
  }

  validarStockDisponible(stockActual) {
    return Number.isInteger(this.cantidad) && this.cantidad > 0 && this.cantidad <= Number(stockActual);
  }
}

export class Venta {
  constructor({ idVenta, nroTicket, fechaHora, items, estado = 'ACTIVA', esAfiliado = true, usuarioResponsable, duracionSeg = 0 }) {
    this.idVenta = idVenta || generarUUID();
    this.nroTicket = nroTicket;
    this.fechaHora = fechaHora || getTimestampISO();
    this.items = items;
    this.montoTotal = this.calcularTotal();
    this.estado = estado;
    this.esAfiliado = esAfiliado;
    this.usuarioResponsable = usuarioResponsable;
    this.duracionSeg = duracionSeg;
    this.motivoAnulacion = null;
    this.autorizadoPor = null;
  }

  calcularTotal() {
    const total = this.items.reduce((acc, item) => acc + Number(item.subtotal || 0), 0);
    this.montoTotal = Number(total.toFixed(2));
    return this.montoTotal;
  }

  confirmarTransaccion() {
    if (!this.items || this.items.length === 0) return false;
    this.calcularTotal();
    this.estado = 'ACTIVA';
    return true;
  }

  solicitarAnulacion(nombreAdmin, motivo) {
    if (this.estado === 'ANULADA' || !motivo || !motivo.trim()) return false;
    this.estado = 'ANULADA';
    this.autorizadoPor = nombreAdmin;
    this.motivoAnulacion = motivo.trim();
    return true;
  }
}

export class Comprobante {
  constructor({ nroTicket, idVenta, fechaEmision, items, montoImpreso, usuarioResponsable, duracionSeg }) {
    this.nroTicket = nroTicket;
    this.idVenta = idVenta;
    this.fechaEmision = fechaEmision;
    this.items = items;
    this.montoImpreso = montoImpreso;
    this.usuarioResponsable = usuarioResponsable;
    this.duracionSeg = duracionSeg;
  }

  generarPDFTicket() {
    return {
      nroTicket: this.nroTicket,
      idVenta: this.idVenta,
      fechaEmision: this.fechaEmision,
      items: this.items,
      montoImpreso: this.montoImpreso,
      usuarioResponsable: this.usuarioResponsable,
      duracionSeg: this.duracionSeg,
    };
  }

  imprimirComprobante() {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
      return true;
    }
    return false;
  }
}

export class RegistroAuditoria {
  static registrarEventoInmutable(evento, usuarioResponsable, detalle) {
    return Object.freeze({
      idAuditoria: generarUUID(),
      evento,
      timestampISO: getTimestampISO(),
      usuarioResponsable,
      detalle,
      inmutable: true,
    });
  }
}
