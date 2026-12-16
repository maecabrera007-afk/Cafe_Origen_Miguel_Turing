# Informe Técnico de Rendimiento — Motor de Analítica Café Origen (`v0.2`)

**Propósito:** Documentar la complejidad temporal y espacial, las métricas empíricas y las proyecciones de escalabilidad del motor de analítica de **Café Origen** para su integración con la plataforma del marketplace.

---

## 1. Clasificación de Complejidad y Mediciones (`n = 10.000` ventas)

Las mediciones de operaciones (visitas a elementos + comparaciones) y tiempos de ejecución se obtuvieron utilizando el generador sintético (`src/generador.js`) y los scripts de instrumentación (`src/medir.js` y `src/medir_recurrentes.js`) en entorno Node.js. *(Nota: Los tiempos en milisegundos de `clientesRecurrentes` para `10.000` ventas se interpolan a partir de las mediciones reales en `8.000` y `16.000` ventas; el resto de funciones se midieron directamente a `n = 10.000`).*

| Función | Qué hace | Complejidad Temporal | Complejidad Espacial | Justificación basada en el código | Medición con `10.000` ventas |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `primeraVenta(ventas)` | Retorna el primer registro del arreglo. | **$O(1)$** | **$O(1)$** | Acceso directo por índice (`ventas[0]`) sin ciclos ni estructuras auxiliares. | `1` operación (`< 0,01 ms`) |
| `valorVenta(venta)` | Calcula el monto bruto (`cantidad * precio`) de una venta. | **$O(1)$** | **$O(1)$** | Operación aritmética simple sobre un único objeto sin iteraciones. | `1` operación (`< 0,01 ms`) |
| `totalVendido(ventas)` | Suma los ingresos de todas las ventas válidas (`cantidad > 0`). | **$O(n)$** | **$O(1)$** | Recorre el arreglo una sola vez con `for...of` manteniendo un único acumulador numérico `total`. | `20.000` operaciones (`~0,4 ms`) |
| `totalUnidades(ventas)` | Suma la cantidad de unidades vendidas en registros válidos. | **$O(n)$** | **$O(1)$** | Un único ciclo secuencial `for...of` con una variable acumuladora escalar. | `~20.000` operaciones (`~0,4 ms`) |
| `ventaMayorValor(ventas)` | Encuentra el objeto de venta válida con mayor monto total. | **$O(n)$** | **$O(1)$** | Recorrido único `for...of` que guarda únicamente una referencia al objeto máximo (`mayor`). | `~30.000` operaciones (`~0,5 ms`) |
| `promedioPorVenta(ventas)` | Calcula el ticket promedio de las ventas válidas. | **$O(n)$** | **$O(1)$** | Una sola pasada `for...of` usando dos variables primitivas (`totalDinero` y `ventasValidas`). | `~20.000` operaciones (`~0,4 ms`) |
| `ventasDeCiudad(ventas, ciudad)` | Filtra y retorna las ventas válidas de una ciudad específica. | **$O(n)$** | **$O(n)$** | Recorre `ventas` una vez; en el peor caso (todas coinciden) construye un arreglo nuevo de tamaño $n$. | `~20.000` operaciones (`~0,8 ms`) |
| `ventasDelDia(ventas, fecha)` | Filtra y retorna las ventas ocurridas en una fecha ISO dada. | **$O(n)$** | **$O(n)$** | Una pasada con `.filter()`; en el peor caso retorna un nuevo arreglo con los $n$ registros. | `~20.000` operaciones (`~0,7 ms`) |
| `ventasValidas(ventas)` | Filtra las transacciones con `cantidad > 0` y datos completos. | **$O(n)$** | **$O(n)$** | Ejecuta `.filter()` en una pasada lineal y crea un nuevo arreglo de hasta $n$ elementos. | `~20.000` operaciones (`~0,7 ms`) |
| `resumenVentas(ventas)` | Filtra ventas válidas y transforma cada registro a `{ id, producto, ciudad, total }`. | **$O(n)$** | **$O(n)$** | Encadena `.filter()` y `.map()` de forma secuencial ($2n$), creando dos arreglos de hasta tamaño $n$. | `~30.000` operaciones (`~1,5 ms`) |
| `totalPorCiudad(ventas)` | Agrupa y suma el monto total vendido por cada ciudad normalizada. | **$O(n)$** | **$O(1)$** *(o $O(C)$)* | Recorre secuencialmente con `.filter()` y `.reduce()`; el diccionario `{}` solo almacena $C$ ciudades fijas del catálogo (4 claves). | `~30.000` operaciones (`~1,4 ms`) |
| `unidadesPorProducto(ventas)` | Agrupa y suma las unidades vendidas por cada producto del catálogo. | **$O(n)$** | **$O(1)$** *(o $O(P)$)* | Recorre con `.reduce()` acumulando en un diccionario acotado al número de productos únicos $P$. | `~20.000` operaciones (`~1,1 ms`) |
| `topProductosPorValor(ventas, k)` | Obtiene los `k` productos con mayor ingreso acumulado. | **$O(n)$** *(+ $O(P \log P)$)* | **$O(1)$** *(o $O(P)$)* | Agrupa en $O(n)$ sobre un diccionario de $P$ productos y ordena solo las $P$ entradas del catálogo (constante respecto a $n$). | `~20.000` operaciones (`~1,3 ms`) |
| `totalCiudadCadena(ventas, ciudad)` | Calcula el total de una ciudad encadenando `map.filter.map.reduce`. | **$O(n)$** ($4n$) | **$O(n)$** | Realiza 4 recorridos secuenciales y reserva 3 arreglos intermedios en memoria antes de reducir. | `~40.000` operaciones (`~2,6 ms`) |
| `totalCiudadUnaPasada(ventas, ciudad)` | Calcula el total de una ciudad en un único ciclo `for...of`. | **$O(n)$** ($1n$) | **$O(1)$** | Un único recorrido sin arreglos auxiliares; solo usa dos variables primitivas. | `~20.000` operaciones (`~0,5 ms`) |
| `clientesRecurrentes(ventas)` | Identifica los códigos de clientes con más de una compra. | **$O(n^2)$** *(peor caso $O(n^3)$)* | **$O(k)$** | Dos ciclos `for` anidados comparan cada venta contra las siguientes, sumado a `.includes()` lineal dentro del ciclo interno. | `~50.000.000` comparaciones (`~168 ms` interpolado) |

