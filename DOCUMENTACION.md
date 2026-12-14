# GameStart / TienditaGaming — Documentación de la aplicación

**Evaluación 1 · Tienda online (frontend + backend)**

| Dato | Valor |
| --- | --- |
| Nombre del proyecto | GameStart (TienditaGaming) |
| Tipo | Aplicación web de venta de artículos gaming |
| Stack | React 19 + Vite 8 (frontend) · Spring Boot 4.1.2 (backend) |
| Repositorio frontend | `tienditaGaming-frontEnd/` |
| Repositorio backend | `tienditaGaming-backEnd/` |
| Base de datos | H2 en memoria (`jdbc:h2:mem:tienda`), modo local |
| Puerto backend | 8080 (`http://localhost:8080/api`) |
| Puerto frontend | 5173 (`http://localhost:5173`) |

---

## 1. Descripción

GameStart es una tienda online de artículos gaming (consolas, mando,-PC, monitores, accesorios…)
con dos partes independientes:

- **Backend REST** en Spring Boot que expone el catálogo, el carrito (pedidos), el blog, los
  usuarios y el formulario de contacto, con autenticación propia por token.
- **Frontend SPA** en React que consume esa API, permite armar el carrito, registrarse,
  iniciar sesión y administrationar el catálogo y los usuarios.

La aplicación es **responsive**: todas las vistas se adaptan a pantallas de escritorio,
tablet y móvil (390 px) sin desbordamiento horizontal.

### 1.1 Módulos funcionales

| Módulo | Qué hace | Acceso |
| --- | --- | --- |
| Inicio | Portada, categorías destacadas y productos destacados | Público |
| Catálogo | Listado completo con filtro por categoría | Público |
| Detalle de producto | Galería con miniaturas, cantidad limitada por stock, productos relacionados | Público |
| Carrito | Agregar/quitar, cambiar cantidades, subtotal y total | Público (se guarda en el navegador) |
| Blog | Listado de entradas y detalle con navegación anterior/siguiente | Público |
| Nosotros | Presentación de la empresa, tecnologías y equipo | Público |
| Contacto | Formulario validado que registra el mensaje en la base | Público |
| Registro / Login | Alta de cuenta, inicio y cierre de sesión | Público |
| Panel de administración | CRUD de productos y de usuarios, ficha "mostrar" | Solo administrador |

---

## 2. Arquitectura

```mermaid
flowchart LR
    subgraph Navegador
        UI[React 19 + Vite\nSPA]
        CTX[Contexto de sesión\ny carrito]
    end

    subgraph API["Spring Boot 4.1.2 · :8080"]
        CTRL[Controllers REST\n/api/...]
        SERV[Services\nreglas de negocio]
        REPO[Repositories JPA]
        TOK[TokenService\ntokens en memoria]
    end

    DB[(H2 en memoria\njdbc:h2:mem:tienda)]
    SEED[DatosIniciales\nCommandLineRunner]

    UI -->|axios / JSON| CTRL
    UI <-->|sessionStorage| CTX
    CTRL --> SERV
    SERV --> REPO
    SERV --> TOK
    REPO --> DB
    SEED --> DB
```

- **Frontend**: SPA con `react-router` para el enrutado y un contexto de React
  (`SesionProveedor`) para la sesión. El carrito vive en `App.jsx` y se persiste en
  `localStorage` (`lqtlv-carrito`).
- **Backend**: arquitectura por capas (controller → service → repository). El token de sesión
  se genera y valida en `TokenService` (map en memoria, 8 horas de vigencia).
- **Base de datos**: H2 en memoria con datos iniciales (`DatosIniciales`) que recrean el
  catálogo, el administrador y las entradas del blog en cada arranque.

---

## 3. Tecnologías utilizadas

### Frontend (`tienditaGaming-frontEnd`)

