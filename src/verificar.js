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