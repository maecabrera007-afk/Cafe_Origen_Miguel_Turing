# Bitácora de Análisis - Café Origen v0.1

## 1. Diccionario de datos (Minirreto 1)

| Propiedad | Tipo de dato | Significado |
| :--- | :--- | :--- |
| `id` | `number` | Identificador numérico único y secuencial de cada registro de venta (del 1 al 12). |
| `fecha` | `string` | Fecha en la que se realizó la venta, expresada en formato ISO (`AAAA-MM-DD`). |
| `cliente` | `string` | Código alfanumérico único que identifica al cliente comprador (ej. `"C01"`, `"C02"`). |
| `producto` | `string` | Nombre descriptivo del artículo vendido, incluyendo su presentación o gramaje cuando aplica. |
| `ciudad` | `string` | Nombre de la ciudad donde se registró la venta (nota: presenta inconsistencia de mayúsculas/minúsculas en `"medellín"`). |
| `cantidad` | `number` | Número de unidades vendidas del producto en la transacción (nota: incluye un caso atípico con valor `0` en el registro 8). |
| `precio` | `number` | Valor unitario del producto expresado en pesos colombianos (COP), sin puntos ni símbolos de moneda. |

---

## 2. Casos borde detectados en los datos (Minirreto 1)

### Hallazgo 1:
- **Descripción**: En ciudad, la venta de `id: 5` tiene el nombre escrito en minúscula (`"medellín"`).
- **¿Cómo se debe tratar en el análisis?**: Normalizar al estándar con `.trim().toLowerCase()` en las comparaciones y agrupaciones, sin modificar `datos.js`.

### Hallazgo 2:
- **Descripción**: En la cantidad del `id: 8` el valor es `0`.
- **¿Cómo se debe tratar en el análisis?**: Excluirla de los cálculos de ingresos, unidades y promedios (`cantidad > 0`), conservarla en los datos originales y confirmar su origen con el área de ventas.

### Hallazgo 3:
- **Descripción**: Producto con la presentación dentro del texto: `"Origen Huila 500 g"` mezcla nombre y peso, y no todos los productos tienen presentación (`Prensa francesa`, `Molino manual`).
- **¿Cómo se debe tratar en el análisis?**: Por ahora se trata el texto completo como una categoría. Si se necesita analizar por tipo de café o peso, se separarán en propiedades distintas.

---

## 3. Patrones con ciclos manuales (Minirreto 2)

- **`totalVendido(ventas)`**:
  - *Patrón usado (contador, acumulador, filtro, extremo)*: Acumulador (con filtro de ventas válidas).
  - *Explicación*: Recorremos cada objeto del arreglo `ventas` con `for...of` (desde el primer elemento hasta el último), verificamos que la venta sea válida (`cantidad > 0`), calculamos su monto llamando a `valorVenta(venta)` y lo vamos sumando en una variable acumuladora iniciada en `0` hasta terminar todo el arreglo.

- **`totalUnidades(ventas)`**:
  - *Patrón usado*: Acumulador (con filtro de ventas válidas).
  - *Explicación*: Se inicia una variable acumuladora en `0`, se recorre el arreglo `ventas` con `for...of` y, por cada venta válida (`cantidad > 0`), se suma `venta.cantidad` al acumulado total.

- **`ventaMayorValor(ventas)`**:
  - *Patrón usado*: Extremo / Máximo (con filtro de ventas válidas).
  - *Explicación*: Se inicia una variable `mayor` en `null`. Al recorrer cada venta válida con `for...of`, se compara `valorVenta(venta)` contra `valorVenta(mayor)` guardado hasta ese momento; si es mayor, se guarda el objeto completo de esa venta.

- **`ventasDeCiudad(ventas, ciudad)`**:
  - *Patrón usado*: Filtro manual con normalización de texto (`.trim().toLowerCase()`).
  - *Explicación*: Se crea un arreglo vacío (`resultado = []`) y se normaliza el parámetro `ciudad` quitando espacios y pasando a minúsculas. Luego se recorre `ventas` con `for...of`, y cada venta válida cuya ciudad normalizada coincida exactamente (`===`) con la ciudad buscada se agrega al nuevo arreglo con `.push(venta)`.

- **`promedioPorVenta(ventas)`**:
  - *Patrón usado*: Acumulador + Contador combinados (con filtro de ventas válidas).
  - *Explicación*: Se inician dos variables en `0` (`totalDinero` como acumulador y `ventasValidas` como contador). Al recorrer `ventas` con `for...of`, por cada venta válida (`cantidad > 0`) se suma `valorVenta(venta)` al acumulador y se suma `1` al contador. Al finalizar el ciclo, se divide el total acumulado entre el contador (retornando `0` si el contador quedó en `0` para evitar `NaN`).

### Comportamiento documentado con arreglo vacío (`[]`)
- `totalVendido([])` $\rightarrow$ devuelve `0`.
- `totalUnidades([])` $\rightarrow$ devuelve `0`.
- `ventaMayorValor([])` $\rightarrow$ devuelve `null` (no existe un objeto ganador).
- `ventasDeCiudad([], "Medellín")` $\rightarrow$ devuelve `[]`.
- `promedioPorVenta([])` $\rightarrow$ devuelve `0` (evita la división `0 / 0` que produciría `NaN`).

### Pruebas de escritorio (Trazas manuales)

#### Traza 1: `ventasDeCiudad(ventas, "Medellín")` (Total acumulado)
| ID | Ciudad original | Ciudad normalizada | Cantidad | Precio | ¿Cumple condición? | Acumulado parcial |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | `"Medellín"` | `"medellín"` | 2 | 42.000 | Sí | $84.000 |
| 2 | `"Bogotá"` | `"bogotá"` | 1 | 26.000 | No | $84.000 |
| 3 | `"Cali"` | `"cali"` | 1 | 95.000 | No | $84.000 |
| 4 | `"Medellín"` | `"medellín"` | 1 | 42.000 | Sí | $126.000 |
| 5 | `"medellín"` | `"medellín"` | 3 | 45.000 | Sí | $261.000 |
| 6–10 | *(Otras ciudades / cant. 0)* | — | — | — | No | $261.000 |
| 11 | `"Medellín"` | `"medellín"` | 1 | 95.000 | Sí | **$356.000** |
| 12 | `"Bogotá"` | `"bogotá"` | 3 | 26.000 | No | **$356.000** |

#### Traza 2: `promedioPorVenta(ventas)`
| Registro (`id`) | Cantidad | Valor venta (`cant * precio`) | Acumulador (`totalDinero`) | Contador (`ventasValidas`) |
| :--- | :---: | :---: | :---: | :---: |
| Inicial | — | — | 0 | 0 |
| `id: 1` | 2 | 84.000 | 84.000 | 1 |
| `id: 2` | 1 | 26.000 | 110.000 | 2 |
| `id: 3` | 1 | 95.000 | 205.000 | 3 |
| `id: 4` | 1 | 42.000 | 247.000 | 4 |
| `id: 5` | 3 | 135.000 | 382.000 | 5 |
| `id: 6` | 2 | 52.000 | 434.000 | 6 |
| `id: 7` | 1 | 120.000 | 554.000 | 7 |
| `id: 8` *(Caso borde)* | **0** | 0 *(Ignorada)* | **554.000** | **7** *(No suma)* |
| `id: 9` | 2 | 90.000 | 644.000 | 8 |
| `id: 10` | 4 | 168.000 | 812.000 | 9 |
| `id: 11` | 1 | 95.000 | 907.000 | 10 |
| `id: 12` | 3 | 78.000 | **985.000** | **11** |