| Tecnología | Versión | Para qué |
| --- | --- | --- |
| React | 19 | Componentes y estado de la interfaz |
| Vite | 8 | Servidor de desarrollo y empaquetado |
| react-router | 8 | Enrutado del lado del cliente |
| react-bootstrap + bootstrap | 2 / 5 | Componentes y estilos visuales |
| axios | ^1 | Cliente HTTP hacia la API |
| Playwright (dev) | 1.65 | Capturas de pantalla y verificación responsive |

### Backend (`tienditaGaming-backEnd`)

| Tecnología | Versión | Para qué |
| --- | --- | --- |
| Spring Boot | 4.1.2 | Framework base |
| Spring Web | — | Controladores REST |
| Spring Data JPA | — | Persistencia |
| H2 | — | Base de datos en memoria (modo local) |
| Bean Validation | — | Validación de datos en la API |
| springdoc-openapi | — | Documentación de la API (`/swagger-ui.html`) |
| JUnit + Spring Boot Test | — | Pruebas automáticas |

---

## 4. Estructura del proyecto

```
evaluacion3/
├── tienditaGaming-backEnd/            # API REST (Spring Boot)
│   ├── src/main/java/com/example/tienditaGaming_backend/
│   │   ├── controller/                # Auth, Usuario, Producto, Blog, Contacto, Pedido
│   │   ├── service/                   # AuthService, TokenService, ProductoService, …
│   │   ├── repository/                # Repositorios JPA
│   │   ├── model/                     # Usuario, Rol, Producto, Blog, MensajeContacto, Pedido
│   │   ├── dto/                       # RegistroRequest, LoginRequest, ProductoRequest, …
│   │   ├── error/                     # ManejadorErrores y excepciones propias
│   │   ├── util/                      # HashUtil (SHA-256 + salt)
│   │   └── config/                    # DatosIniciales, CORS
│   └── src/test/java/…                # AuthServiceTest, TiendaServiceTest
└── tienditaGaming-frontEnd/           # SPA (React + Vite)
    ├── src/
    │   ├── paginas/                   # Home, ProductList, DetalleProducto, Cart,
    │   │                              # Contacto, Nosotros, Registro, Login, Blogs,
    │   │                              # BlogDetalle, Admin, AdminProducto,
    │   │                              # FormularioProducto, AdminUsuarios,
    │   │                              # AdminUsuario, FormularioUsuario, NoEncontrada
    │   ├── componentes/               # Navbar, PiePagina, MenuAdmin, Layout,
    │   │                              # RutaProtegida, SesionProveedor, TarjetaProducto
    │   ├── servicios/                 # api.js (axios), auth, productos, usuarios,
    │   │                              # blogs, contacto, errores
    │   ├── datos/                     # productos, regiones, equipo, formato
    │   ├── css/                       # tema.css + una hoja por vista
    │   └── App.jsx                    # Rutas y estado global del carrito
    ├── docs/capturas/                 # Capturas de las 11 figuras
    └── DOCUMENTACION.md
```

---

## 5. Backend

### 5.1 Endpoints de la API

| Método | Ruta | Descripción | Respuesta |
| --- | --- | --- | --- |
| POST | `/api/auth/registro` | Crea una cuenta y abre sesión | 201 · token |
| POST | `/api/auth/login` | Inicia sesión con correo y contraseña | 200 · token |
| GET | `/api/auth/yo` | Devuelve el usuario de la sesión abierta | 200 · usuario / 401 |
| POST | `/api/auth/logout` | Cierra la sesión y descarta el token | 204 |
| GET | `/api/productos` | Lista el catálogo (`?categoria=` opcional) | 200 · lista |
| GET | `/api/productos/{id}` | Detalle de un producto | 200 / 404 |
| POST | `/api/productos` | Crea un producto | 201 / 400 |
| PUT | `/api/productos/{id}` | Actualiza un producto | 200 / 400 / 404 |
| DELETE | `/api/productos/{id}` | Elimina un producto | 204 / 404 |
| GET | `/api/usuarios` | Lista los usuarios | 200 · lista |
| GET | `/api/usuarios/{id}` | Detalle de un usuario | 200 / 404 |
| POST | `/api/usuarios` | Crea un usuario | 201 / 409 |
| PUT | `/api/usuarios/{id}` | Actualiza un usuario | 200 / 400 / 404 |
| DELETE | `/api/usuarios/{id}` | Elimina un usuario | 204 / 404 |
| GET | `/api/blogs` | Entradas del blog (más reciente primero) | 200 · lista |
| GET | `/api/blogs/{id}` | Una entrada del blog | 200 / 404 |
| POST | `/api/contacto` | Registra un mensaje del formulario | 201 / 400 |
| POST | `/api/pedidos` | Crea un pedido desde el carrito | 201 / 400 / 409 |

