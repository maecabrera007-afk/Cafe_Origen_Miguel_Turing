const { catalogo } = require("./catalogo");
const {
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano,
} = require("./analitica");

const ventasDiarias = [
  320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
  480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
  710, 380, 360, 440, 500, 590, 650, 720, 400, 370,
];

console.log("=== 1. MEJOR SEMANA DE SEPTIEMBRE (k = 7) ===");
const resBrutaSep = mejorSemanaBruta(ventasDiarias, 7);
const resVentanaSep = mejorSemana(ventasDiarias, 7);

console.log("Fuerza Bruta     :", resBrutaSep);
console.log("Ventana Deslizante:", resVentanaSep);
console.log("Caso borde k > n :", mejorSemana(ventasDiarias, 35));

console.log("\n=== 2. RENDIMIENTO CON 100.000 DÍAS (k = 1.000) ===");
// Usamos k = 1.000 en 100.000 días para evidenciar la diferencia O(n * k) vs O(n)
const dias100k = Array.from({ length: 100000 }, () =>
  Math.floor(250 + Math.random() * 500)
);

console.time("Fuerza Bruta O(n*k)      [100k días, k=1000]");
const b100k = mejorSemanaBruta(dias100k, 1000);
console.timeEnd("Fuerza Bruta O(n*k)      [100k días, k=1000]");

console.time("Ventana Deslizante O(n)  [100k días, k=1000]");
const v100k = mejorSemana(dias100k, 1000);
console.timeEnd("Ventana Deslizante O(n)  [100k días, k=1000]");

console.log(
  "¿Coinciden en 100.000 días?:",
  b100k.total === v100k.total && b100k.diaInicio === v100k.diaInicio
);

console.log("\n=== 3. DOS PUNTEROS: PAR MÁS CERCANO AL PRESUPUESTO ===");
console.log("Presupuesto $100.000:", parMasCercano(catalogo, 100000));
console.log("Presupuesto $140.000:", parMasCercano(catalogo, 140000));
console.log("Presupuesto $40.000 :", parMasCercano(catalogo, 40000));