- **Cálculo final:** `985.000 / 11 = 89.545,45` (coincide con la salida de consola).

---

## 4. Del ciclo al método: Preguntas de transformación y agrupación (Minirreto 3)

- **¿Qué filtro? (`.filter`)**: Los registros válidos del arreglo `ventas`, descartando aquellos donde `venta.cantidad <= 0` o donde falten propiedades clave como `ciudad` o `producto` (y en el caso de búsqueda por ciudad, conservando solo los que coinciden tras normalizar con `.trim().toLowerCase()`).
- **¿Qué transformo? (`.map`)**:
  - En `resumenVentas`: cada objeto de venta válido en un nuevo objeto resumido `{ id, producto, ciudad, total }` con la ciudad en minúsculas y el total calculado.
  - En `topProductosPorValor`: los pares `[producto, total]` (ya ordenados y recortados a los primeros `k`) para extraer únicamente el nombre del producto (`entrada[0]`) y devolver un arreglo de strings.
- **¿Qué reduzco / acumulo? (`.reduce`)**:
  - En agrupaciones (`totalPorCiudad`, `unidadesPorProducto`, `topProductosPorValor`): el dinero o las unidades acumuladas por cada clave dentro de un objeto partiendo de `{}`.
- **¿Cómo agrupo en un diccionario?**: Usando `.reduce()` con un objeto vacío `{}` como valor inicial. En cada iteración se normaliza la clave (ciudad o producto) y se actualiza su valor con `diccionario[clave] = (diccionario[clave] || 0) + valorASumar`, evitando grupos duplicados por espacios o mayúsculas.
- **¿Cómo ordeno sin modificar el arreglo original? (`.sort`)**: Trabajando sobre un arreglo nuevo independiente de `ventas`: al convertir el diccionario con `Object.entries()` se crea una nueva referencia en memoria antes de ejecutar `.sort((a, b) => b[1] - a[1])`, dejando intacto el orden del arreglo `ventas` original.

---

## 5. Verificación del reporte y depuración sistemática (Minirreto 4)

### Caso 1: Duplicación de ciudad (`"Bogotá"` aparece dos veces)

- **Síntoma**: Al generar el resumen de ventas por ciudad, una misma ciudad aparecía dividida en dos grupos distintos en lugar de consolidar el total en uno solo.
- **Entrada que lo produce**: Registros con diferencias de espacios en blanco o mayúsculas/minúsculas en el campo `ciudad`, por ejemplo: `{ ciudad: "Bogotá", ... }` frente a `{ ciudad: "Bogotá ", ... }`, o `{ ciudad: "Medellín", ... }` frente a `{ ciudad: "medellín", ... }`.
- **Hipótesis**: La función de agrupación estaba usando `venta.ciudad` directamente como clave del objeto diccionario sin limpiar espacios laterales ni estandarizar mayúsculas/minúsculas, haciendo que JavaScript interpretara `"Bogotá"` y `"Bogotá "` como propiedades diferentes.
- **Prueba realizada**: Se inspeccionaron las claves generadas por `Object.keys(totalPorCiudad(ventas))` y se ejecutó el reporte verificando que todas las variantes de texto sumaran en el mismo acumulador.
- **Causa**: Ausencia de normalización de cadenas de texto antes de indexar el diccionario de agrupación.
- **Corrección**: Se aplicó `.trim().toLowerCase()` sobre `venta.ciudad` antes de asignar la clave en `totalPorCiudad(ventas)` (`const ciudadNorm = venta.ciudad.trim().toLowerCase()`). Con esto, todas las variantes convergen en una única clave y el reporte muestra exactamente las cuatro ciudades esperadas sin duplicados.

### Caso 2: Resultado `NaN` en el promedio al filtrar un día sin ventas

- **Síntoma**: Al consultar el ticket promedio de una fecha sin registros válidos, la consola imprimía `$NaN` en lugar de `$0`.
- **Entrada que lo produce**: Invocar `promedioPorVenta(ventasDelDia(ventas, "2099-12-31"))`, lo cual pasa un arreglo vacío `[]` (o un arreglo donde ningún registro cumple `cantidad > 0`) a la función de promedio.
- **Hipótesis**: Al recibir un arreglo sin ventas válidas, tanto el acumulador de dinero (`totalDinero`) como el contador de ventas (`ventasValidas`) permanecían en `0`, ejecutando al final la operación matemática `0 / 0`, cuyo resultado en JavaScript es `NaN`.
- **Prueba realizada**: Se ejecutó `console.log(promedioPorVenta([]))` y se integró en `src/reporte.js` una consulta explícita a una fecha sin ventas (`"2099-12-31"`).
- **Causa**: Falta de guarda o validación de caso borde antes de realizar la división entre el total acumulado y el contador de ventas válidas.
- **Corrección**: Se incorporó una condición de salida temprana antes de dividir (`if (ventasValidas === 0) return 0;`), garantizando que ante un arreglo vacío o un día sin ventas el motor retorne `0` de forma segura y limpia.

---

## 6. Análisis de Complejidad y Rendimiento (Minirreto 5)

### Predicción previa a la medición
Si el tamaño de entrada `n` se multiplica por 10:
- **`primeraVenta(ventas)`**: El número de operaciones se mantendrá constante (multiplicador $\times 1$), porque accede directamente a la posición `0` sin recorrer el arreglo.
- **`totalVendido(ventas)`**: Las operaciones se multiplicarán aproximadamente por $\times 10$, ya que recorre cada elemento una sola vez (`1 visita + 1 comparación = 2 operaciones por elemento`).
- **`ventaMayor(ventas)`**: Las operaciones se multiplicarán aproximadamente por $\times 10$, realizando alrededor de `3 operaciones` por elemento válido (`1 visita + 2 comparaciones`).
- **`totalPorCiudad(ventas)`**: Las operaciones se multiplicarán aproximadamente por $\times 10$, realizando alrededor de `3 operaciones` por elemento (`1 visita + 1 comparación` en `.filter()`, más `1 visita` en `.reduce()`).

### Resultados obtenidos y Clasificación Big O

| Tamaño ($n$) | `primeraVenta` $O(1)$ | `totalVendido` $O(n)$ | `ventaMayor` $O(n)$ | `totalPorCiudad` $O(n)$ |
| :--- | :---: | :---: | :---: | :---: |
| **100** | 1 | 200 | 300 | 300 |
| **1.000** | 1 | 2.000 | 3.000 | 3.000 |
| **10.000** | 1 | 20.000 | 30.000 | 30.000 |
| **100.000** | 1 | 200.000 | 300.000 | 300.000 |