Los errores usan siempre el mismo formato JSON:

```json
{ "codigo": 400, "mensaje": "Revisa los datos marcados", "campos": { "correo": "El correo no tiene un formato valido" } }
```

- `400` → validación fallida; `campos` trae el mensaje **por campo**.
- `401` → sesión inválida o ausente. `404` → recurso inexistente. `409` → conflicto
  (correo duplicado o stock insuficiente).

> **Permisos**: las rutas de escritura (`POST`, `PUT` y `DELETE` de productos) y todo
> `/api/usuarios` exigen un token con rol `ADMIN`. Sin sesión responden 401 y con una sesión
> de cliente responden 403 (ver `GuardAdmin` en el backend). El catálogo (`GET /api/productos`)
> es público.

### 5.2 Modelo de datos

```mermaid
erDiagram
    USUARIO {
        long id PK
        string nombre
        string correo UK
        string telefono
        string region
        string comuna
        string passwordHash
        string salt
        Rol rol
        datetime fechaRegistro
    }
    PRODUCTO {
        long id PK
        string nombre
        string categoria
        int precio
        int stock
        string descripcion
        string imagen
        string galeria
    }
    BLOG {
        long id PK
        string titulo
        string descripcionCorta
        string contenido
        string imagen
        datetime fecha
    }
    MENSAJE_CONTACTO {
        long id PK
        string nombre
        string correo
        string asunto
        string mensaje
        datetime fecha
    }
    PEDIDO {
        long id PK
        datetime fecha
        int unidades
        int total
    }
```

`USUARIO` tiene una relación 1..N con `PEDIDO` (un usuario puede tener varios pedidos) y
`PRODUCTO` se descuenta del stock al confirmar cada pedido.

### 5.3 Autenticación

Se implementó **login propio con token**, sin Spring Security, para no agregar dependencias
ni reconfigurar el proyecto original.

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant A as AuthController
    participant S as AuthService
    participant T as TokenService

    U->>F: Escribe correo y contraseña
    F->>A: POST /api/auth/login
    A->>S: autenticar(correo, password)
    S->>S: HashUtil.comparar(hash + salt)
    S->>T: crearToken(usuario)
    T-->>S: token (válido 8 h)
    S-->>A: SesionResponse
    A-->>F: 200 { token, usuario }
    F->>F: guarda la sesión en sessionStorage
    F->>A: GET /api/auth/yo (Authorization: Bearer token)
    A->>T: buscar(token)
    T-->>A: usuario de la sesión
    A-->>F: 200 usuario
