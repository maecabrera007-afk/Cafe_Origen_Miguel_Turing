// ============================================================================
// MINIRRETO 1: Utilidades base y validación de registros
// ============================================================================
const primeraVenta = (ventas) => (ventas.length > 0 ? ventas[0] : null);

const valorVenta = (venta) => venta.cantidad * venta.precio;

const esVentaValida = (venta) =>
  venta &&
  typeof venta.cantidad === "number" &&
  venta.cantidad > 0 &&
  typeof venta.precio === "number" &&
  venta.precio >= 0;

// ============================================================================
// MINIRRETO 2: Indicadores básicos con ciclos manuales (for ... of)
// ============================================================================
function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    if (esVentaValida(venta)) {
      total += valorVenta(venta);
    }
  }
  return total;
}

function totalUnidades(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    if (esVentaValida(venta)) {
      unidades += venta.cantidad;
    }
  }
  return unidades;
}

function ventaMayorValor(ventas) {
  let mayor = null;
  for (const venta of ventas) {
    if (esVentaValida(venta)) {
      if (!mayor || valorVenta(venta) > valorVenta(mayor)) {
        mayor = venta;
      }
    }
  }
  return mayor;
}

function ventasDeCiudad(ventas, ciudad) {
  const objetivo = ciudad.trim().toLowerCase();
  const resultado = [];
  for (const venta of ventas) {
    if (
      esVentaValida(venta) &&
      typeof venta.ciudad === "string" &&
      venta.ciudad.trim().toLowerCase() === objetivo
    ) {
      resultado.push(venta);
    }
  }
  return resultado;
}

function promedioPorVenta(ventas) {
  let totalDinero = 0;
  let validas = 0;
  for (const venta of ventas) {
    if (esVentaValida(venta)) {
      totalDinero += valorVenta(venta);
      validas++;
    }
  }
  if (validas === 0) return 0;
  return totalDinero / validas;
}

// ============================================================================
// MINIRRETOS 3 Y 4: Transformación declarativa, agrupaciones y casos borde
// ============================================================================
function ventasDelDia(ventas, fecha) {
  return ventas.filter((v) => esVentaValida(v) && v.fecha === fecha);
}

function ventasValidas(ventas) {
  return ventas.filter(esVentaValida);
}

function resumenVentas(ventas) {
  return ventas.filter(esVentaValida).map((v) => ({
    id: v.id,
    producto: v.producto,
    ciudad: v.ciudad.trim().toLowerCase(),
    total: valorVenta(v),
  }));
}

function totalPorCiudad(ventas) {
  return ventas.filter(esVentaValida).reduce((acc, v) => {
    const ciudadNorm = v.ciudad.trim().toLowerCase();
    acc[ciudadNorm] = (acc[ciudadNorm] || 0) + valorVenta(v);
    return acc;
  }, {});
}

function unidadesPorProducto(ventas) {
  return ventas.filter(esVentaValida).reduce((acc, v) => {
    const prod = v.producto.trim();
    acc[prod] = (acc[prod] || 0) + v.cantidad;
    return acc;
  }, {});
}

function topProductosPorValor(ventas, k = 3) {
  const porProducto = ventas.filter(esVentaValida).reduce((acc, v) => {
    const prod = v.producto.trim();
    acc[prod] = (acc[prod] || 0) + valorVenta(v);
    return acc;
  }, {});

  return Object.entries(porProducto)
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map((entrada) => entrada[0]);
}

// ============================================================================
// MINIRRETO 6: Diagnóstico de cuello de botella O(n^2) (v0.1 de referencia)
// ============================================================================
function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    if (!esVentaValida(ventas[i])) continue;
    for (let j = i + 1; j < ventas.length; j++) {
      if (!esVentaValida(ventas[j])) continue;
      if (ventas[i].cliente === ventas[j].cliente) {
        if (!recurrentes.includes(ventas[i].cliente)) {
          recurrentes.push(ventas[i].cliente);
        }
        break;
      }
    }
  }
  return recurrentes;
}

// ============================================================================
// MINIRRETO 7: Optimización espacial O(1) vs. cadena de métodos O(n)
// ============================================================================
function totalCiudadCadena(ventas, ciudad) {
  const objetivo = ciudad.trim().toLowerCase();
  return ventas
    .map((v) => ({ ...v, ciudadNorm: v.ciudad.trim().toLowerCase() }))
    .filter((v) => esVentaValida(v) && v.ciudadNorm === objetivo)
    .map((v) => valorVenta(v))
    .reduce((acc, val) => acc + val, 0);
}

function totalCiudadUnaPasada(ventas, ciudad) {
  const objetivo = ciudad.trim().toLowerCase();
  let total = 0;
  for (const venta of ventas) {
    if (
      esVentaValida(venta) &&
      typeof venta.ciudad === "string" &&
      venta.ciudad.trim().toLowerCase() === objetivo
    ) {
      total += valorVenta(venta);
    }
  }
  return total;
}

// ============================================================================
// MINIRRETO 9: Clientes recurrentes en tiempo lineal O(n) con Set y Map
// ============================================================================
function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();

  for (const venta of ventas) {
    if (!esVentaValida(venta) || !venta.cliente) continue;
    if (vistos.has(venta.cliente)) {
      recurrentes.add(venta.cliente);
    } else {
      vistos.add(venta.cliente);
    }
  }

  return Array.from(recurrentes);
}

