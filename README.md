# Motor de Analítica — Café Origen (`v1.0`)

Motor de análisis comercial y operativo construido en Node.js (sin dependencias externas) para procesar el historial de ventas de **Café Origen**, responder preguntas clave de negocio y garantizar tiempos de respuesta inferiores a un segundo ante grandes volúmenes de datos para su integración con el marketplace.

---

## ¿Qué preguntas de negocio responde?

1. **Indicadores financieros generales:** ¿Cuánto dinero ingresó, cuántas unidades se vendieron, cuál fue la venta de mayor valor y cuál es el ticket promedio (manejando casos borde como días sin ventas o registros con cantidad `0`)?
2. **Desempeño geográfico y de catálogo:** ¿Cuánto se vendió en cada ciudad (normalizando mayúsculas y espacios), cuál es el **producto estrella** (más frecuente) por ciudad y cuáles son los `k` productos con mayores ingresos?
3. **Retención y fidelización de clientes:** ¿Qué clientes son **recurrentes** ($\ge 2$ compras) y quién fue el **primer cliente único** de la temporada (1 compra) para enviarle un cupón de regreso?
4. **Recomendaciones comerciales y presupuesto:** ¿Qué pareja de productos distintos suma exactamente el valor de una **tarjeta regalo** (`$87.000`) y qué combinación se acerca más sin pasarse de un **presupuesto corporativo** (`$100.000`)?
5. **Análisis de rachas temporales:** ¿Cuál fue la **mejor semana** (7 días consecutivos con mayor facturación) del mes?

---

## Requisitos e Instalación

* **Node.js** v18 o superior (no requiere `npm install` ya que utiliza únicamente módulos nativos de JavaScript/Node.js).

```bash
git clone <URL_DE_TU_REPOSITORIO>
cd Cafe_Origen_Miguel_Turing
```

---

## Cómo ejecutar el proyecto

### 1. Ejecutar el reporte ejecutivo final (`v1.0`)
* **Con los datos reales del Día 1 (12 registros):**
  ```bash
  node src/reporte.js
  ```
* **Con un volumen masivo simulado (ej. `100.000` ventas):**
  ```bash
  node src/reporte.js 100000
  ```

### 2. Ejecutar benchmarks y verificaciones de rendimiento
* **Comparar tiempos reales `v0.1` vs. `v1.0` (`10.000` y `100.000` ventas):**
  ```bash
  node src/comparar_versiones.js
  ```
* **Medir operaciones Big O (`O(1)` vs `O(n)`):**
  ```bash
  node src/medir.js
  ```
* **Benchmark de `clientesRecurrentes` (`Original` vs `Set` vs `Map`):**
  ```bash
  node src/benchmark_recurrentes.js
  ```

---

## Estructura del Proyecto

```text
Cafe_Origen_Miguel_Turing/
├── src/
│   ├── datos.js                       # Dataset base del Día 1 (12 ventas con casos borde)
│   ├── catalogo.js                    # Catálogo oficial de 8 productos y sus precios
│   ├── analitica.js                   # Motor principal con todas las funciones optimizadas (O(n))
│   ├── reporte.js                     # Punto de entrada CLI del reporte ejecutivo v1.0
│   ├── generador.js                   # Generador sintético de n ventas para pruebas de carga
│   ├── medir.js                       # Instrumentación de conteo de operaciones Big O
│   ├── medir_recurrentes.js           # Diagnóstico de crecimiento cuadrático O(n^2)
│   ├── verificar_espacio.js           # Comparación espacial cadena vs. una pasada
│   ├── benchmark_recurrentes.js       # Comparativa de tiempos Original vs. Set vs. Map
│   ├── verificar_campana.js           # Pruebas de complementos (Two-Sum) y frecuencias
│   ├── verificar_ventana_punteros.js  # Pruebas de ventana deslizante y dos punteros
│   └── comparar_versiones.js          # Benchmark integral v0.1 vs. v1.0
├── bitacora