```

- La contraseña **nunca** se guarda en claro: `HashUtil` aplica SHA-256 con una salt por
  usuario (`usuario.salt`).
- El token es un UUID aleatorio guardado en memoria con su fecha de vencimiento (8 horas);
  al reiniciar el backend se invalidan todas las sesiones.
- El frontend guarda la sesión en `sessionStorage` (`lqtlv-sesion`) y la expone con el
  contexto `SesionProveedor`. `RutaProtegida` exige sesión abierta, rol `ADMIN` y valida
  el token contra `GET /api/auth/yo` antes de dejar entrar.
- **El servidor también controla los permisos**: el interceptor `GuardAdmin` exige
  `Authorization: Bearer <token>` con rol `ADMIN` en las rutas de escritura y en
  `/api/usuarios` (401 si no hay sesión o el token expiró, 403 si el rol no es el
  adecuado). El frontend manda el token en todas las peticiones gracias al interceptor de
  `src/servicios/api.js`, así que el panel funciona sin cambios. El catálogo
  (`GET /api/productos`) queda público a propósito.

### 5.4 Datos iniciales

`DatosIniciales` (un `CommandLineRunner`) deja listo el proyecto en cada arranque:

- 1 administrador: `admin@duoc.cl` / `Admin123`.
- 20 productos con categorías, precios, stock realista (5 a 45 unidades) y galería de
  imágenes (imagen principal + 2 de la misma categoría).
- 2 entradas de blog publicadas.

---

## 6. Frontend

### 6.1 Rutas

| Ruta | Vista | Protegida |
| --- | --- | --- |
| `/` | Inicio | No |
| `/catalogo` | Catálogo | No |
| `/producto/:id` | Detalle de producto | No |
| `/carrito` | Carrito | No |
| `/contacto` | Contacto | No |
| `/nosotros` | Nosotros | No |
| `/registro` | Registro de cuenta | No |
| `/login` | Iniciar sesión | No |
| `/blogs` | Listado del blog | No |
| `/blogs/:id` | Entrada del blog | No |
| `/admin` | Listado de productos | Solo administrador |
| `/admin/productos/:id` | Ficha del producto ("mostrar") | Solo administrador |
| `/admin/nuevo` | Alta de producto | Solo administrador |
| `/admin/editar/:id` | Edición de producto | Solo administrador |
| `/admin/usuarios` | Listado de usuarios | Solo administrador |
| `/admin/usuarios/:id` | Ficha del usuario | Solo administrador |
| `/admin/usuarios/nuevo` | Alta de usuario | Solo administrador |
| `/admin/usuarios/editar/:id` | Edición de usuario | Solo administrador |
| `*` | Página 404 | No |

`RutaProtegida` envuelve todas las rutas de administración: si no hay sesión, redirige a
`/login`; si la sesión no es de administrador, devuelve al usuario a la página de inicio con
un aviso.

### 6.2 Estado

| Dato | Dónde vive | Persistencia |
| --- | --- | --- |
| Carrito | `useState` en `App.jsx` | `localStorage` (`lqtlv-carrito`) |
| Sesión | Contexto `SesionProveedor` | `sessionStorage` (`lqtlv-sesion`) |
| Token | Dentro de la sesión | Junto con la sesión |

### 6.3 Validaciones en el navegador

Cada formulario valida en JavaScript **con las mismas reglas que la API** y, si todo está
correcto, envía. La API vuelve a validar: la validación del cliente es una ayuda, no una
garantía.

| Formulario | Reglas |
| --- | --- |
| Registro | Nombre requerido (máx. 100) · correo único con dominio válido (máx. 100) · confirmación de correo · contraseña de 4 a 10 caracteres y su confirmación · teléfono opcional, de 8 a 15 dígitos (la API admite hasta 20 caracteres) · región y comuna coherentes entre sí |
| Login | Correo con formato válido · contraseña de 4 a 10 caracteres |
| Producto | Nombre requerido (máx. 100) · categoría requerida · precio numérico mayor que 0 · stock entero ≥ 0 · descripción de hasta 300 caracteres · imagen opcional, solo dirección `http(s)` o ruta interna `src/assets` |
| Usuario | Nombre, correo, teléfono, rol y región/comuna con las reglas del registro |
| Contacto | Nombre de 3 a 100 caracteres · correo válido con dominio `@duoc.cl`, `@profesor.duoc.cl` o `@gmail.com` (máx. 100) · asunto requerido · mensaje de 10 a 2000 caracteres |

---

## 7. Puesta en marcha

### 7.1 Backend

```bash
cd tienditaGaming-backEnd
./mvnw test          # corre las pruebas (7 en total)
./mvnw -DskipTests package
java -jar target/tienditaGaming-backend-0.0.1-SNAPSHOT.jar
```

Queda escuchando en `http://localhost:8080` y la API en `http://localhost:8080/api`.
Documentación interactiva de la API: `http://localhost:8080/swagger-ui.html`.