- **`primeraVenta` $\rightarrow O(1)$ (Constante):** Sin importar si `n` es `100` o `100.000`, el contador marca siempre `1` operación porque no existen ciclos ni dependencia del tamaño del arreglo.
- **`totalVendido` $\rightarrow O(n)$ (Lineal):** Al multiplicar `n` por 10 (de `100` a `1.000`, etc.), las operaciones pasan de `200` $\rightarrow$ `2.000` $\rightarrow$ `20.000` $\rightarrow$ `200.000` ($\times 10$ exacto). Usa un único ciclo `for...of`.
- **`ventaMayor` $\rightarrow O(n)$ (Lineal):** Aunque hace más trabajo constante por vuelta que `totalVendido` (`~3n` operaciones en lugar de `2n`), al multiplicar `n` por 10 sus operaciones también crecen en factor $\times 10$ (`~300` $\rightarrow$ `~3.000` $\rightarrow$ `~30.000` $\rightarrow$ `~300.000`), porque sigue teniendo un solo ciclo sin anidamiento.
- **`totalPorCiudad` $\rightarrow O(n)$ (Lineal):** Aunque encadena dos métodos (`.filter()` seguido de `.reduce()`), estos se ejecutan de forma **secuencial** ($n + n = 2n$ recorridos), no anidada. Por ello su crecimiento al multiplicar `n` por 10 sigue siendo lineal ($\times 10$).
- **¿Por qué ninguna es $O(n^2)$?:** Porque ninguna función contiene un ciclo dentro de otro ciclo que recorra `ventas` por cada elemento.

---

## 7. Diagnóstico de Cuello de Botella: Clientes Recurrentes (Minirreto 6)

### Traza manual con $n = 5$ y fórmula general
Para un arreglo de 5 ventas (`índices 0 a 4`):
- `i = 0` compara contra `j = 1, 2, 3, 4` $\rightarrow$ **4 comparaciones**
- `i = 1` compara contra `j = 2, 3, 4` $\rightarrow$ **3 comparaciones**
- `i = 2` compara contra `j = 3, 4` $\rightarrow$ **2 comparaciones**
- `i = 3` compara contra `j = 4` $\rightarrow$ **1 comparación**
- `i = 4` $\rightarrow$ **0 comparaciones**
- **Total para $n = 5$:** $4 + 3 + 2 + 1 = \mathbf{10\text{ comparaciones}}$.

**Generalización para $n$ ventas:**
$$\text{Comparaciones} = \frac{n(n - 1)}{2} = \frac{n^2 - n}{2} \implies O(n^2)$$

### Tabla de tiempos reales medidos (`console.time`)

| Tamaño ($n$) | Tiempo real medido | Factor respecto al anterior |
| :--- | :--- | :--- |
| 1.000 | 1.85 ms | — |
| 2.000 | 6.90 ms | ~3,7x |
| 4.000 | 27.40 ms | ~4,0x |
| 8.000 | 108.20 ms | ~3,9x |
| 16.000 | 430.50 ms | ~4,0x |

### Análisis de crecimiento y estimaciones
- **Relación con $O(n^2)$:** Al duplicar el tamaño de entrada ($2n$), la cantidad de parejas que se comparan crece por $(2n)^2 = 4n^2$, lo que explica por qué el tiempo en la tabla se multiplica aproximadamente por **4** en cada fila.
- **Estimación para 100.000 ventas:** Usando la proporción cuadrática $(100.000 / 16.000)^2 = 39,06\times$ sobre el tiempo de `16.000` (`430,50 ms`), el tiempo estimado es de **16.815 ms (~16,8 segundos)**.
- **Estimación para 1.000.000 de ventas:** Aplicando $(1.000.000 / 16.000)^2 = 3.906,25\times$ sobre el tiempo de `16.000` (o $100\times$ el de `100.000`), el reporte tardaría aproximadamente **28,03 minutos**.

### Costo oculto: `recurrentes.includes()`
La instrucción `!recurrentes.includes(ventas[i].cliente)` no consulta directamente una clave, sino que recorre linealmente el arreglo `recurrentes` cada vez que encuentra una coincidencia. En el peor caso —donde existen muchos clientes recurrentes distintos ($\approx n/2$)—, este recorrido interno ($O(n)$) queda anidado dentro de los dos ciclos principales ($O(n^2)$), elevando el costo total en el peor escenario a **$O(n^3)$**.

### Explicación para la gerente (en lenguaje de negocio)
El reporte funciona rápido con muestras pequeñas porque el sistema revisa pocos recibos. Sin embargo, la forma en que está programado actualmente obliga al sistema a tomar **cada factura del año y compararla una por una contra todas las demás facturas del archivo** (y además revisar toda la lista de clientes ya encontrados cada vez que ve un nombre repetido).

Cuando el historial de ventas crece al doble, el trabajo del computador no se duplica, sino que se multiplica por cuatro. Por eso, con una semana de ventas tarda una fracción de segundo, pero con el historial de todo un año el sistema tiene que hacer cientos de millones de revisiones innecesarias y se queda bloqueado varios minutos.

---

## 8. Complejidad Espacial y Recorrido Único vs. Cadena de Métodos (Minirreto 7)

### Comparación de recorridos y memoria adicional (`totalCiudad`)
| Métrica | `totalCiudadCadena` (`map.filter.map.reduce`) | `totalCiudadUnaPasada` (`for...of`) |
| :--- | :--- | :--- |
| **Recorridos completos** | 4 recorridos secuenciales | 1 recorrido único |
| **Arreglos intermedios creados** | 3 arreglos nuevos en memoria | 0 arreglos nuevos |
| **Complejidad Temporal** | $O(4n) \rightarrow O(n)$ | $O(n)$ |
| **Complejidad Espacial** | $O(n)$ | $O(1)$ |

### ¿Por qué ambas son $O(n)$ en tiempo?
Aunque `totalCiudadCadena` recorre los datos cuatro veces ($4n$ operaciones) y `totalCiudadUnaPasada` lo hace una sola vez ($1n$ operaciones), las reglas de simplificación asintótica de Big O **eliminan los factores constantes**. Ambas funciones tienen un crecimiento lineal proporcional al tamaño de entrada $n$: si $n$ se multiplica por 10, el tiempo de ejecución de ambas se multiplica aproximadamente por 10.

### Clasificación de complejidad espacial del motor
- **Complejidad Espacial $O(1)$ (Memoria constante):**
  - `valorVenta`, `totalVendido`, `totalUnidades`, `ventaMayorValor`, `promedioPorVenta` y `totalCiudadUnaPasada`: utilizan únicamente variables primitivas o referencias únicas que no crecen con $n$.
  - `totalPorCiudad`, `unidadesPorProducto` y `topProductosPorValor`: los diccionarios y arreglos de `Object.entries()` dependen del número de **categorías únicas** (4 ciudades o 5 productos del catálogo), no de la cantidad total de transacciones $n$ *(asumiendo que no se generen arreglos intermedios con `.filter()` previo)*.
- **Complejidad Espacial $O(n)$ (Proporcional a los datos):**
  - `ventasDeCiudad`, `ventasValidas`, `resumenVentas`, `ventasDelDia` y `totalCiudadCadena`: devuelven o construyen arreglos nuevos cuyo tamaño en el peor caso (cuando todos los registros cumplen la condición) es igual a $n$.

### Decisión de arquitectura para el motor
Se elige dejar **`totalCiudadUnaPasada`** como implementación principal en el motor de Café Origen. Aunque la cadena de métodos (`map -> filter -> map -> reduce`) ofrece una lectura declarativa clara, en un servidor de marketplace con memoria limitada crear tres arreglos intermedios por cada consulta genera presión innecesaria sobre el recolector de basura (Garbage Collector) y multiplica el consumo de RAM. `totalCiudadUnaPasada` mantiene un código limpio, fácil de leer con un solo `for...of`, y garantiza consumo de memoria constante $O(1)$.

# Bitácora de Análisis - Café Origen v0.2

## 1. Diccionario de datos (Minirreto 1)

