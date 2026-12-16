/**
 * Motor de analítica de Café Origen v0.1
 */

function valorVenta(venta) {
  return venta.cantidad * venta.precio;
}

// ============================================================================
// MINIRRETO 2: Indicadores básicos con ciclos manuales (for ... of)
// ============================================================================

function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
    }
  }
  return total;
}

function totalUnidades(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      unidades += venta.cantidad;
    }
  }
  return unidades;
}

function ventaMayorValor(ventas) {
  let mayor = null;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
        mayor = venta;
      }
    }
  }
  return mayor;
}

function ventasDeCiudad(ventas, ciudad) {
  const resultado = [];
  const ciudadBuscada = ciudad.trim().toLowerCase();

  for (const venta of ventas) {
    if (venta.ciudad && venta.cantidad > 0) {
      if (venta.ciudad.trim().toLowerCase() === ciudadBuscada) {
        resultado.push(venta);
      }
    }
  }
  return resultado;
}

function promedioPorVenta(ventas) {
  let totalDinero = 0;
  let ventasValidasCount = 0;

  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      totalDinero += valorVenta(venta);
      ventasValidasCount++;
    }
  }

  if (ventasValidasCount === 0) {
    return 0;
  }

  return totalDinero / ventasValidasCount;
}

// ============================================================================
// MINIRRETO 3: Métodos de arreglo (.filter, .map, .reduce, .sort) y Top K
// ============================================================================

function ventasValidas(ventas) {
  return ventas.filter((venta) => venta.cantidad > 0);
}

function resumenVentas(ventas) {
  return ventasValidas(ventas).map((venta) => ({
    id: venta.id,
    producto: venta.producto,
    ciudad: venta.ciudad.trim().toLowerCase(),
    total: valorVenta(venta),
  }));
}

function totalPorCiudad(ventas) {
  return ventasValidas(ventas).reduce((diccionario, venta) => {
    const ciudadNorm = venta.ciudad.trim().toLowerCase();
    diccionario[ciudadNorm] = (diccionario[ciudadNorm] || 0) + valorVenta(venta);
    return diccionario;
  }, {});
}

function unidadesPorProducto(ventas) {
  return ventasValidas(ventas).reduce((diccionario, venta) => {
    const nombreProducto = venta.producto.trim();
    diccionario[nombreProducto] = (diccionario[nombreProducto] || 0) + venta.cantidad;
    return diccionario;
  }, {});
}

function topProductosPorValor(ventas, k) {
  const recaudoPorProducto = ventasValidas(ventas).reduce((diccionario, venta) => {
    const nombreProducto = venta.producto.trim();
    diccionario[nombreProducto] = (diccionario[nombreProducto] || 0) + valorVenta(venta);
    return diccionario;
  }, {});

  return Object.entries(recaudoPorProducto)
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([producto]) => producto);
}

// ============================================================================
// MINIRRETO 4: Funciones auxiliares para el reporte
// ============================================================================

function ventasDelDia(ventas, fecha) {
  return ventasValidas(ventas).filter((venta) => venta.fecha === fecha);
}



// ============================================================================
// MINIRRETO 5: Funciones instrumentadas para medición de complejidad
// ============================================================================

function primeraVentaInst(ventas, contador) {
  if (ventas.length === 0) return null;
  contador.visitas++;
  return ventas[0];
}

function totalVendidoInst(ventas, contador) {
  let total = 0;
  for (const venta of ventas) {
    contador.visitas++;
    contador.comparaciones++;
    if (venta.cantidad > 0) {
      total += venta.cantidad * venta.precio;
    }
  }
  return total;
}

function ventaMayorInst(ventas, contador) {
  let mayor = null;
  for (const venta of ventas) {
    contador.visitas++;
    contador.comparaciones++;
    if (venta.cantidad > 0) {
      contador.comparaciones++;
      if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
        mayor = venta;
      }
    }
  }
  return mayor;
}

function totalPorCiudadInst(ventas, contador) {
  return ventas
    .filter((venta) => {
      contador.visitas++;
      contador.comparaciones++;
      return venta.cantidad > 0;
    })
    .reduce((diccionario, venta) => {
      contador.visitas++;
      const ciudadNorm = venta.ciudad.trim().toLowerCase();
      diccionario[ciudadNorm] = (diccionario[ciudadNorm] || 0) + valorVenta(venta);
      return diccionario;
    }, {});
}


// ============================================================================
// MINIRRETO 6: Diagnóstico de complejidad cuadrática O(n^2)
// ============================================================================

function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (
        ventas[i].cliente === ventas[j].cliente &&
        !recurrentes.includes(ventas[i].cliente)
      ) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }
  return recurrentes;
}
// ============================================================================
// MINIRRETO 7: Complejidad espacial y recorrido único vs. cadena de métodos
// ============================================================================


function totalCiudadCadena(ventas, ciudad) {
  const ciudadBuscada = ciudad.trim().toLowerCase();

  return ventas
    .map((venta) => ({
      ...venta,
      ciudadNormalizada: venta.ciudad ? venta.ciudad.trim().toLowerCase() : "",
    }))
    .filter((venta) => venta.cantidad > 0 && venta.ciudadNormalizada === ciudadBuscada)
    .map((venta) => venta.cantidad * venta.precio)
    .reduce((acumulador, valor) => acumulador + valor, 0);
}


function totalCiudadUnaPasada(ventas, ciudad) {
  const ciudadBuscada = ciudad.trim().toLowerCase();
  let total = 0;

  for (const venta of ventas) {
    if (
      venta.cantidad > 0 &&
      venta.ciudad &&
      venta.ciudad.trim().toLowerCase() === ciudadBuscada
    ) {
      total += venta.cantidad * venta.precio;
    }
  }

  return total;
}