---

## 2. Proyección a `1.000.000` de Ventas

Al escalar el volumen de entrada desde `n = 10.000` hasta `n = 1.000.000` (un factor de crecimiento de **$100\times$**), el comportamiento de las funciones diverge según su clase asintótica:

* **Funciones $O(1)$ (`primeraVenta`, `valorVenta`):**
  * **Factor de crecimiento:** $1\times$.
  * **Proyección a 1M:** **`1` operación (`< 0,01 ms`)**. El volumen histórico no afecta su latencia.
* **Funciones $O(n)$ de pasada única y memoria constante (`totalVendido`, `totalUnidades`, `ventaMayorValor`, `promedioPorVenta`, `totalCiudadUnaPasada`):**
  * **Factor de crecimiento:** $100\times$ lineal.
  * **Proyección a 1M:** Entre **`2.000.000` y `3.000.000` de operaciones (`~40 ms` a `50 ms`)**, con un consumo de RAM adicional prácticamente nulo ($O(1)$).
* **Funciones $O(n)$ con creación de arreglos (`ventasDeCiudad`, `ventasValidas`, `resumenVentas`, `totalCiudadCadena`):**
  * **Factor de crecimiento:** $100\times$ lineal en tiempo y memoria.
  * **Proyección a 1M:** Entre **`70 ms` y `260 ms`** en tiempo de CPU, pero duplicando o triplicando en memoria arreglos de un millón de objetos (riesgo de presión sobre el Garbage Collector en servidores con poca RAM).