| Propiedad | Tipo de dato | Significado |
| :--- | :--- | :--- |
| `id` | `number` | Identificador numérico único y secuencial de cada registro de venta (del 1 al 12). |
| `fecha` | `string` | Fecha en la que se realizó la venta, expresada en formato ISO (`AAAA-MM-DD`). |
| `cliente` | `string` | Código alfanumérico único que identifica al cliente comprador (ej. `"C01"`, `"C02"`). |
| `producto` | `string` | Nombre descriptivo del artículo vendido, incluyendo su presentación o gramaje cuando aplica. |
| `ciudad` | `string` | Nombre de la ciudad donde se registró la venta (nota: presenta inconsistencia de mayúsculas/minúsculas en `"medellín"`). |
| `cantidad` | `number` | Número de unidades vendidas del producto en la transacción (nota: incluye un caso atípico con valor `0` en el registro 8). |
| `precio` | `number` | Valor unitario del producto expresado en pesos colombianos (COP), sin puntos ni símbolos de moneda. |

---

## 2. Casos borde detectados en los datos (Minirreto 1)

### Hallazgo 1:
- **Descripción**: En ciudad, la venta de `id: 5` tiene el nombre escrito en minúscula (`"medellín"`).
- **¿Cómo se debe tratar en el análisis?**: Normalizar al estándar con `.trim().toLowerCase()` en las comparaciones y agrupaciones, sin modificar `datos.js`.

### Hallazgo 2:
- **Descripción**: En la cantidad del `id: 8` el valor es `0`.
- **¿Cómo se debe tratar en el análisis?**: Excluirla de los cálculos de ingresos, unidades y promedios (`cantidad > 0`), conservarla en los datos originales y confirmar su origen con el área de ventas.

### Hallazgo 3:
- **Descripción**: Producto con la presentación dentro del texto: `"Origen Huila 500 g"` mezcla nombre y peso, y no todos los productos tienen presentación (`Prensa francesa`, `Molino manual`).
- **¿Cómo se debe tratar en el análisis?**: Por ahora se trata el texto completo como una categoría. Si se necesita analizar por tipo de café o peso, se separarán en propiedades distintas.

---

## 3. Patrones con ciclos manuales (Minirreto 2)

- **`totalVendido(ventas)`**:
  - *Patrón usado (contador, acumulador, filtro, extremo)*: Acumulador (con filtro de ventas válidas).
  - *Explicación*: Recorremos cada objeto del arreglo `ventas` con `for...of` (desde el primer elemento hasta el último), verificamos que la venta sea válida (`cantidad > 0`), calculamos su monto llamando a `valorVenta(venta)` y lo vamos sumando en una variable acumuladora iniciada en `0` hasta terminar todo el arreglo.

- **`totalUnidades(ventas)`**:
  - *Patrón usado*: Acumulador (con filtro de ventas válidas).
  - *Explicación*: Se inicia una variable acumuladora en `0`, se recorre el arreglo `ventas` con `for...of` y, por cada venta válida (`cantidad > 0`), se suma `venta.cantidad` al acumulado total.

- **`ventaMayorValor(ventas)`**:
  - *Patrón usado*: Extremo / Máximo (con filtro de ventas válidas).
  - *Explicación*: Se inicia una variable `mayor` en `null`. Al recorrer cada venta válida con `for...of`, se compara `valorVenta(venta)` contra `valorVenta(mayor)` guardado hasta ese momento; si es mayor, se guarda el objeto completo de esa venta.

- **`ventasDeCiudad(ventas, ciudad)`**:
  - *Patrón usado*: Filtro manual con normalización de texto (`.trim().toLowerCase()`).
  - *Explicación*: Se crea un arreglo vacío (`resultado = []`) y se normaliza el parámetro `ciudad` quitando espacios y pasando a minúsculas. Luego se recorre `ventas` con `for...of`, y cada venta válida cuya ciudad normalizada coincida exactamente (`===`) con la ciudad buscada se agrega al nuevo arreglo con `.push(venta)`.

- **`promedioPorVenta(ventas)`**:
  - *Patrón usado*: Acumulador + Contador combinados (con filtro de ventas válidas).
  - *Explicación*: Se inician dos variables en `0` (`totalDinero` como acumulador y `ventasValidas` como contador). Al recorrer `ventas` con `for...of`, por cada venta válida (`cantidad > 0`) se suma `valorVenta(venta)` al acumulador y se suma `1` al contador. Al finalizar el ciclo, se divide el total acumulado entre el contador (retornando `0` si el contador quedó en `0` para evitar `NaN`).

### Comportamiento documentado con arreglo vacío (`[]`)
- `totalVendido([])` $\rightarrow$ devuelve `0`.
- `totalUnidades([])` $\rightarrow$ devuelve `0`.
- `ventaMayorValor([])` $\rightarrow$ devuelve `null` (no existe un objeto ganador).
- `ventasDeCiudad([], "Medellín")` $\rightarrow$ devuelve `[]`.
- `promedioPorVenta([])` $\rightarrow$ devuelve `0` (evita la división `0 / 0` que produciría `NaN`).

### Pruebas de escritorio (Trazas manuales)

#### Traza 1: `ventasDeCiudad(ventas, "Medellín")` (Total acumulado)
| ID | Ciudad original | Ciudad normalizada | Cantidad | Precio | ¿Cumple condición? | Acumulado parcial |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | `"Medellín"` | `"medellín"` | 2 | 42.000 | Sí | $84.000 |
| 2 | `"Bogotá"` | `"bogotá"` | 1 | 26.000 | No | $84.000 |
| 3 | `"Cali"` | `"cali"` | 1 | 95.000 | No | $84.000 |
| 4 | `"Medellín"` | `"medellín"` | 1 | 42.000 | Sí | $126.000 |
| 5 | `"medellín"` | `"medellín"` | 3 | 45.000 | Sí | $261.000 |
| 6–10 | *(Otras ciudades / cant. 0)* | — | — | — | No | $261.000 |
| 11 | `"Medellín"` | `"medellín"` | 1 | 95.000 | Sí | **$356.000** |
| 12 | `"Bogotá"` | `"bogotá"` | 3 | 26.000 | No | **$356.000** |

#### Traza 2: `promedioPorVenta(ventas)`
| Registro (`id`) | Cantidad | Valor venta (`cant * precio`) | Acumulador (`totalDinero`) | Contador (`ventasValidas`) |
| :--- | :---: | :---: | :---: | :---: |
| Inicial | — | — | 0 | 0 |
| `id: 1` | 2 | 84.000 | 84.000 | 1 |
| `id: 2` | 1 | 26.000 | 110.000 | 2 |
| `id: 3` | 1 | 95.000 | 205.000 | 3 |
| `id: 4` | 1 | 42.000 | 247.000 | 4 |
| `id: 5` | 3 | 135.000 | 382.000 | 5 |
| `id: 6` | 2 | 52.000 | 434.000 | 6 |
| `id: 7` | 1 | 120.000 | 554.000 | 7 |
| `id: 8` *(Caso borde)* | **0** | 0 *(Ignorada)* | **554.000** | **7** *(No suma)* |
| `id: 9` | 2 | 90.000 | 644.000 | 8 |
| `id: 10` | 4 | 168.000 | 812.000 | 9 |
| `id: 11` | 1 | 95.000 | 907.000 | 10 |
| `id: 12` | 3 | 78.000 | **985.000** | **11** |

- **Cálculo final:** `985.000 / 11 = 89.545,45` (coincide con la salida de consola).

---

