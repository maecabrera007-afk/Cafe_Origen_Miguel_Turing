const { ventas } = require("./datos");
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");

console.log("=== 1. VERIFICACIÓN CON DATOS DEL DÍA 1 (12 registros) ===");
console.log("Clientes recurrentes:", clientesRecurrentes(ventas));
// Debe imprimir: [ 'C01', 'C02', 'C03' ]

console.log("\n=== 2. MEDICIÓN DE TIEMPOS (CRECIMIENTO CUADRÁTICO) ===");
const tamanos = [1000, 2000, 4000, 8000, 16000];

for (const n of tamanos) {
  const muestra = generarVentas(n);
  const etiqueta = `n = ${n.toLocaleString("es-CO")}`;

  console.time(etiqueta);
  clientesRecurrentes(muestra);
  console.timeEnd(etiqueta);
}