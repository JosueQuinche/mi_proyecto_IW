"use strict"; // Modo estricto: JavaScript avisa de errores que normalmente ignoraría

/*
 * Práctica: consumo de una API REST con JavaScript.
 *
 * Flujo: clic -> mensaje de carga -> fetch -> revisar estado HTTP
 *        -> convertir JSON -> mostrar tarjetas (o un mensaje de error)
 */

// ---------- 1. Configuración ----------
// Valores fijos que se usan en el resto del código
const URL_API = "https://dummyjson.com/products"; // Dirección de la API
const CANTIDAD_PRODUCTOS = 10; // Productos que se piden (la práctica exige mínimo 5)
const ID_INEXISTENTE = 999999; // Id que no existe, sirve para provocar un 404

// ---------- 2. Referencias a los elementos del HTML ----------
// getElementById busca en index.html el elemento que tiene ese id
const btnConsultar = document.getElementById("btnConsultar"); // Botón "Consultar productos"
const btnError = document.getElementById("btnError"); // Botón "Probar producto inexistente"
const mensaje = document.getElementById("mensaje"); // Párrafo donde se muestran los avisos
const listaProductos = document.getElementById("listaProductos"); // Sección donde van las tarjetas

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
async function solicitarDatos(url) { // async permite usar await dentro de la función
  // fetch envía la solicitud (GET por defecto) y await espera la respuesta
  const respuesta = await fetch(url);

  // ok es true con estados de 200 a 299; el signo ! significa "si NO salió bien"
  if (!respuesta.ok) {
    const error = new Error(`Error HTTP ${respuesta.status}`); // Crea el error con el código
    error.estado = respuesta.status; // Guarda el código (ej. 404) para elegir el mensaje
    throw error; // Lanza el error: se corta aquí y pasa al catch de consultar()
  }

  // La respuesta llega como texto JSON; json() la convierte en un objeto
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
  mensaje.textContent = texto; // Cambia el texto del párrafo
  mensaje.className = `mensaje ${tipo}`; // Cambia la clase CSS, que define el color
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
  // Contenedor de la tarjeta: <article class="tarjeta">
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  // Imagen del producto
  const imagen = document.createElement("img");
  imagen.src = producto.thumbnail; // Dirección de la imagen que envía la API
  imagen.alt = producto.title; // Texto alternativo si la imagen no carga

  // Nombre del producto
  const nombre = document.createElement("h2");
  nombre.textContent = producto.title;

  // Categoría del producto
  const categoria = document.createElement("p");
  categoria.className = "categoria";
  categoria.textContent = `Categoría: ${producto.category}`; // ${} inserta el valor en el texto

  // Precio del producto
  const precio = document.createElement("p");
  precio.className = "precio";
  precio.textContent = `$${producto.price.toFixed(2)}`; // toFixed(2) muestra siempre 2 decimales

  // Coloca los cuatro elementos dentro de la tarjeta, en este orden
  tarjeta.append(imagen, nombre, categoria, precio);
  return tarjeta; // Devuelve la tarjeta terminada
}

/**
 * Traduce un error técnico a un mensaje comprensible.
 *
 * @param {Error} error - Error capturado.
 * @returns {string} Texto para el usuario.
 */
function obtenerTextoError(error) {
  // Caso 1: el producto no existe
  if (error.estado === 404) {
    return "El producto solicitado no existe (código 404).";
  }

  // Caso 2: el servidor respondió con otro error, por ejemplo 500
  if (error.estado) {
    return `El servicio respondió con un error (código ${error.estado}). Intente más tarde.`;
  }

  // Caso 3: no hay código de estado, porque no hubo respuesta o no se pudo procesar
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
  // Prepara la pantalla antes de pedir los datos
  listaProductos.replaceChildren(); // Borra las tarjetas anteriores
  mostrarMensaje("Cargando productos, espere un momento...", "cargando"); // Aviso de carga
  btnConsultar.disabled = true; // Desactiva los botones para evitar solicitudes repetidas
  btnError.disabled = true;

  try { // Intenta ejecutar esto; si algo falla, pasa al catch
    // Pide los datos y espera a que lleguen ya convertidos en objeto
    const datos = await solicitarDatos(url);

    // Una colección trae el arreglo "products"; un detalle es un solo objeto.
    // ?? significa: si products no existe, usa [datos] (un arreglo con ese único producto)
    const productos = datos.products ?? [datos];

    // map crea una tarjeta por producto; los ... las agregan una por una a la página
    listaProductos.append(...productos.map(crearTarjeta));

    // length es la cantidad de productos recibidos
    mostrarMensaje(`Se muestran ${productos.length} producto(s).`, "exito");
  } catch (error) { // Llega aquí si hubo un 404, un 500 o falta de conexión
    console.error(error); // Muestra el detalle técnico en la consola (F12)
    mostrarMensaje(obtenerTextoError(error), "error"); // Muestra el aviso rojo al usuario
  } finally { // Se ejecuta siempre, haya éxito o error
    btnConsultar.disabled = false; // Vuelve a activar los botones
    btnError.disabled = false;
  }
}

// ---------- 6. Eventos ----------
// addEventListener espera el clic y ejecuta la función indicada

// Pide la colección: https://dummyjson.com/products?limit=10
btnConsultar.addEventListener("click", () => {
  consultar(`${URL_API}?limit=${CANTIDAD_PRODUCTOS}`);
});

// Pide un producto que no existe: https://dummyjson.com/products/999999
btnError.addEventListener("click", () => {
  consultar(`${URL_API}/${ID_INEXISTENTE}`);
});