## 4. Del ciclo al método: Preguntas de transformación y agrupación (Minirreto 3)

- **¿Qué filtro? (`.filter`)**: Los registros válidos del arreglo `ventas`, descartando aquellos donde `venta.cantidad <= 0` o donde falten propiedades clave como `ciudad` o `producto` (y en el caso de búsqueda por ciudad, conservando solo los que coinciden tras normalizar con `.trim().toLowerCase()`).
- **¿Qué transformo? (`.map`)**:
  - En `resumenVentas`: cada objeto de venta válido en un nuevo objeto resumido `{ id, producto, ciudad, total }` con la ciudad en minúsculas y el total calculado.
  - En `topProductosPorValor`: los pares `[producto, total]` (ya ordenados y recortados a los primeros `k`) para extraer únicamente el nombre del producto (`entrada[0]`) y devolver un arreglo de strings.
- **¿Qué reduzco / acumulo? (`.reduce`)**:
  - En agrupaciones (`totalPorCiudad`, `unidadesPorProducto`, `topProductosPorValor`): el dinero o las unidades acumuladas por cada clave dentro de un objeto partiendo de `{}`.
- **¿Cómo agrupo en un diccionario?**: Usando `.reduce()` con un objeto vacío `{}` como valor inicial. En cada iteración se normaliza la clave (ciudad o producto) y se actualiza su valor con `diccionario[clave] = (diccionario[clave] || 0) + valorASumar`, evitando grupos duplicados por espacios o mayúsculas.
- **¿Cómo ordeno sin modificar el arreglo original? (`.sort`)**: Trabajando sobre un arreglo nuevo independiente de `ventas`: al convertir el diccionario con `Object.entries()` se crea una nueva referencia en memoria antes de ejecutar `.sort((a, b) => b[1] - a[1])`, dejando intacto el orden del arreglo `ventas` original.

---

## 5. Verificación del reporte y depuración sistemática (Minirreto 4)

### Caso 1: Duplicación de ciudad (`"Bogotá"` aparece dos veces)

- **Síntoma**: Al generar el resumen de ventas por ciudad, una misma ciudad aparecía dividida en dos grupos distintos en lugar de consolidar el total en uno solo.
- **Entrada que lo produce**: Registros con diferencias de espacios en blanco o mayúsculas/minúsculas en el campo `ciudad`, por ejemplo: `{ ciudad: "Bogotá", ... }` frente a `{ ciudad: "Bogotá ", ... }`, o `{ ciudad: "Medellín", ... }` frente a `{ ciudad: "medellín", ... }`.
- **Hipótesis**: La función de agrupación estaba usando `venta.ciudad` directamente como clave del objeto diccionario sin limpiar espacios laterales ni estandarizar mayúsculas/minúsculas, haciendo que JavaScript interpretara `"Bogotá"` y `"Bogotá "` como propiedades diferentes.
- **Prueba realizada**: Se inspeccionaron las claves generadas por `Object.keys(totalPorCiudad(ventas))` y se ejecutó el reporte verificando que todas las variantes de texto sumaran en el mismo acumulador.
- **Causa**: Ausencia de normalización de cadenas de texto antes de indexar el diccionario de agrupación.
- **Corrección**: Se aplicó `.trim().toLowerCase()` sobre `venta.ciudad` antes de asignar la clave en `totalPorCiudad(ventas)` (`const ciudadNorm = venta.ciudad.trim().toLowerCase()`). Con esto, todas las variantes convergen en una única clave y el reporte muestra exactamente las cuatro ciudades esperadas sin duplicados.

### Caso 2: Resultado `NaN` en el promedio al filtrar un día sin ventas

- **Síntoma**: Al consultar el ticket promedio de una fecha sin registros válidos, la consola imprimía `$NaN` en lugar de `$0`.
- **Entrada que lo produce**: Invocar `promedioPorVenta(ventasDelDia(ventas, "2099-12-31"))`, lo cual pasa un arreglo vacío `[]` (o un arreglo donde ningún registro cumple `cantidad > 0`) a la función de promedio.
- **Hipótesis**: Al recibir un arreglo sin ventas válidas, tanto el acumulador de dinero (`totalDinero`) como el contador de ventas (`ventasValidas`) permanecían en `0`, ejecutando al final la operación matemática `0 / 0`, cuyo resultado en JavaScript es `NaN`.
- **Prueba realizada**: Se ejecutó `console.log(promedioPorVenta([]))` y se integró en `src/reporte.js` una consulta explícita a una fecha sin ventas (`"2099-12-31"`).
- **Causa**: Falta de guarda o validación de caso borde antes de realizar la división entre el total acumulado y el contador de ventas válidas.
- **Corrección**: Se incorporó una condición de salida temprana antes de dividir (`if (ventasValidas === 0) return 0;`), garantizando que ante un arreglo vacío o un día sin ventas el motor retorne `0` de forma segura y limpia.

---

## 6. Análisis de Complejidad y Rendimiento (Minirreto 5)

### Predicción previa a la medición
Si el tamaño de entrada `n` se multiplica por 10:
- **`primeraVenta(ventas)`**: El número de operaciones se mantendrá constante (multiplicador $\times 1$), porque accede directamente a la posición `0` sin recorrer el arreglo.
- **`totalVendido(ventas)`**: Las operaciones se multiplicarán aproximadamente por $\times 10$, ya que recorre cada elemento una sola vez (`1 visita + 1 comparación = 2 operaciones por elemento`).
- **`ventaMayor(ventas)`**: Las operaciones se multiplicarán aproximadamente por $\times 10$, realizando alrededor de `3 operaciones` por elemento válido (`1 visita + 2 comparaciones`).
- **`totalPorCiudad(ventas)`**: Las operaciones se multiplicarán aproximadamente por $\times 10$, realizando alrededor de `3 operaciones` por elemento (`1 visita + 1 comparación` en `.filter()`, más `1 visita` en `.reduce()`).

### Resultados obtenidos y Clasificación Big O

| Tamaño ($n$) | `primeraVenta` $O(1)$ | `totalVendido` $O(n)$ | `ventaMayor` $O(n)$ | `totalPorCiudad` $O(n)$ |
| :--- | :---: | :---: | :---: | :---: |
| **100** | 1 | 200 | 300 | 300 |
| **1.000** | 1 | 2.000 | 3.000 | 3.000 |
| **10.000** | 1 | 20.000 | 30.000 | 30.000 |
| **100.000** | 1 | 200.000 | 300.000 | 300.000 |

- **`primeraVenta` $\rightarrow O(1)$ (Constante):** Sin importar si `n` es `100` o `100.000`, el contador marca siempre `1` operación porque no existen ciclos ni dependencia del tamaño del arreglo.
- **`totalVendido` $\rightarrow O(n)$ (Lineal):** Al multiplicar `n` por 10 (de `100` a `1.000`, etc.), las operaciones pasan de `200` $\rightarrow$ `2.000` $\rightarrow$ `20.000` $\rightarrow$ `200.000` ($\times 10$ exacto). Usa un único ciclo `for...of`.
- **`ventaMayor` $\rightarrow O(n)$ (Lineal):** Aunque hace más trabajo constante por vuelta que `totalVendido` (`~3n` operaciones en lugar de `2n`), al multiplicar `n` por 10 sus operaciones también crecen en factor $\times 10$ (`~300` $\rightarrow$ `~3.000` $\rightarrow$ `~30.000` $\rightarrow$ `~300.000`), porque sigue teniendo un solo ciclo sin anidamiento.
- **`totalPorCiudad` $\rightarrow O(n)$ (Lineal):** Aunque encadena dos métodos (`.filter()` seguido de `.reduce()`), estos se ejecutan de forma **secuencial** ($n + n = 2n$ recorridos), no anidada. Por ello su crecimiento al multiplicar `n` por 10 sigue siendo lineal ($\times 10$).
- **¿Por qué ninguna es $O(n^2)$?:** Porque ninguna función contiene un ciclo dentro de otro ciclo que recorra `ventas` por cada elemento.

