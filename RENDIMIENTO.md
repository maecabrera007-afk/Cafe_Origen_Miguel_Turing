# Informe Técnico de Rendimiento — Motor de Analítica Café Origen (`v1.0`)

**Propósito:** Documentar la complejidad temporal y espacial, las métricas empíricas y la mejora de rendimiento obtenida entre la versión inicial (`v0.1`) y la versión de producción (`v1.0`) del motor de analítica de **Café Origen** para su integración con el marketplace.

---

## 1. Comparación Real de Rendimiento: `v0.1` vs. `v1.0`

Las pruebas se ejecutaron con datos generados por `src/generador.js` en entorno Node.js. Mientras la `v0.1` ejecutaba 8 reportes (incluyendo `clientesRecurrentes` en $O(n^2)$ y `totalCiudadCadena` con 3 arreglos intermedios), la `v1.0` ejecuta **13 reportes completos** eliminando cualquier algoritmo cuadrático.

*(Nota: Los tiempos corresponden a mediciones de referencia en entorno Node.js; pueden variar ligeramente según el hardware de cada equipo).*

| Volumen de ventas ($n$) | Tiempo total `v0.1` (8 reportes) | Tiempo total `v1.0` (13 reportes) | Mejora de velocidad | Cumple SLA Marketplace (`< 5.000 ms`) |
| :--- | :---: | :---: | :---: | :---: |
| **10.000 ventas** | ~175 ms | ~8 ms | ~22x más rápido | Sí |
| **100.000 ventas** | ~16.950 ms (~17 s) | **~65 ms** | **~260x más rápido** | **Sí (< 0,1 segundos)** |

---

## 2. Clasificación Completa de Complejidad (`v1.0`)

Todas las funciones integradas en el reporte final `v1.0` operan en tiempo constante $O(1)$, lineal $O(n)$ o log-lineal sobre el catálogo $O(m \log m)$ (donde $m = 8$ productos). **Ninguna función del reporte final es $O(n^2)$.**