// ============================================================================
// MINIRRETO 9: Optimización de clientes recurrentes con Set y Map
// ============================================================================


function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();

  for (const venta of ventas) {
    if (venta.cantidad > 0 && venta.cliente) {
      if (vistos.has(venta.cliente)) {
        recurrentes.add(venta.cliente);
      } else {
        vistos.add(venta.cliente);
      }
    }
  }

  return Array.from(recurrentes);
}


function comprasPorCliente(ventas) {
  const conteo = new Map();

  for (const venta of ventas) {
    if (venta.cantidad > 0 && venta.cliente) {
      const comprasActuales = conteo.get(venta.cliente) || 0;
      conteo.set(venta.cliente, comprasActuales + 1);
    }
  }

  return conteo;
}


function clientesRecurrentesMap(ventas) {
  const mapaCompras = comprasPorCliente(ventas);
  const recurrentes = [];

  for (const [cliente, cantidadCompras] of mapaCompras.entries()) {
    if (cantidadCompras > 1) {
      recurrentes.push(cliente);
    }
  }

  return recurrentes;
}
// ============================================================================
// MINIRRETO 10 : Complementos (Two-Sum) y Frecuencias con Map
// ============================================================================

/**
 * 1A. Fuerza bruta para encontrar dos productos distintos que sumen `valor`.
 * Complejidad Temporal: O(m^2) | Complejidad Espacial: O(1)
 */
function comboRegaloFuerzaBruta(catalogo, valor) {
  if (!Array.isArray(catalogo) || catalogo.length < 2) return null;

  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      if (catalogo[i].precio + catalogo[j].precio === valor) {
        return [catalogo[i], catalogo[j]];
      }
    }
  }

  return null;
}

/**
 * 1B. Versión optimizada en una sola pasada usando un Map de precios vistos.
 * Complejidad Temporal: O(m) | Complejidad Espacial: O(m) (m = tamaño del catálogo)
 */
function comboRegalo(catalogo, valor) {
  if (!Array.isArray(catalogo) || catalogo.length < 2) return null;

  const vistos = new Map(); // precio -> objeto producto

  for (const item of catalogo) {
    const complemento = valor - item.precio;

    if (vistos.has(complemento)) {
      return [vistos.get(complemento), item];
    }

    // Guarda el precio actual si aún no existe (garantiza dos productos distintos)
    if (!vistos.has(item.precio)) {
      vistos.set(item.precio, item);
    }
  }

  return null;
}

/**
 * 2. Identifica el producto más frecuente (por número de apariciones) en cada ciudad.
 * Regla de desempate: conserva el primer producto que alcanzó la frecuencia máxima
 * (comparación estricta `>`), evitando sobrescribir por empates posteriores.
 * Complejidad Temporal: O(n) | Complejidad Espacial: O(C * P) -> O(1) con catálogo fijo
 */
function productoEstrellaPorCiudad(ventas) {
  if (!Array.isArray(ventas) || ventas.length === 0) return {};

  // Map<ciudadNormalizada, Map<producto, apariciones>>
  const frecuenciasPorCiudad = new Map();

  for (const venta of ventas) {
    if (venta.cantidad > 0 && venta.ciudad && venta.producto) {
      const ciudadNorm = venta.ciudad.trim().toLowerCase();

      if (!frecuenciasPorCiudad.has(ciudadNorm)) {
        frecuenciasPorCiudad.set(ciudadNorm, new Map());
      }

      const conteoProductos = frecuenciasPorCiudad.get(ciudadNorm);
      const actual = conteoProductos.get(venta.producto) || 0;
      conteoProductos.set(venta.producto, actual + 1);
    }
  }

  const estrellaPorCiudad = {};

  for (const [ciudad, mapaProductos] of frecuenciasPorCiudad.entries()) {
    let productoEstrella = null;
    let maxApariciones = 0;

    for (const [producto, apariciones] of mapaProductos.entries()) {
      // Uso estricto `>`: en caso de empate gana el primero que apareció en el historial
      if (apariciones > maxApariciones) {
        maxApariciones = apariciones;
        productoEstrella = producto;
      }
    }

    estrellaPorCiudad[ciudad] = {
      producto: productoEstrella,
      apariciones: maxApariciones,
    };
  }

  return estrellaPorCiudad;
}

/**
 * 3. Retorna el primer cliente (en orden cronológico de `ventas`) que aparece
 * exactamente una vez en todo el historial válido.
 * Usa dos recorridos secuenciales y un Map.
 * Complejidad Temporal: O(2n) -> O(n) | Complejidad Espacial: O(k) (k = clientes únicos)
 */
function primerClienteUnico(ventas) {
  if (!Array.isArray(ventas) || ventas.length === 0) return null;

  const conteoClientes = new Map();

  // Primer recorrido: contar apariciones de cada cliente
  for (const venta of ventas) {
    if (venta.cantidad > 0 && venta.cliente) {
      const actual = conteoClientes.get(venta.cliente) || 0;
      conteoClientes.set(venta.cliente, actual + 1);
    }
  }

  // Segundo recorrido: devolver el primero con frecuencia === 1 en el orden original
  for (const venta of ventas) {
    if (
      venta.cantidad > 0 &&
      venta.cliente &&
      conteoClientes.get(venta.cliente) === 1
    ) {
      return venta.cliente;
    }
  }

  return null;
}
module.exports = {
  valorVenta,
  totalVendido,
  totalUnidades,
  ventaMayorValor,
  ventasDeCiudad,
  promedioPorVenta,
  ventasValidas,
  resumenVentas,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
  primeraVentaInst,
  totalVendidoInst,
  ventaMayorInst,
  totalPorCiudadInst,
  clientesRecurrentes,
  totalCiudadCadena,
  totalCiudadUnaPasada,
};