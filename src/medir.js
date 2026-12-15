const { generarVentas } = require("./generador");
const {
  primeraVentaInst,
  totalVendidoInst,
  ventaMayorInst,
  totalPorCiudadInst,
} = require("./analitica");

function medirOperaciones(fn, datos) {
  const contador = { visitas: 0, comparaciones: 0 };
  fn(datos, contador);
  return contador.visitas + contador.comparaciones;
}

const tamanos = [100, 1000, 10000, 100000];
const resultados = [];

for (const n of tamanos) {
  const muestra = generarVentas(n);

  resultados.push({
    n,
    "primeraVenta O(1)": medirOperaciones(primeraVentaInst, muestra),
    "totalVendido O(n)": medirOperaciones(totalVendidoInst, muestra),
    "ventaMayor O(n)": medirOperaciones(ventaMayorInst, muestra),
    "totalPorCiudad O(n)": medirOperaciones(totalPorCiudadInst, muestra),
  });
}

console.log("=== MEDICIÓN DE OPERACIONES (VISITAS + COMPARACIONES) ===");
console.table(resultados);