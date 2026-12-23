"use strict";

/*
 * Práctica: consumo de una API REST con JavaScript.
 *
 * Flujo: clic -> mensaje de carga -> fetch -> revisar estado HTTP
 *        -> convertir JSON -> mostrar tarjetas (o un mensaje de error)
 */

// ---------- 1. Configuración ----------
const URL_API = "https://dummyjson.com/products";
const CANTIDAD_PRODUCTOS = 10; // La práctica pide un mínimo de 5
const ID_INEXISTENTE = 999999; // Se usa para provocar un 404

// ---------- 2. Referencias a los elementos del HTML ----------
const btnConsultar = document.getElementById("btnConsultar");
const btnError = document.getElementById("btnError");
const mensaje = document.getElementById("mensaje");
const listaProductos = document.getElementById("listaProductos");

// ---------- 3. Comunicación con la API ----------

/**
 * Envía una solicitud GET y devuelve la respuesta como objeto JavaScript.
 *
 * fetch solo falla por sí mismo si no hay comunicación con el servidor.
 * Un 404 o un 500 SÍ son respuestas, por eso hay que revisar "ok".
 *
 * @param {string} url - Endpoint que se va a consultar.
 * @returns {Promise<object>} Datos enviados por el servicio.
 * @throws {Error} Si el estado HTTP no está entre 200 y 299.
 */
async function solicitarDatos(url) {
  const respuesta = await fetch(url); // GET es el método por defecto

  if (!respuesta.ok) {
    const error = new Error(`Error HTTP ${respuesta.status}`);
    error.estado = respuesta.status; // Se guarda para elegir el mensaje
    throw error; // Salta directamente al catch
  }

  // El cuerpo llega como texto JSON; json() lo convierte en un objeto
  return respuesta.json();
}

// ---------- 4. Interfaz ----------

/**
 * Cambia el texto y el color del mensaje.
 *
 * @param {string} texto - Mensaje para el usuario.
 * @param {string} tipo - Clase CSS: "cargando", "exito" o "error".
 */
function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
}

/**
 * Crea la tarjeta de un producto.
 *
 * Se usa createElement y textContent en lugar de innerHTML: si la API
 * enviara etiquetas o scripts, se verían como texto y no se ejecutarían.
 *
 * @param {object} producto - Producto recibido de la API.
 * @returns {HTMLElement} Tarjeta lista para agregarse a la página.
 */
function crearTarjeta(producto) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  const imagen = document.createElement("img");
  imagen.src = producto.thumbnail;
  imagen.alt = producto.title;

  const nombre = document.createElement("h2");
  nombre.textContent = producto.title;

  const categoria = document.createElement("p");
  categoria.className = "categoria";
  categoria.textContent = `Categoría: ${producto.category}`;

  const precio = document.createElement("p");
  precio.className = "precio";
  precio.textContent = `$${producto.price.toFixed(2)}`; // Siempre 2 decimales

  tarjeta.append(imagen, nombre, categoria, precio);
  return tarjeta;
}

/**
 * Traduce un error técnico a un mensaje comprensible.
 *
 * @param {Error} error - Error capturado.
 * @returns {string} Texto para el usuario.
 */
function obtenerTextoError(error) {
  if (error.estado === 404) {
    return "El producto solicitado no existe (código 404).";
  }
  if (error.estado) {
    return `El servicio respondió con un error (código ${error.estado}). Intente más tarde.`;
  }
  // Sin estado HTTP: no hubo respuesta o esta no se pudo procesar
  return "No se pudo obtener la información. Revise su conexión e intente de nuevo.";
}

// ---------- 5. Proceso principal ----------

/**
 * Consulta un endpoint y controla los tres estados de la interfaz:
 * cargando, éxito y error.
 *
 * @param {string} url - Endpoint de una colección o de un producto.
 */
async function consultar(url) {
  listaProductos.replaceChildren(); // Borra los resultados anteriores
  mostrarMensaje("Cargando productos, espere un momento...", "cargando");
  btnConsultar.disabled = true; // Evita solicitudes repetidas
  btnError.disabled = true;

  try {
    const datos = await solicitarDatos(url);

    // Una colección trae el arreglo "products"; un detalle es un solo objeto
    const productos = datos.products ?? [datos];

    listaProductos.append(...productos.map(crearTarjeta));
    mostrarMensaje(`Se muestran ${productos.length} producto(s).`, "exito");
  } catch (error) {
    console.error(error); // Detalle técnico para el desarrollador
    mostrarMensaje(obtenerTextoError(error), "error");
  } finally {
    // Se ejecuta siempre, haya éxito o error
    btnConsultar.disabled = false;
    btnError.disabled = false;
  }
}

// ---------- 6. Eventos ----------
btnConsultar.addEventListener("click", () => {
  consultar(`${URL_API}?limit=${CANTIDAD_PRODUCTOS}`);
});

btnError.addEventListener("click", () => {
  consultar(`${URL_API}/${ID_INEXISTENTE}`);
});