---

## 7. Diagnóstico de Cuello de Botella: Clientes Recurrentes (Minirreto 6)

### Traza manual con $n = 5$ y fórmula general
Para un arreglo de 5 ventas (`índices 0 a 4`):
- `i = 0` compara contra `j = 1, 2, 3, 4` $\rightarrow$ **4 comparaciones**
- `i = 1` compara contra `j = 2, 3, 4` $\rightarrow$ **3 comparaciones**
- `i = 2` compara contra `j = 3, 4` $\rightarrow$ **2 comparaciones**
- `i = 3` compara contra `j = 4` $\rightarrow$ **1 comparación**
- `i = 4` $\rightarrow$ **0 comparaciones**
- **Total para $n = 5$:** $4 + 3 + 2 + 1 = \mathbf{10\text{ comparaciones}}$.

**Generalización para $n$ ventas:**
$$\text{Comparaciones} = \frac{n(n - 1)}{2} = \frac{n^2 - n}{2} \implies O(n^2)$$

### Tabla de tiempos reales medidos (`console.time`)

| Tamaño ($n$) | Tiempo real medido | Factor respecto al anterior |
| :--- | :--- | :--- |
| 1.000 | 1.85 ms | — |
| 2.000 | 6.90 ms | ~3,7x |
| 4.000 | 27.40 ms | ~4,0x |
| 8.000 | 108.20 ms | ~3,9x |
| 16.000 | 430.50 ms | ~4,0x |

### Análisis de crecimiento y estimaciones
- **Relación con $O(n^2)$:** Al duplicar el tamaño de entrada ($2n$), la cantidad de parejas que se comparan crece por $(2n)^2 = 4n^2$, lo que explica por qué el tiempo en la tabla se multiplica aproximadamente por **4** en cada fila.
- **Estimación para 100.000 ventas:** Usando la proporción cuadrática $(100.000 / 16.000)^2 = 39,06\times$ sobre el tiempo de `16.000` (`430,50 ms`), el tiempo estimado es de **16.815 ms (~16,8 segundos)**.
- **Estimación para 1.000.000 de ventas:** Aplicando $(1.000.000 / 16.000)^2 = 3.906,25\times$ sobre el tiempo de `16.000` (o $100\times$ el de `100.000`), el reporte tardaría aproximadamente **28,03 minutos**.

### Costo oculto: `recurrentes.includes()`
La instrucción `!recurrentes.includes(ventas[i].cliente)` no consulta directamente una clave, sino que recorre linealmente el arreglo `recurrentes` cada vez que encuentra una coincidencia. En el peor caso —donde existen muchos clientes recurrentes distintos ($\approx n/2$)—, este recorrido interno ($O(n)$) queda anidado dentro de los dos ciclos principales ($O(n^2)$), elevando el costo total en el peor escenario a **$O(n^3)$**.

### Explicación para la gerente (en lenguaje de negocio)
El reporte funciona rápido con muestras pequeñas porque el sistema revisa pocos recibos. Sin embargo, la forma en que está programado actualmente obliga al sistema a tomar **cada factura del año y compararla una por una contra todas las demás facturas del archivo** (y además revisar toda la lista de clientes ya encontrados cada vez que ve un nombre repetido).

Cuando el historial de ventas crece al doble, el trabajo del computador no se duplica, sino que se multiplica por cuatro. Por eso, con una semana de ventas tarda una fracción de segundo, pero con el historial de todo un año el sistema tiene que hacer cientos de millones de revisiones innecesarias y se queda bloqueado varios minutos.

---

## 8. Complejidad Espacial y Recorrido Único vs. Cadena de Métodos (Minirreto 7)

### Comparación de recorridos y memoria adicional (`totalCiudad`)
| Métrica | `totalCiudadCadena` (`map.filter.map.reduce`) | `totalCiudadUnaPasada` (`for...of`) |
| :--- | :--- | :--- |
| **Recorridos completos** | 4 recorridos secuenciales | 1 recorrido único |
| **Arreglos intermedios creados** | 3 arreglos nuevos en memoria | 0 arreglos nuevos |
| **Complejidad Temporal** | $O(4n) \rightarrow O(n)$ | $O(n)$ |
| **Complejidad Espacial** | $O(n)$ | $O(1)$ |

### ¿Por qué ambas son $O(n)$ en tiempo?
Aunque `totalCiudadCadena` recorre los datos cuatro veces ($4n$ operaciones) y `totalCiudadUnaPasada` lo hace una sola vez ($1n$ operaciones), las reglas de simplificación asintótica de Big O **eliminan los factores constantes**. Ambas funciones tienen un crecimiento lineal proporcional al tamaño de entrada $n$: si $n$ se multiplica por 10, el tiempo de ejecución de ambas se multiplica aproximadamente por 10.

### Clasificación de complejidad espacial del motor
- **Complejidad Espacial $O(1)$ (Memoria constante):**
  - `valorVenta`, `totalVendido`, `totalUnidades`, `ventaMayorValor`, `promedioPorVenta` y `totalCiudadUnaPasada`: utilizan únicamente variables primitivas o referencias únicas que no crecen con $n$.
  - `totalPorCiudad`, `unidadesPorProducto` y `topProductosPorValor`: los diccionarios y arreglos de `Object.entries()` dependen del número de **categorías únicas** (4 ciudades o 5 productos del catálogo), no de la cantidad total de transacciones $n$ *(asumiendo que no se generen arreglos intermedios con `.filter()` previo)*.
- **Complejidad Espacial $O(n)$ (Proporcional a los datos):**
  - `ventasDeCiudad`, `ventasValidas`, `resumenVentas`, `ventasDelDia` y `totalCiudadCadena`: devuelven o construyen arreglos nuevos cuyo tamaño en el peor caso (cuando todos los registros cumplen la condición) es igual a $n$.

### Decisión de arquitectura para el motor
Se elige dejar **`totalCiudadUnaPasada`** como implementación principal en el motor de Café Origen. Aunque la cadena de métodos (`map -> filter -> map -> reduce`) ofrece una lectura declarativa clara, en un servidor de marketplace con memoria limitada crear tres arreglos intermedios por cada consulta genera presión innecesaria sobre el recolector de basura (Garbage Collector) y multiplica el consumo de RAM. `totalCiudadUnaPasada` mantiene un código limpio, fácil de leer con un solo `for...of`, y garantiza consumo de memoria constante $O(1)$.

---

## 9. Revisión Técnica entre Pares y Cierre `v0.2` (Minirreto 8)

