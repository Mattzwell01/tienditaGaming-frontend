# TienditaGaming — Frontend

Tienda online de artículos gaming (GameStart). Esta carpeta contiene la **aplicación web**
(React 19 + Vite 8) que consume la API REST del backend, que vive en la carpeta hermana
`../tienditaGaming-backEnd` (Spring Boot).

La documentación completa del proyecto —arquitectura, modelo de datos, endpoints, pruebas y
capturas de todas las pantallas— está en **[DOCUMENTACION.md](DOCUMENTACION.md)**.

---

## 1. Requisitos

- Node.js 18 o superior.
- La API corriendo en `http://localhost:8080` (ver el README del backend).

## 2. Cómo se ejecuta

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # genera la versión de producción en dist/
npm run preview  # sirve dist/ para revisarlo
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta Vite en `http://localhost:5173` |
| `npm run build` | Empaqueta la aplicación en `dist/` |
| `npm run preview` | Sirve la versión ya empaquetada |

### Variables de entorno

| Archivo | Variable | Valor |
|---|---|---|
| `.env.development` | `VITE_API_URL` | `http://localhost:8080/api` |
| `.env.production` | `VITE_API_URL` | `/api` |

En desarrollo el frontend llama a la API por URL absoluta (el backend habilita CORS para
`http://localhost:5173`). En producción se espera que la API se sirva en el mismo origen bajo
`/api`.

## 3. Qué incluye

- Tienda: inicio, catálogo, detalle de producto con galería, carrito y checkout.
- Contenido: blog, nosotros y formulario de contacto (que registra el mensaje en la API).
- Cuentas: registro, inicio y cierre de sesión con token.
- Panel de administración (solo administradores): CRUD de productos y de usuarios, con
  vistas de listado, alta, edición, ficha "mostrar" y borrado.
- Diseño responsive verificado a 390 px de ancho.

## 4. Estructura

```
src/
├── componentes/   Navbar, PiePagina, MenuAdmin, Layout, RutaProtegida,
│                  SesionProveedor, TarjetaProducto
├── css/           tema.css (variables y estilos globales) + una hoja por vista
├── datos/         productos, regiones de Chile, equipo, formato de precios
├── paginas/       una por cada vista de la aplicación
├── servicios/     api.js (axios) + auth, productos, usuarios, blogs, contacto, errores
├── App.jsx        rutas de la aplicación y estado global del carrito
└── main.jsx       punto de entrada
```

## 5. Estado

| Dato | Dónde vive | Persistencia |
|---|---|---|
| Carrito | `useState` en `App.jsx` | `localStorage` (`lqtlv-carrito`) |
| Sesión | Contexto `SesionProveedor` | `sessionStorage` (`lqtlv-sesion`) |

## 6. Credenciales de prueba

Administrador: `admin@duoc.cl` / `Admin123`. Cualquier correo `@gmail.com`, `@duoc.cl` o
`@profesor.duoc.cl` sirve para crear una cuenta de cliente desde el registro.
