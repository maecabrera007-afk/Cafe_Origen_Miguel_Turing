const { ventas } = require("./datos");
const { catalogo } = require("./catalogo");
const {
  comboRegaloFuerzaBruta,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
} = require("./analitica");

console.log("=== 1. COMBOS DE TARJETA REGALO ===");
console.log("Tarjeta $87.000 (Fuerza Bruta):", comboRegaloFuerzaBruta(catalogo, 87000));
console.log("Tarjeta $87.000 (Map O(m))   :", comboRegalo(catalogo, 87000));
console.log("Tarjeta $61.000 (26k + 35k)  :", comboRegalo(catalogo, 61000));
console.log("Tarjeta $50.000 (Sin combo)  :", comboRegalo(catalogo, 50000));
console.log("Catálogo vacío ([])          :", comboRegalo([], 87000));

console.log("\n=== 2. PRODUCTO ESTRELLA POR CIUDAD (DÍA 1) ===");
console.log(productoEstrellaPorCiudad(ventas));
console.log("Caso borde arreglo vacío ([]):", productoEstrellaPorCiudad([]));

console.log("\n=== 3. PRIMER CLIENTE ÚNICO DE LA TEMPORADA ===");
console.log("Datos Día 1 (debe ser C04)   :", primerClienteUnico(ventas));
console.log("Caso borde arreglo vacío ([]):", primerClienteUnico([]));