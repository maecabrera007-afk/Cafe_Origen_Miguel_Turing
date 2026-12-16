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