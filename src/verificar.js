const { ventas } = require("./datos");
const {
  totalVendido,
  totalVendidoM,
  unidadesVendidas,
  unidadesVendidasM,
  ventasPorCiudad,
  ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
} = require("./analitica");

function verificarPar(nombre, valorCiclo, valorMetodo) {
  const estado = valorCiclo === valorMetodo ? "OK" : "DIFERENTE";
  console.log(`${nombre}: Ciclo = ${valorCiclo} | Método = ${valorMetodo} -> ${estado}`);
}

console.log("=== VERIFICACIÓN CICLO VS MÉTODOS ===");
verificarPar("Total Vendido", totalVendido(ventas), totalVendidoM(ventas));
verificarPar("Unidades Vendidas", unidadesVendidas(ventas), unidadesVendidasM(ventas));
verificarPar("Ventas Medellín", ventasPorCiudad(ventas, "Medellín"), ventasPorCiudadM(ventas, "Medellín"));
verificarPar("Ventas Bogotá", ventasPorCiudad(ventas, "Bogotá"), ventasPorCiudadM(ventas, "Bogotá"));

console.log("\n=== AGRUPACIONES Y RANKING ===");
console.log("Total por ciudad:", totalPorCiudad(ventas));
console.log("Unidades por producto:", unidadesPorProducto(ventas));
console.log("Top 3 productos por valor:", topProductosPorValor(ventas, 3));

const { generarVentas } = require("./generador");
const { totalCiudadCadena, totalCiudadUnaPasada } = require("./analitica");

const muestra10k = generarVentas(10000);
const ciudadPrueba = "Medellín";

const resultadoCadena = totalCiudadCadena(muestra10k, ciudadPrueba);
const resultadoUnaPasada = totalCiudadUnaPasada(muestra10k, ciudadPrueba);

console.log("=== VERIFICACIÓN CON 10.000 VENTAS (MINIRRETO 7) ===");
console.log(`Ciudad consultada        : ${ciudadPrueba}`);
console.log(`Resultado Cadena (4x)    : $${resultadoCadena.toLocaleString("es-CO")}`);
console.log(`Resultado Una Pasada (1x): $${resultadoUnaPasada.toLocaleString("es-CO")}`);
console.log(
  `¿Son exactamente iguales?: ${resultadoCadena === resultadoUnaPasada ? "SÍ (OK)" : "NO (ERROR)"}`
);