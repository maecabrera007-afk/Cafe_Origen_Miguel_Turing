const CIUDADES = ["Medellín", "Bogotá", "Cali", "Pereira"];

const CATALOGO = [
  { producto: "Origen Huila 500 g", precio: 42000 },
  { producto: "Origen Nariño 250 g", precio: 26000 },
  { producto: "Origen Sierra 500 g", precio: 45000 },
  { producto: "Prensa francesa", precio: 95000 },
  { producto: "Molino manual", precio: 120000 },
];

const FECHAS = [
  "2026-09-01",
  "2026-09-02",
  "2026-09-03",
  "2026-09-04",
  "2026-09-05",
  "2026-09-06",
];

function enteroAleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function elementoAleatorio(lista) {
  const indice = Math.floor(Math.random() * lista.length);
  return lista[indice];
}

function generarVentas(n) {
  const ventas = [];
  const maxClientes = Math.max(1, Math.floor(n / 3));

  for (let i = 1; i <= n; i++) {
    const numCliente = enteroAleatorio(1, maxClientes);
    const cliente = `C${String(numCliente).padStart(2, "0")}`;
    const itemCatalogo = elementoAleatorio(CATALOGO);
    const ciudad = elementoAleatorio(CIUDADES);
    const fecha = elementoAleatorio(FECHAS);
    const cantidad = enteroAleatorio(1, 5);

    ventas.push({
      id: i,
      fecha,
      cliente,
      producto: itemCatalogo.producto,
      ciudad,
      cantidad,
      precio: itemCatalogo.precio,
    });
  }

  return ventas;
}

module.exports = {
  generarVentas,
  generarVentasNo: generarVentas,
};