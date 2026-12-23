# Práctica: consumo de una API REST

Página web que consulta productos de [DummyJSON](https://dummyjson.com/docs/products) y muestra su nombre, categoría y precio. Usa HTML, CSS y JavaScript, sin librerías.

## Cómo ejecutarla

1. Abrir la carpeta en Visual Studio Code.
2. Clic derecho en `index.html` → **Open with Live Server** (o doble clic en el archivo).
3. Presionar **Consultar productos**. Se necesita conexión a Internet.

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | Estructura de la página |
| `css/estilos.css` | Estilos |
| `js/app.js` | Consumo de la API y manejo de errores |
| `postman/` | Colección para importar en Postman |
| `documento/` | Preguntas de análisis y conclusión |
| `evidencias/` | Capturas de pantalla |

## Actividad A. Exploración de endpoints

| Método | Endpoint | Estado | Campos de interés |
|---|---|---|---|
| GET | `/products?limit=5` | 200 OK | `products` (arreglo de 5), `total` (194), `skip` (0), `limit` (5) |
| GET | `/products/1` | 200 OK | Un solo objeto: `id`, `title`, `category`, `price`, `stock`, `thumbnail` |
| GET | `/products/search?q=phone` | 200 OK | Misma estructura de la colección; `total` es 23 |
| GET | `/products/999999` | 404 Not Found | `message`: "Product with id '999999' not found" |

`total` indica cuántos productos coinciden en el servicio, no cuántos llegaron en la respuesta.

## Actividad C. POST y DELETE

Cuerpo enviado a `POST /products/add`:

```json
{
  "title": "Teclado mecánico Andino",
  "price": 45.9,
  "category": "accesorios",
  "stock": 20,
  "brand": "Marca Ficticia"
}
```

| Paso | Solicitud | Estado | Resultado |
|---|---|---|---|
| 1 | `POST /products/add` | 201 Created | Devuelve los datos enviados más `id: 195` |
| 2 | `GET /products/195` | 404 Not Found | El producto "creado" no existe |
| 3 | `DELETE /products/1` | 200 OK | Devuelve el producto con `isDeleted: true` y `deletedOn` |
| 4 | `GET /products/1` | 200 OK | El producto sigue disponible, sin `isDeleted` |

**Interpretación:** DummyJSON arma una respuesta como si hubiera hecho el cambio, pero no modifica sus datos. Habría persistencia real si una consulta posterior reflejara la creación o la eliminación, y aquí ocurre lo contrario.

## Actividad D. Solicitud correcta y recurso inexistente

| Aspecto | `GET /products/1` | `GET /products/999999` |
|---|---|---|
| ¿El servidor respondió? | Sí | Sí |
| Estado | 200 | 404 |
| `respuesta.ok` | `true` | `false` |
| Cuerpo | Datos del producto | Objeto con `message` |
| Qué hace la interfaz | Muestra la tarjeta | Muestra un mensaje de error |

En los dos casos hubo comunicación con el servidor, por lo que `fetch` no genera un error por sí solo ante un 404. La interfaz debe revisar `respuesta.ok`. Es distinto cuando no hay Internet: ahí no existe respuesta ni código de estado, y `fetch` sí falla. `app.js` trata cada caso con un mensaje propio.
