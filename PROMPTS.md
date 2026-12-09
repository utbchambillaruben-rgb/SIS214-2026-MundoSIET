# Ficha Técnica de Prompts Estructurados (Vibe Coding) — SIS-214

- **Asignatura:** Análisis de Sistemas I (SIS-214) — Universidad Tecnológica Boliviana (UTB)
- **Docente:** Ing. Luis Lorgio Cárdenas Miranda
- **Empresa Aliada:** Importadora "Mundo SIET" — Sucursal Ballivián (La Paz, Bolivia)
- **Integrantes:** Ruben Bryan Chambilla Condori · Amaru Condori Charca · Brian Hernan Ramos Veizan

---

## Meta-Prompt Oficial Aplicado al LLM (Sección 4.7.1)

```text
Actúa como un Desarrollador Frontend Senior en React, Vite y Tailwind CSS.
Construye un módulo web interactivo para el sistema TO-BE de la empresa Importadora "Mundo SIET" (Sucursal Ballivián — La Paz, Bolivia), cumpliendo estrictamente:

1. ARQUITECTURA DE DATOS:
   Basa los formularios, tablas e interfaces en las entidades del Diagrama de Clases (Sección 4.5.3) usando estado reactivo y persistencia local (localStorage + datos semilla JSON de repuestos de celulares):
   - UbicacionFisica (idUbicacion, codigoEstante, numeroGaveta, sectorAlmacen)
   - Repuesto (sku, descripcionExacta, categoria, precioAfiliado, stockActual, ubicacionId)
   - Venta y DetalleVenta (idVenta UUID, fechaHora Timestamp ISO-8601, items[], montoTotal, estado ACTIVA/ANULADA, usuarioResponsable)
   - Comprobante (nroTicket correlativo, fechaEmision, codigoProducto, descripcionDetalle, montoImpreso)
   - RegistroAuditoria (idAuditoria UUID, evento, timestampISO, usuarioResponsable, inmutable: true)

2. VALIDACIONES DE NEGOCIO (Requerimientos RF y RNF):
   - Implementa RF-01 y RNF-03: Al confirmar una venta, deducir inmediatamente el stockActual (< 2 s) y bloquear toda venta cuya cantidad supere el stock disponible o cuando stockActual sea 0 (prohibido stock negativo).
   - Implementa RF-02: Generar automáticamente un modal de Comprobante Digitalizado imprimible (window.print) con Código de Producto (SKU), Descripción Exacta (Ej. Pantalla AMOLED A52), Monto y Fecha. Prohibir salidas por monto global sin SKU.
   - Implementa RF-03 y RNF-01: Incluir búsqueda rápida por SKU/nombre/lector de barras que destaque claramente el Estante y Gaveta exacta de cada repuesto para completar la atención en menos de 45 segundos.
   - Implementa RF-04 y RNF-02: En la vista de Auditoría mostrar el 100% de las ventas con Timestamp y Usuario sin botón de borrado. Para anular una venta, abrir modal solicitando PIN de Administrador (Ej. 'ADMIN2026') y motivo obligatorio, cambiando el estado a ANULADA y restaurando el stock.
   - Implementa RF-05: Incluir pestaña de Reposición para registrar entradas de stock y resaltar alertas rojas (bg-red-100 text-red-800) en repuestos con stock = 0.

3. ESTILO Y USABILIDAD:
   Diseño sobrio para entorno comercial mayorista (paleta azul marino #1B365D, gris pizarra y blanco), feedback visual claro, navegación en 3 módulos ('Búsqueda y Venta POS', 'Inventario y Reposición', 'Auditoría Inmutable') y persistencia local reactiva en localStorage.
```

---

## Criterios de Trazabilidad Aplicados (UML 2.x → Código Fuente)

| Capa Patrón B-C-E | Archivo en Repositorio | Trazabilidad con Informe Técnico |
| :--- | :--- | :--- |
| **Boundary (UI)** | `src/components/LoginScreen.jsx` | CU-04 Autenticar Usuario |
| **Boundary (UI)** | `src/components/SKUSearchBar.jsx`, `LocationBadgeCard.jsx` | CU-01 · RF-03 · RNF-01 |
| **Boundary (UI)** | `src/components/BarcodeQuickInput.jsx`, `POSCheckoutPanel.jsx` | CU-02 · RF-01 · RNF-01 |
| **Boundary (UI)** | `src/components/TicketPreviewModal.jsx` | CU-03 · RF-02 |
| **Boundary (UI)** | `src/components/OutOfStockAlertBanner.jsx`, `RestockEntryForm.jsx` | CU-05 · CU-07 · RF-05 |
| **Boundary (UI)** | `src/components/AuditLogTable.jsx`, `AdminAuthModal.jsx` | CU-06 · RF-04 · RNF-02 |
| **Controller** | `src/services/StockSyncService.js` | Orquestación transaccional B-C-E (Secuencia 4.5.2) |
| **Entity / Dominio** | `src/domain/modelo.js` | Clases y métodos públicos del Diagrama de Clases (4.5.3) |