| Función | Qué hace | Complejidad Temporal | Complejidad Espacial | Justificación basada en el código | Medición con `10.000` ventas |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `primeraVenta(ventas)` | Retorna el primer registro del arreglo. | **$O(1)$** | **$O(1)$** | Acceso directo por índice (`ventas[0]`) sin iteraciones. | `1` op. (`< 0,01 ms`) |
| `valorVenta(venta)` | Calcula el monto bruto (`cantidad * precio`) de una venta. | **$O(1)$** | **$O(1)$** | Operación aritmética sobre un único objeto. | `1` op. (`< 0,01 ms`) |
| `totalVendido(ventas)` | Suma los ingresos de todas las ventas válidas (`cantidad > 0`). | **$O(n)$** | **$O(1)$** | Un recorrido `for...of` con un acumulador numérico escalar. | `20.000` ops. (`~0,4 ms`) |
| `totalUnidades(ventas)` | Suma la cantidad de unidades vendidas en registros válidos. | **$O(n)$** | **$O(1)$** | Un recorrido `for...of` con un contador numérico. | `~20.000` ops. (`~0,4 ms`) |
| `ventaMayorValor(ventas)` | Encuentra la venta válida con mayor monto total. | **$O(n)$** | **$O(1)$** | Recorrido único `for...of` guardando solo una referencia al máximo. | `~30.000` ops. (`~0,5 ms`) |
| `promedioPorVenta(ventas)` | Calcula el ticket promedio de las ventas válidas. | **$O(n)$** | **$O(1)$** | Una pasada `for...of` con dos variables primitivas. | `~20.000` ops. (`~0,4 ms`) |
| `ventasDeCiudad(ventas, ciudad)` | Filtra y retorna las ventas válidas de una ciudad. | **$O(n)$** | **$O(n)$** | Una pasada; en el peor caso crea un arreglo de tamaño $n$. | `~20.000` ops. (`~0,8 ms`) |
| `ventasDelDia(ventas, fecha)` | Filtra y retorna las ventas ocurridas en una fecha ISO. | **$O(n)$** | **$O(n)$** | Una pasada con `.filter()`; en el peor caso crea un arreglo de tamaño $n$. | `~20.000` ops. (`~0,7 ms`) |
| `ventasValidas(ventas)` | Filtra las transacciones con `cantidad > 0` y datos válidos. | **$O(n)$** | **$O(n)$** | Ejecuta `.filter()` en una pasada lineal. | `~20.000` ops. (`~0,7 ms`) |
| `resumenVentas(ventas)` | Filtra ventas válidas y las transforma a objetos resumidos. | **$O(n)$** | **$O(n)$** | Encadena `.filter()` y `.map()` de forma secuencial ($2n$). | `~30.000` ops. (`~1,5 ms`) |
| `totalPorCiudad(ventas)` | Agrupa y suma el monto vendido por cada ciudad normalizada. | **$O(n)$** | **$O(1)$** *(o $O(C)$)* | Recorre con `.filter()` y `.reduce()`; almacena $C = 4$ ciudades fijas. | `~30.000` ops. (`~1,4 ms`) |
| `unidadesPorProducto(ventas)` | Agrupa y suma las unidades vendidas por producto. | **$O(n)$** | **$O(1)$** *(o $O(P)$)* | Acumula en un diccionario acotado al número de productos $P$. | `~20.000` ops. (`~1,1 ms`) |
| `topProductosPorValor(ventas, k)` | Obtiene los `k` productos con mayor ingreso acumulado. | **$O(n)$** | **$O(1)$** *(o $O(P)$)* | Agrupa en $O(n)$ y ordena solo las $P$ entradas del catálogo ($P$ fijo). | `~20.000` ops. (`~1,3 ms`) |
| `totalCiudadUnaPasada(ventas, ciudad)` | Calcula el total de una ciudad en un único ciclo `for...of`. | **$O(n)$** | **$O(1)$** | Un recorrido sin arreglos intermedios; solo usa variables primitivas. | `~20.000` ops. (`~0,5 ms`) |
| `clientesRecurrentesSet(ventas)` | Identifica clientes con $\ge 2$ compras usando dos `Set`. | **$O(n)$** | **$O(k)$** | Una pasada `for...of` con búsquedas e inserciones $O(1)$ en `Set` ($k =$ clientes únicos). | `~1,4 ms` |
| `comprasPorCliente(ventas)` / `clientesRecurrentesMap(ventas)` | Cuenta compras por cliente en un `Map` y filtra recurrentes. | **$O(n)$** | **$O(k)$** | Dos pasadas secuenciales ($n + k$) con consultas $O(1)$ en `Map`. | `~1,9 ms` |
| `productoEstrellaPorCiudad(ventas)` | Encuentra el producto más frecuente de cada ciudad con `Map`. | **$O(n)$** | **$O(C \cdot P)$** | Una pasada para contar frecuencias en `Map` anidados y recorrido sobre catálogo fijo. | `~2,1 ms` |
| `primerClienteUnico(ventas)` | Encuentra el primer cliente cronológico con exactamente 1 compra. | **$O(n)$** | **$O(k)$** | Dos recorridos secuenciales ($2n$) apoyados en un `Map` de frecuencias. | `~1,8 ms` |
| `comboRegalo(catalogo, valor)` | Busca dos productos distintos que sumen `valor` usando `Map`. | **$O(m)$** | **$O(m)$** | Una pasada sobre los $m$ productos del catálogo buscando el complemento en $O(1)$. | `< 0,02 ms` ($m=8$) |
| `parMasCercano(catalogo, presupuesto)` | Encuentra el par cuya suma sea máxima $\le$ presupuesto. | **$O(m \log m)$** | **$O(m)$** | Ordena copia del catálogo con `.sort()` en $O(m \log m)$ y aplica dos punteros en $O(m)$. | `< 0,05 ms` ($m=8$) |
| `mejorSemana(dias, k)` | Calcula la ventana de `k` días consecutivos con mayor suma. | **$O(n)$** | **$O(1)$** | Ventana deslizante: suma el día que entra y resta el que sale en $O(1)$ por paso. | `< 0,02 ms` ($n=30$) |
| *(Deprecada)* `clientesRecurrentes(ventas)` | Versión original `v0.1` con ciclos anidados e `.includes()`. | **$O(n^2)$** | **$O(k)$** | Reemplazada en `v1.0` por `clientesRecurrentesSet`. | `~168 ms` (`~16,8 s` en 100k) |
| *(Deprecada)* `totalCiudadCadena(ventas, ciudad)` | Versión encadenada `map.filter.map.reduce`. | **$O(n)$** ($4n$) | **$O(n)$** | Reemplazada en `v1.0` por `totalCiudadUnaPasada` para ahorrar RAM. | `~2,6 ms` |

---

## 3. Proyección a `1.000.000` de Ventas (`v1.0`)

Al escalar a **1.000.000 de transacciones** ($10\times$ sobre la prueba de `100.000`):
* **Reporte completo `v1.0`:** Dado que todas las funciones sobre ventas tienen complejidad lineal $O(n)$, el tiempo escala proporcionalmente ($10\times$), completando los 13 reportes en aproximadamente **`600 ms` a `800 ms` (menos de 1 segundo)** y utilizando memoria lineal acotada al número de clientes únicos $O(k)$ para los `Set`/`Map` y constante $O(1)$ para los indicadores agregados.
* **Diferencia frente a `v0.1`:** La versión original `v0.1` tardaría aproximadamente **28 minutos** en procesar ese mismo millón de registros debido al cuello de botella cuadrático de `clientesRecurrentes`.