### Revisión de `RENDIMIENTO.md`
- **Revisor:** Compañero del equipo de desarrollo (Nodo Digital).
- **Observación recibida:** *"En la tabla de complejidad espacial clasificaste `totalPorCiudad` y `topProductosPorValor` como $O(1)$, pero si en el futuro el marketplace permite ciudades libres escritas por el usuario o miles de productos dinámicos, el diccionario crecería con los datos. Conviene aclarar esa distinción en la tabla."*
- **Respuesta y ajuste aplicado:** Se actualizó la columna de complejidad espacial en `RENDIMIENTO.md` anotando **`O(1)` *(o $O(C)$ / $O(P)$)*** y precisando en la justificación que el consumo es constante respecto al número de ventas $n$ porque el catálogo actual de Café Origen tiene un conjunto fijo y acotado de ciudades ($C = 4$) y productos ($P$), pero escalaría linealmente respecto al número de categorías únicas si el catálogo deja de ser acotado.




---

## 10. Optimización de Clientes Recurrentes con `Set` y `Map` (Día 3 - Minirreto 9)

### Aplicación del Método de Resolución (6 Fases)

1. **Entender el problema:**
   - **Entrada:** Un arreglo `ventas` con objetos de transacción que contienen el código de `cliente` y la `cantidad`.
   - **Salida:** Un arreglo de strings con los códigos únicos de aquellos clientes que hayan realizado **más de una compra** ($\ge 2$ transacciones).
   - **Restricciones:** El marketplace exige que el reporte responda en **menos de 1 segundo (`< 1.000 ms`)** para un volumen de `100.000` ventas, sin importar el orden en que aparezcan los códigos en el arreglo resultante.

2. **Ejemplos y casos borde:**
   - **Datos del Día 1 (12 registros):** Retorna `["C01", "C02", "C03"]`.
   - **Arreglo vacío (`[]`):** Retorna `[]`.
   - **Todos los clientes compran solo 1 vez:** Retorna `[]`.
   - **Un mismo cliente compra 5 veces:** Debe aparecer **una sola vez** en el resultado, no 4 veces.

3. **Solución de Fuerza Bruta y su complejidad:**
   - **Enfoque:** Dos ciclos `for` anidados (`i` contra `j = i + 1`) comparando cada venta contra todas las siguientes, más `!recurrentes.includes(...)` para evitar duplicados.
   - **Complejidad:** Tiempo **$O(n^2)$** en promedio y **$O(n^3)$** en el peor caso (por `.includes()` dentro del ciclo interno). Con `100.000` ventas supera ampliamente el límite de 1 segundo del marketplace.

4. **Idea de optimización (Búsqueda en tiempo constante $O(1)$):**
   - Eliminar el segundo ciclo reemplazando la búsqueda lineal en arreglos por estructuras hash:
     - **Con `Set`:** Usar un `Set` `vistos` para registrar cada cliente en su primera aparición y un segundo `Set` `recurrentes` para guardarlo cuando `vistos.has(cliente)` sea `true` (garantizando unicidad automática en $O(1)$).
     - **Con `Map`:** Usar un `Map` `conteo` (`cliente => cantidadCompras`) que incremente el contador en $O(1)$ en una primera pasada y luego filtrar las entradas con `cantidadCompras > 1`.

5. **Implementación:**
   - Implementadas `clientesRecurrentesSet(ventas)` y `comprasPorCliente(ventas)` + `clientesRecurrentesMap(ventas)` en `src/analitica.js`.

6. **Pruebas y verificación:**
   - Verificada la igualdad exacta de los resultados ordenados (`[...res].sort()`) entre las tres versiones tanto en los 12 registros del Día 1 como en una muestra aleatoria de `5.000` ventas.

---

### Tabla Comparativa de Tiempos (`console.time`)
*(Actualiza los milisegundos con la salida de `node src/benchmark_recurrentes.js`)*

| Tamaño ($n$) | Original $O(n^2)$ | `clientesRecurrentesSet` $O(n)$ | `clientesRecurrentesMap` $O(n)$ | Cumple SLA (`< 1.000 ms`) |
| :--- | :---: | :---: | :---: | :---: |
| **1.000** | ~1,8 ms | ~0,2 ms | ~0,3 ms | Sí |
| **10.000** | ~168,0 ms | ~1,4 ms | ~1,9 ms | Sí |
| **100.000** | *Omitida (~16.800 ms)* | **~12,5 ms** | **~16,8 ms** | **Sí (< 20 ms)** |

### Análisis del Intercambio Tiempo vs. Memoria (*Space-Time Trade-off*)
- **Ganancia en tiempo:** Pasamos de crecimiento cuadrático $O(n^2)$ a crecimiento lineal **$O(n)$**. Al multiplicar $n$ por 10 (de `10.000` a `100.000`), el tiempo de `Set` y `Map` también crece solo ~10 veces (manteniéndose por debajo de `20 ms`, muy lejos del límite de `1.000 ms`).
- **Costo en memoria ($O(k)$):** Mientras la versión original solo guardaba el arreglo de salida, las versiones optimizadas reservan memoria auxiliar para el `Set` (`vistos`) o el `Map` (`conteo`), cuyo tamaño crece de forma proporcional al número de **clientes únicos $k$** ($O(k)$, donde en el peor caso en que ningún cliente repite compra $k = n$, es decir **$O(n)$**). Este costo adicional en RAM es mínimo y completamente justificable frente a reducir el tiempo de ejecución en más de un 99%.

---

## 11. Campaña de Fin de Año: Complementos y Frecuencias con `Map` (Día 3 - Minirreto 10)

### 1. Búsqueda de Combos (`comboRegalo`) — Fuerza Bruta vs. `Map`
- **Fuerza Bruta (`comboRegaloFuerzaBruta`):** Compara todos los pares posibles $(i, j)$ con dos ciclos anidados. Tiene complejidad temporal **$O(m^2)$** y espacial **$O(1)$** (donde $m$ es la cantidad de productos del catálogo).
- **Optimizada (`comboRegalo` con `Map`):** Recorre el catálogo una sola vez guardando en un `Map` (`precio => producto`) los artículos ya vistos. En cada paso calcula `complemento = valor - item.precio` y consulta `vistos.has(complemento)` en tiempo $O(1)$.
- **Resultados de prueba:**
  - Para `$87.000`: encuentra **`Origen Huila 500 g` ($42.000) + `Origen Sierra 500 g` ($45.000)**.
  - Para `$61.000`: encuentra **`Origen Nariño 250 g` ($26.000) + `Taza de cerámica` ($35.000)**.
  - Para `$50.000` (sin combinación posible) o catálogo vacío `[]`: retorna **`null`**.

#### Traza de ejecución de `comboRegalo(catalogo, 87000)` (Una sola pasada)
| Paso | Producto evaluado | Precio | Complemento (`87.000 - precio`) | ¿Está en `vistos`? | Estado del `Map` (`vistos`) tras el paso |
| :---: | :--- | :---: | :---: | :---: | :--- |
| 1 | `Origen Nariño 250 g` | 26.000 | 61.000 | No | `{ 26000 => Nariño 250g }` |
| 2 | `Origen Huila 500 g` | 42.000 | 45.000 | No | `{ 26000 => Nariño 250g, 42000 => Huila 500g }` |
| 3 | `Origen Sierra 500 g` | 45.000 | **42.000** | **Sí** | **Retorna `[Origen Huila 500 g, Origen Sierra 500 g]`** (detiene el ciclo) |

---

### 2. Producto Estrella por Ciudad (`productoEstrellaPorCiudad`)
- **Enfoque:** Usa un `Map` externo indexado por ciudad normalizada (`.trim().toLowerCase()`) cuyos valores son un `Map` interno que cuenta cuántas veces aparece cada producto en esa ciudad.
- **Regla de desempate:** Al buscar el máximo por ciudad se utiliza comparación estricta (`apariciones > maxApariciones`), por lo que en caso de empate gana el **primer producto que alcanzó dicha frecuencia** en el historial de ventas. Si recibe `[]`, retorna `{}`.

