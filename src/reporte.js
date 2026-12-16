const { ventas: ventasDia1 } = require("./datos");
const { generarVentas } = require("./generador");
const { catalogo } = require("./catalogo");
const {
  totalVendido,
  totalUnidades,
  ventaMayorValor,
  promedioPorVenta,
  totalPorCiudad,
  totalCiudadUnaPasada,
  topProductosPorValor,
  ventasDelDia,
  clientesRecurrentesSet,
  productoEstrellaPorCiudad,
  comboRegalo,
  primerClienteUnico,
  mejorSemana,
  parMasCercano,
} = require("./analitica");

const argCantidad = Number(process.argv[2]);
const usandoGenerador = Number.isInteger(argCantidad) && argCantidad > 0;
const datosReporte = usandoGenerador ? generarVentas(argCantidad) : ventasDia1;

const ventasDiariasSeptiembre = [
  320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
  480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
  710, 380, 360, 440, 500, 590, 650, 720, 400, 370,
];

const formatoCOP = (valor) => `$${Math.round(valor).toLocaleString("es-CO")}`;

console.time("Tiempo total del reporte v1.0");

console.log("==================================================================");
console.log("          MOTOR DE ANALÍTICA — CAFÉ ORIGEN v1.0                   ");
console.log("==================================================================");
console.log(
  `Fuente de datos : ${
    usandoGenerador
      ? `Generador sintético (${datosReporte.length.toLocaleString("es-CO")} ventas)`
      : `Historial base Día 1 (${datosReporte.length} registros)`
  }`
);

console.log("\n--- 1. INDICADORES GENERALES ---");
console.log(`Total vendido         : ${formatoCOP(totalVendido(datosReporte))}`);
console.log(`Total unidades        : ${totalUnidades(datosReporte).toLocaleString("es-CO")} uds.`);
console.log(`Promedio por venta    : ${formatoCOP(promedioPorVenta(datosReporte))}`);
const mayor = ventaMayorValor(datosReporte);
if (mayor) {
  console.log(
    `Venta de mayor valor  : ID #${mayor.id} | ${mayor.producto} (${formatoCOP(
      mayor.cantidad * mayor.precio
    )})`
  );
}
console.log(
  `Promedio día sin datos: ${formatoCOP(
    promedioPorVenta(ventasDelDia(datosReporte, "2099-12-31"))
  )}`
);

console.log("\n--- 2. VENTAS POR CIUDAD Y TOP PRODUCTOS ---");
const porCiudad = totalPorCiudad(datosReporte);
for (const [ciudad, total] of Object.entries(porCiudad)) {
  console.log(`- ${ciudad.padEnd(12)} : ${formatoCOP(total)}`);
}
console.log(
  `Verificación Medellín (1 pasada O(1) espacio): ${formatoCOP(
    totalCiudadUnaPasada(datosReporte, "Medellín")
  )}`
);
console.log(
  `Top 3 productos por ingreso: ${topProductosPorValor(datosReporte, 3).join(", ")}`
);

console.log("\n--- 3. CLIENTES RECURRENTES (O(n) con Set) ---");
const recurrentes = clientesRecurrentesSet(datosReporte);
console.log(`Total clientes recurrentes : ${recurrentes.length}`);
console.log(
  `Muestra de códigos         : ${recurrentes.slice(0, 10).join(", ")}${
    recurrentes.length > 10 ? " ..." : ""
  }`
);

console.log("\n--- 4. PRODUCTO ESTRELLA POR CIUDAD ---");
const estrellas = productoEstrellaPorCiudad(datosReporte);
for (const [ciudad, info] of Object.entries(estrellas)) {
  console.log(
    `- ${ciudad.padEnd(12)} : ${info.producto} (${info.apariciones.toLocaleString(
      "es-CO"
    )} apariciones)`
  );
}

console.log("\n--- 5. RECOMENDACIONES COMERCIALES ---");
const combo87k = comboRegalo(catalogo, 87000);
console.log(
  `Combo tarjeta $87.000   : ${
    combo87k
      ? `${combo87k[0].producto} +${combo87k[1].producto}`
      : "Sin combinación"
  }`
);

const clienteCupon = primerClienteUnico(datosReporte);
console.log(
  `Cliente para cupón (1x) : ${clienteCupon || "Todos compraron más de una vez"}`
);

