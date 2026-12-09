# Sistema TO-BE de Gestión de Inventario y Ventas — Importadora Mundo SIET (Sucursal Ballivián)

Prototipo web interactivo desarrollado para el proyecto semestral de **SIS-214 Análisis de Sistemas I** (Universidad Tecnológica Boliviana — Carrera de Ingeniería de Sistemas, Docente: Ing. Luis Lorgio Cárdenas Miranda).

## Requerimientos Validados
- **RF-01 / RNF-03:** Actualización automática de stock en tiempo real (< 2 s P95) con bloqueo estricto de stock negativo.
- **RF-02:** Comprobante digitalizado imprimible con SKU, descripción exacta, monto, fecha y UUID (prohibidas las salidas por monto global).
- **RF-03 / RNF-01:** Módulo de Localización Física (`Estante` y `Gaveta`) y búsqueda rápida por SKU / lector de código de barras (meta < 45 s P95).
- **RF-04 / RNF-02:** Auditoría inmutable append-only (UUID + Timestamp ISO-8601 + Usuario); sin borrado físico; anulaciones únicamente con PIN de Administrador y motivo obligatorio.
- **RF-05:** Registro de alertas de stock agotado e ingreso de reposiciones del Repartidor desde Almacén Central.

## Credenciales de Demostración
| Rol | PIN | Uso en Defensa |
| :--- | :---: | :--- |
| Encargada de Sucursal Ballivián | `1234` | Búsqueda, venta POS, reposición y consulta de auditoría |
| Administrador de Operaciones | `ADMIN2026` | Autorización de anulaciones (CU-06) |

## Instalación y Ejecución Local
```bash
npm install
npm run dev
```

## Compilación para Producción (Vercel / Netlify)
```bash
npm run build
npm run preview
```
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