### 7.2 Frontend

```bash
cd tienditaGaming-frontEnd
npm install
npm run dev          # http://localhost:5173
npm run build        # genera dist/
```

Variables de entorno (`src/servicios/api.js` las toma de `import.meta.env`):

| Archivo | Variable | Valor |
| --- | --- | --- |
| `.env.development` | `VITE_API_URL` | `http://localhost:8080/api` |
| `.env.production` | `VITE_API_URL` | `/api` |

> En producción el frontend espera que el backend se sirva en el mismo origen bajo `/api`
> (por ejemplo, con un proxy inverso). En desarrollo el backend habilita CORS para
> `http://localhost:5173`.

### 7.3 Credenciales de prueba

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@duoc.cl` | `Admin123` |

Cualquier correo `@gmail.com`, `@duoc.cl` o `@profesor.duoc.cl` sirve para crear una cuenta
de cliente desde el registro.

---

## 8. Pruebas y verificación

### 8.1 Pruebas automáticas (backend)

`./mvnw test` → **15 pruebas, todas en verde**:

| Prueba | Qué comprueba |
| --- | --- |
| `AuthServiceTest` (4) | Registro con correo duplicado, login con contraseña incorrecta, login correcto, búsqueda de sesión por token |
| `TiendaServiceTest` (2) | Listado del catálogo, creación y validación de un producto |
| `GuardAdminTest` (8) | El guard de administrador: catálogo público, escritura sin token (401), escritura con token de cliente (403), escritura con token de administrador (permitida), listado de usuarios protegido y token inválido rechazado |
| `contextLoads` (1) | Arranque completo del contexto de Spring |

### 8.2 Verificación manual en navegador

Se recorrió la aplicación en el navegador (API en `:8080`, frontend en `:5173`) comprobando
en cada caso el resultado en pantalla, la petición de red y la consola:

- Registro de una cuenta real (201) y auto-login.
- Login como administrador y como cliente; el guard bloquea `/admin` a un cliente.
- Alta, edición, ficha "mostrar" y borrado de un producto; alta y edición de un usuario.
- Envío del formulario de contacto: con datos inválidos **no** sale ninguna petición a la
  API; con datos válidos la API responde **201** y la base registra el mensaje.
- Guard de administrador verificado por HTTP: `POST /api/productos` sin token → **401**,
  con token de cliente → **403**, con token de administrador → **201**; `GET /api/usuarios`
  sin token → **401**, con token de cliente → **403**, con token de administrador → **200**;
  `GET /api/productos` → **200** sin token (el catálogo es público).
- CRUD del panel en el navegador con el token automático: alta de un producto (201),
  ficha "mostrar", edición (PUT) y borrado (DELETE); el token viaja en la cabecera
  `Authorization` en todas las peticiones de escritura.
- Corrección de un campo con error: el mensaje de error desaparece en el momento.
- Consola del navegador sin errores ni advertencias en todas las vistas.

### 8.3 Verificación responsive

Se comprobó el ancho de 390 px (móvil) en las 11 vistas públicas: en ninguna aparece barra de
desplazamiento horizontal (`scrollWidth` = `innerWidth` = 390 px). Además se recorrieron 19
rutas —12 públicas y 7 del panel de administración— con sesión de administrador, sin errores
de consola ni respuestas inesperadas.

---

## 9. Seguridad y deuda técnica

Aspectos resueltos:

- Contraseñas con hash SHA-256 y salt por usuario; nunca en texto plano.
- El token viaja en la cabecera `Authorization: Bearer` y caduca a las 8 horas.
- Validación de datos en la API con Bean Validation (el cliente no es la barrera).
- Mensajes de error del servidor sin datos sensibles.

Deuda técnica conocida y planificada:

1. **Hash SHA-256**: debe migrarse a BCrypt o Argon2 (requiere una dependencia nueva).
2. **Sesiones en memoria**: al reiniciar el backend se pierden las sesiones abiertas; lo
   propio es una tabla de sesiones o JWT firmado.
3. **Permisos en un interceptor propio**: el guard del servidor (`GuardAdmin`) ya exige rol
   `ADMIN` en las escrituras y en `/api/usuarios`, pero es código propio; lo propio es
   migrar a Spring Security para reutilizar la gestión de contraseñas, los filtros y los
   roles declarados con anotaciones.
4. **Base H2 en memoria**: los datos se recrean en cada arranque; falta definir la base
   definitiva (PostgreSQL/MySQL) y las migraciones.
5. **Sin proxy en Vite**: en producción `VITE_API_URL=/api` exige servir el backend bajo el
   mismo origen o configurar un proxy.
6. **Sin pruebas en el frontend**: la cobertura actual es manual (la verificación de
   responsive y de capturas se hizo con Playwright, pero no quedó en el repositorio).
7. **README del frontend desactualizado**: describe una versión anterior del proyecto
   (Express y SQLite) que ya no es la que se entrega.

---

## 10. Figuras

Las capturas se generaron con Playwright contra la aplicación en ejecución
(`docs/capturas/`). Cada figura sigue el formato pedido: número, título, imagen y nota con
la ruta y el propósito de la vista. Las imágenes llevan borde negro de 1 px.

**Figura 1**

*Inicio*

<img src="docs/capturas/01-inicio.png" alt="Portada de inicio con productos destacados" style="border:1px solid #000" width="100%" />

**Nota:** Vista de inicio (ruta `/`): portada con el hero, las franjas de categorías y la
lista de productos destacados con imagen, nombre, precio y botón de agregar al carrito.
Muestra el menú, el logo, el carrito con su contador y el pie de página.

**Figura 2**

*Catálogo de productos*

<img src="docs/capturas/02-catalogo.png" alt="Listado del catálogo con filtro por categoría" style="border:1px solid #000" width="100%" />

**Nota:** Vista de catálogo (ruta `/catalogo`): listado completo de los productos con imagen,
nombre, precio y botón «Añadir», más el filtro por categoría que consume el parámetro
`categoria` de la API.

**Figura 3**

*Detalle de producto*

<img src="docs/capturas/03-detalle-producto.png" alt="Ficha de producto con galería y productos relacionados" style="border:1px solid #000" width="100%" />

**Nota:** Vista de detalle (ruta `/producto/:id`): imagen principal con miniaturas, precio,
descripción, selector de cantidad limitado por el stock, botón «Añadir al carrito» y los
productos relacionados de la misma categoría.

**Figura 4**

*Carrito de compra*

<img src="docs/capturas/04-carrito.png" alt="Carrito con productos, cantidades y total" style="border:1px solid #000" width="100%" />

**Nota:** Vista de carrito (ruta `/carrito`): líneas con cantidad editable y eliminación,
resumen del pedido, subtotal, total y envío del pedido a `POST /api/pedidos`. El carrito se
guarda en `localStorage` y el header muestra el contador de unidades.

**Figura 5**

*Registro de usuario*

<img src="docs/capturas/05-registro.png" alt="Formulario de registro con validación en vivo" style="border:1px solid #000" width="100%" />

**Nota:** Vista de registro (ruta `/registro`): formulario completo con nombre, correo,
confirmación de correo, contraseña, confirmación de contraseña, teléfono opcional, región y
comuna, con validación en tiempo real y envío a `POST /api/auth/registro`.

**Figura 6**

*Inicio de sesión*

<img src="docs/capturas/06-login.png" alt="Pantalla de inicio de sesión" style="border:1px solid #000" width="100%" />

**Nota:** Vista de inicio de sesión (ruta `/login`): logo y nombre de la aplicación más el
formulario de correo y contraseña. Si la cuenta es administradora, el destino es el panel;
si es cliente, vuelve a la tienda.

**Figura 7**

*Nosotros*

<img src="docs/capturas/07-nosotros.png" alt="Página Nosotros con información de la empresa y el equipo" style="border:1px solid #000" width="100%" />

**Nota:** Vista de empresa (ruta `/nosotros`): descripción de la tienda, tecnologías que usa
y el equipo de desarrollo con el rol de cada persona.

**Figura 8**

*Blog: listado de entradas*

<img src="docs/capturas/08-blog-listado.png" alt="Listado de entradas del blog" style="border:1px solid #000" width="100%" />

**Nota:** Vista de listado del blog (ruta `/blogs`): entradas con imagen, título, fecha y
descripción corta, ordenadas de la más nueva a la más antigua.

**Figura 9**

*Blog: detalle de una entrada*

<img src="docs/capturas/09-blog-detalle.png" alt="Entrada del blog con contenido completo" style="border:1px solid #000" width="100%" />

**Nota:** Vista de detalle del blog (ruta `/blogs/:id`): portada, título, fecha y descripción
larga de la entrada, con navegación a la entrada anterior y a la siguiente.

**Figura 10**

*Contacto*

<img src="docs/capturas/10-contacto.png" alt="Formulario de contacto" style="border:1px solid #000" width="100%" />

**Nota:** Vista de contacto (ruta `/contacto`): formulario con nombre, correo, asunto y
mensaje, validación en el navegador y envío a `POST /api/contacto`, que registra el
mensaje en la base de datos.

**Figura 11**

*Panel de administración (home)*

<img src="docs/capturas/11-admin-home.png" alt="Panel de administración con menú vertical y contenido central" style="border:1px solid #000" width="100%" />

**Nota:** Home del panel (ruta `/admin`): menú vertical visible a la izquierda con el acceso a
Productos, Nuevo producto, Usuarios y Nuevo usuario, y el contenido central con el listado
de productos y sus acciones de editar, mostrar y eliminar. La ruta está protegida: sin
sesión de administrador no se entra.

**Figura 12**

*Administración de producto (mostrar)*

<img src="docs/capturas/12-admin-producto.png" alt="Ficha de un producto en el panel" style="border:1px solid #000" width="100%" />

**Nota:** Vista «mostrar» del producto (ruta `/admin/productos/:id`): imagen con miniaturas,
precio, stock, valor del inventario y descripción, con las acciones de editar, ver en la
tienda y volver al listado. La misma ficha sirve de comprobación del alta y de la edición
(`/admin/nuevo` y `/admin/editar/:id`).

**Figura 13**

*Administración de usuarios*

<img src="docs/capturas/13-admin-usuarios.png" alt="Listado de usuarios del panel" style="border:1px solid #000" width="100%" />

**Nota:** Vista de usuarios del panel (ruta `/admin/usuarios`): listado con los datos de
cada cuenta, sus métricas y el acceso al alta (`/admin/usuarios/nuevo`), a la edición
(`/admin/usuarios/editar/:id`) y a la ficha «mostrar» (`/admin/usuarios/:id`).

---

## 11. Autores

| Integrante | Responsabilidad |
| --- | --- |
| [Nombre Apellido] | Frontend: tienda, carrito y vistas públicas |
| [Nombre Apellido] | Frontend: autenticación y panel de administración |
| [Nombre Apellido] | Backend: API, modelo de datos y autenticación |

> Los nombres quedan como marcador: se reemplazan en esta tabla y en
> `src/datos/equipo.js` con los nombres reales del equipo.