function comprasPorCliente(ventas) {
  const conteo = new Map();
  for (const venta of ventas) {
    if (!esVentaValida(venta) || !venta.cliente) continue;
    conteo.set(venta.cliente, (conteo.get(venta.cliente) || 0) + 1);
  }
  return conteo;
}

function clientesRecurrentesMap(ventas) {
  const conteo = comprasPorCliente(ventas);
  const recurrentes = [];
  for (const [cliente, cantidad] of conteo.entries()) {
    if (cantidad > 1) {
      recurrentes.push(cliente);
    }
  }
  return recurrentes;
}

// ============================================================================
// MINIRRETO 10: Complementos (Two-Sum) y frecuencias con Map
// ============================================================================
function comboRegaloFuerzaBruta(catalogo, valor) {
  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      if (catalogo[i].precio + catalogo[j].precio === valor) {
        return [catalogo[i], catalogo[j]];
      }
    }
  }
  return null;
}

function comboRegalo(catalogo, valor) {
  const vistos = new Map();
  for (const item of catalogo) {
    const complemento = valor - item.precio;
    if (vistos.has(complemento)) {
      return [vistos.get(complemento), item];
    }
    vistos.set(item.precio, item);
  }
  return null;
}

function productoEstrellaPorCiudad(ventas) {
  const conteoPorCiudad = new Map();

  for (const venta of ventas) {
    if (!esVentaValida(venta) || !venta.ciudad || !venta.producto) continue;
    const ciudadNorm = venta.ciudad.trim().toLowerCase();
    const producto = venta.producto.trim();

    if (!conteoPorCiudad.has(ciudadNorm)) {
      conteoPorCiudad.set(ciudadNorm, new Map());
    }
    const conteoProductos = conteoPorCiudad.get(ciudadNorm);
    conteoProductos.set(producto, (conteoProductos.get(producto) || 0) + 1);
  }

  const resultado = {};
  for (const [ciudad, productosMap] of conteoPorCiudad.entries()) {
    let estrella = null;
    let maxApariciones = 0;

    for (const [producto, apariciones] of productosMap.entries()) {
      if (apariciones > maxApariciones) {
        maxApariciones = apariciones;
        estrella = producto;
      }
    }

    if (estrella) {
      resultado[ciudad] = { producto: estrella, apariciones: maxApariciones };
    }
  }

  return resultado;
}

function primerClienteUnico(ventas) {
  const conteo = comprasPorCliente(ventas);
  for (const venta of ventas) {
    if (!esVentaValida(venta) || !venta.cliente) continue;
    if (conteo.get(venta.cliente) === 1) {
      return venta.cliente;
    }
  }
  return null;
}

// ============================================================================
// MINIRRETO 11: Ventana deslizante (Sliding Window) y Dos punteros (Two Pointers)
// ============================================================================
function mejorSemanaBruta(dias, k = 7) {
  if (!Array.isArray(dias) || dias.length < k || k <= 0) return null;
  let maxSuma = -Infinity;
  let indiceInicio = 0;

  for (let i = 0; i <= dias.length - k; i++) {
    let sumaActual = 0;
    for (let j = i; j < i + k; j++) {
      sumaActual += dias[j];
    }
    if (sumaActual > maxSuma) {
      maxSuma = sumaActual;
      indiceInicio = i;
    }
  }

  return { diaInicio: indiceInicio + 1, total: maxSuma };
}

function mejorSemana(dias, k = 7) {
  if (!Array.isArray(dias) || dias.length < k || k <= 0) return null;

  let sumaVentana = 0;
  for (let i = 0; i < k; i++) {
    sumaVentana += dias[i];
  }

  let maxSuma = sumaVentana;
  let indiceInicio = 0;

  for (let i = k; i < dias.length; i++) {
    sumaVentana += dias[i] - dias[i - k];
    if (sumaVentana > maxSuma) {
      maxSuma = sumaVentana;
      indiceInicio = i - k + 1;
    }
  }

  return { diaInicio: indiceInicio + 1, total: maxSuma };
}

function parMasCercano(catalogo, presupuesto) {
  if (!Array.isArray(catalogo) || catalogo.length < 2) return null;

  const ordenados = [...catalogo].sort((a, b) => a.precio - b.precio);
  let izquierda = 0;
  let derecha = ordenados.length - 1;
  let mejorPar = null;
  let mejorSuma = -1;

  while (izquierda < derecha) {
    const suma = ordenados[izquierda].precio + ordenados[derecha].precio;

    if (suma <= presupuesto) {
      if (suma > mejorSuma) {
        mejorSuma = suma;
        mejorPar = {
          productos: [ordenados[izquierda], ordenados[derecha]],
          total: suma,
        };
      }
      izquierda++;
    } else {
      derecha--;
    }
  }

  return mejorPar;
}

// ============================================================================
// EXPORTACIONES DEL MOTOR DE ANALÍTICA v1.0
// ============================================================================
module.exports = {
  primeraVenta,
  valorVenta,
  totalVendido,
  totalUnidades,
  ventaMayorValor,
  promedioPorVenta,
  ventasDeCiudad,
  ventasDelDia,
  ventasValidas,
  resumenVentas,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  clientesRecurrentes,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap,
  comboRegaloFuerzaBruta,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano,
};