* **Función $O(n^2)$ (`clientesRecurrentes`):**
  * **Factor de crecimiento:** $(100)^2 = \mathbf{10.000\times}$ cuadrático (partiendo de la medición base de `430,50 ms` en `n = 16.000`, el factor hasta `1.000.000` es $(1.000.000 / 16.000)^2 = 3.906,25\times$).
  * **Proyección a 1M:** **`~1.681.800 ms` ($\approx 28,03\text{ minutos}$)** ejecutando alrededor de **500.000 millones de comparaciones**, bloqueando el hilo principal de Node.js (*Event Loop*).

---

## 3. Matriz de Riesgos al Escalar el Volumen de Datos

Las funciones del motor se ordenan de **mayor a menor riesgo operacional** en producción:

1. **Riesgo Crítico — `clientesRecurrentes(ventas)` ($O(n^2)$ / $O(n^3)$ en tiempo):**
   * **Criterio:** Es la única función con crecimiento cuadrático/cúbico. Mientras todas las demás funciones procesan un millón de registros en menos de un tercio de segundo, este reporte tarda casi media hora y congela por completo el servidor del marketplace (denegación de servicio por bloqueo del *Event Loop*).
2. **Riesgo Medio — `totalCiudadCadena(ventas, ciudad)` y `resumenVentas(ventas)` ($O(n)$ tiempo / $O(n)$ espacio):**
   * **Criterio:** Aunque escalan linealmente en tiempo, asignan múltiples arreglos intermedios en memoria (`map` $\rightarrow$ `filter` $\rightarrow$ `map`). Bajo concurrencia alta en un contenedor con memoria limitada, pueden provocar picos de consumo de RAM y pausas frecuentes del recolector de basura. *(Nota: `totalCiudadCadena` queda deprecada en favor de `totalCiudadUnaPasada`).*
3. **Riesgo Bajo — `ventasDeCiudad`, `ventasDelDia`, `ventasValidas` ($O(n)$ tiempo / $O(n)$ espacio):**
   * **Criterio:** Ejecutan un solo recorrido y crean únicamente el arreglo de salida necesario. Solo representan riesgo si el rango de consulta devuelve cientos de miles de registros sin paginación.
4. **Riesgo Mínimo — `totalVendido`, `totalUnidades`, `ventaMayorValor`, `promedioPorVenta`, `totalCiudadUnaPasada`, `totalPorCiudad`, `unidadesPorProducto`, `topProductosPorValor`, `primeraVenta` ($O(n)$ o $O(1)$ tiempo / $O(1)$ espacio):**
   * **Criterio:** Realizan recorridos lineales únicos (o acceso constante) sin reservar arreglos proporcionales a $n$, garantizando estabilidad tanto en CPU como en memoria.

---

## 4. Plan de Optimización (Enfoque Conceptual para `v0.3`)

Para mitigar el **Riesgo Crítico** identificado en `clientesRecurrentes(ventas)`, se plantea rediseñar el algoritmo antes de conectar el reporte al marketplace:

* **¿Qué trabajo se repite innecesariamente en la versión actual?**
  1. **Re-escaneo completo del historial:** Por cada factura `i`, el ciclo interno `j` vuelve a recorrer todas las facturas restantes buscando si el mismo código de cliente aparece más adelante, incluso si ese cliente ya fue evaluado decenas de veces antes.
  2. **Búsqueda lineal de duplicados:** Cada vez que encuentra una coincidencia, `!recurrentes.includes(ventas[i].cliente)` recorre desde el principio el arreglo de resultados para verificar si el cliente ya había sido agregado.
* **¿Qué información se puede guardar en memoria para no buscarla de nuevo?**
  * Se puede mantener una **estructura de acceso directo tipo diccionario / tabla hash** (un objeto `{}` o `Map`) que almacene como clave el código del cliente (`cliente`) y como valor la **cantidad de compras válidas vistas hasta el momento** (o su estado: *no visto* / *1 compra* / *recurrente*).
  * Al recorrer el arreglo de ventas **una sola vez** ($O(n)$), consultar o actualizar el contador de un cliente toma tiempo constante $O(1)$. En el instante exacto en que un cliente alcanza su segunda compra válida, se registra una única vez en la lista de salida, eliminando tanto el ciclo anidado como el uso de `.includes()` y reduciendo el tiempo de proyección para `1.000.000` de ventas de **~28 minutos a menos de `60 ms`**.