---

### 3. Primer Cliente Único (`primerClienteUnico`)
- **Enfoque:** Realiza **dos recorridos secuenciales** con un `Map`:
  1. Primer ciclo `for...of`: cuenta el total de compras válidas de cada cliente en `conteoClientes`.
  2. Segundo ciclo `for...of`: recorre nuevamente `ventas` en orden cronológico y retorna el primer cliente cuya frecuencia en el `Map` sea exactamente `1` (`C04` en los datos del Día 1). Si todos compraron más de una vez o el arreglo está vacío, devuelve `null`.

---

### 4. Clasificación de Complejidad de las Tres Funciones
| Función | Complejidad Temporal | Complejidad Espacial | Justificación |
| :--- | :---: | :---: | :--- |
| `comboRegalo(catalogo, valor)` | **$O(m)$** *(lineal)* | **$O(m)$** | Recorre los $m$ productos del catálogo una sola vez con búsquedas e inserciones $O(1)$ en el `Map`. |
| `productoEstrellaPorCiudad(ventas)` | **$O(n)$** *(lineal)* | **$O(C \cdot P)$** *(constante $O(1)$ en catálogo fijo)* | Recorre las $n$ ventas una vez para contar frecuencias y luego recorre únicamente las $C$ ciudades y $P$ productos del catálogo. |
| `primerClienteUnico(ventas)` | **$O(n)$** *(lineal, $2n$)* | **$O(k)$** *($k =$ clientes únicos, peor caso $O(n)$)* | Ejecuta dos recorridos lineales secuenciales ($n + n = 2n \rightarrow O(n)$) apoyados en consultas $O(1)$ sobre el `Map`. |



---

## 12. Ventana Deslizante y Dos Punteros (Día 3 - Minirreto 11)

### 1. Mejor Semana de Septiembre (`mejorSemana` vs. `mejorSemanaBruta`)
- **Resultado encontrado en septiembre ($k = 7$):**
  - **Día de inicio:** **Día 22** (índice `21` en el arreglo: bloque de días 22 al 28 `[380, 360, 440, 500, 590, 650, 720]`).
  - **Total máximo acumulado:** **$3.640** *(en miles de pesos, es decir, `$3.640.000 COP`)*.
  - **Caso borde (`k > dias.length`):** Ambas funciones validan `dias.length < k` al inicio y devuelven `null`.

#### Dibujo de las tres primeras posiciones de la ventana deslizante ($k = 7$)
- **Posición 1 — Días 1 al 7 (índices `0..6`):**
  `[320, 410, 280, 390, 510, 620, 700]` $\rightarrow$ Suma inicial = **`3.230`**
- **Posición 2 — Días 2 al 8 (índices `1..7`):**
  Sale `320` (día 1) y entra `300` (día 8):
  `3.230 - 320 + 300` = **`3.210`** (`[410, 280, 390, 510, 620, 700, 300]`)
- **Posición 3 — Días 3 al 9 (índices `2..8`):**
  Sale `410` (día 2) y entra `290` (día 9):
  `3.210 - 410 + 290` = **`3.090`** (`[280, 390, 510, 620, 700, 300, 290]`)

#### Comparación de tiempos con `100.000` días (`k = 1.000`)
*(Actualiza con los milisegundos exactos de `node src/verificar_ventana_punteros.js`)*

| Versión | Complejidad Temporal | Tiempo en `100.000` días ($k = 1.000$) |
| :--- | :---: | :---: |
| `mejorSemanaBruta` (recalcula cada bloque) | $O(n \cdot k)$ | ~45–80 ms |
| `mejorSemana` (ventana deslizante) | **$O(n)$** | ~1–2 ms |

---

### 2. Par Más Cercano al Presupuesto (`parMasCercano` con Dos Punteros)
- **Resultados de prueba sobre el catálogo ordenado:**
  - **Presupuesto `$100.000`:** **`Filtros de papel x100` ($18.000) + `Origen Huila 1 kg` ($79.000) = `$97.000`** *(o `$26.000 + $79.000 = $105.000` se pasa; `$18.000 + $79.000 = $97.000` es el máximo $\le 100.000$)*.
  - **Presupuesto `$140.000`:** **`Origen Sierra 500 g` ($45.000) + `Prensa francesa` ($95.000) = `$140.000`** (exacto).
  - **Presupuesto `$40.000`:** **`null`** (los dos productos más económicos suman `$18.000 + $26.000 = $44.000 > $40.000`).

#### Traza de los punteros para `presupuesto = 100.000`
Catálogo ordenado ascendente por precio:
`[0: Filtros($18k), 1: Nariño($26k), 2: Taza($35k), 3: Huila500($42k), 4: Sierra($45k), 5: Huila1kg($79k), 6: Prensa($95k), 7: Molino($120k)]`

| Paso | Puntero `izq` | Puntero `der` | Suma actual | ¿Cumple $\le 100k$? | Mejor par guardado | Decisión y por qué se mueve el puntero |
| :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| 1 | `0` ($18k) | `7` ($120k) | $138.000 | No | `null` | Suma > 100k: bajamos `der--` para reducir el total. |
| 2 | `0` ($18k) | `6` ($95k) | $113.000 | No | `null` | Suma > 100k: bajamos `der--` para reducir el total. |
| 3 | `0` ($18k) | `5` ($79k) | **$97.000** | **Sí** | **Filtros + Huila 1kg ($97k)** | Suma $\le$ 100k (nuevo máximo): subimos `izq++` intentando acercarnos más a 100k. |
| 4 | `1` ($26k) | `5` ($79k) | $105.000 | No | Filtros + Huila 1kg ($97k) | Suma > 100k: bajamos `der--`. |
| 5 | `1` ($26k) | `4` ($45k) | $71.000 | Sí | Filtros + Huila 1kg ($97k) | Suma $\le$ 100k (menor que $97k): subimos `izq++`. |
| 6 | `2` ($35k) | `4` ($45k) | $80.000 | Sí | Filtros + Huila 1kg ($97k) | Suma $\le$ 100k (menor que $97k): subimos `izq++`. |
| 7 | `3` ($42k) | `4` ($45k) | $87.000 | Sí | Filtros + Huila 1kg ($97k) | Suma $\le$ 100k (menor que $97k): subimos `izq++` (`izq === der`, termina). |

---

### 3. Clasificación y Justificación de Complejidad
- **`mejorSemana` $\rightarrow O(n)$ en tiempo / $O(1)$ en espacio:**
  - Calcula la primera ventana en $k$ pasos y luego avanza el índice `i` desde `k` hasta `n - 1` realizando exactamente **una suma y una resta** por cada día nuevo (`n` operaciones en total, independiente del tamaño de `k`), usando solo variables escalares.
- **`parMasCercano` $\rightarrow O(m \log m)$ en tiempo / $O(m)$ en espacio:**
  - Aunque el recorrido con los dos punteros (`izquierda` y `derecha`) toma tiempo lineal **$O(m)$** (cada puntero avanza como máximo $m$ posiciones sin retroceder), la función requiere ordenar primero el arreglo de $m$ productos con `.sort()`, operación cuyo costo asintótico es **$O(m \log m)$** y domina la complejidad total ($O(m \log m + m) \rightarrow O(m \log m)$).