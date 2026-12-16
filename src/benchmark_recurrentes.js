const { ventas } = require("./datos");
const { generarVentas } = require("./generador");
const {
  clientesRecurrentes,
  clientesRecurrentesSet,
  clientesRecurrentesMap,
} = require("./analitica");

function sonIgualesOrdenados(arr1, arr2) {
  if (arr1.length !== arr2.length) return false;
  const orden1 = [...arr1].sort();
  const orden2 = [...arr2].sort();
  return orden1.every((valor, idx) => valor === orden2[idx]);
}

console.log("=== 1. VERIFICACIÓN DE EQUIVALENCIA (DATOS DÍA 1) ===");
const resOrigDia1 = clientesRecurrentes(ventas);
const resSetDia1 = clientesRecurrentesSet(ventas);
const resMapDia1 = clientesRecurrentesMap(ventas);

console.log("Original :", [...resOrigDia1].sort());
console.log("Set      :", [...resSetDia1].sort());
console.log("Map      :", [...resMapDia1].sort());
console.log(
  "¿Coinciden las 3 en Día 1?:",
  sonIgualesOrdenados(resOrigDia1, resSetDia1) &&
    sonIgualesOrdenados(resOrigDia1, resMapDia1)
);

console.log("\n=== 2. VERIFICACIÓN DE EQUIVALENCIA (5.000 VENTAS) ===");
const muestra5k = generarVentas(5000);
const resOrig5k = clientesRecurrentes(muestra5k);
const resSet5k = clientesRecurrentesSet(muestra5k);
const resMap5k = clientesRecurrentesMap(muestra5k);

console.log(`Total recurrentes encontrados: ${resSet5k.length}`);
console.log(
  "¿Coinciden las 3 en 5.000 ventas?:",
  sonIgualesOrdenados(resOrig5k, resSet5k) &&
    sonIgualesOrdenados(resOrig5k, resMap5k)
);

console.log("\n=== 3. BENCHMARK DE TIEMPOS (1.000, 10.000 y 100.000 VENTAS) ===");
const tamanos = [1000, 10000, 100000];

for (const n of tamanos) {
  const muestra = generarVentas(n);
  console.log(`\n--- Tamaño n = ${n.toLocaleString("es-CO")} ---`);

  if (n <= 10000) {
    console.time(`Original O(n^2) [${n}]`);
    clientesRecurrentes(muestra);
    console.timeEnd(`Original O(n^2) [${n}]`);
  } else {
    console.log(`Original O(n^2) [${n}]: Omitida (proyección > 16 segundos)`);
  }

  console.time(`Set O(n)        [${n}]`);
  clientesRecurrentesSet(muestra);
  console.timeEnd(`Set O(n)        [${n}]`);

  console.time(`Map O(n)        [${n}]`);
  clientesRecurrentesMap(muestra);
  console.timeEnd(`Map O(n)        [${n}]`);
}