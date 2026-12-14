import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router'

import Layout from './componentes/Layout.jsx'
import RutaProtegida from './componentes/RutaProtegida.jsx'
import Inicio from './paginas/Home.jsx'
import Catalogo from './paginas/ProductList.jsx'
import DetalleProducto from './paginas/DetalleProducto.jsx'
import Carrito from './paginas/Cart.jsx'
import Contacto from './paginas/Contacto.jsx'
import Nosotros from './paginas/Nosotros.jsx'
import NoEncontrada from './paginas/NoEncontrada.jsx'
import Registro from './paginas/Registro.jsx'
import Login from './paginas/Login.jsx'
import Blogs from './paginas/Blogs.jsx'
import BlogDetalle from './paginas/BlogDetalle.jsx'
import AdminProductos from './paginas/Admin.jsx'
import AdminProducto from './paginas/AdminProducto.jsx'
import FormularioProducto from './paginas/FormularioProducto.jsx'
import AdminUsuarios from './paginas/AdminUsuarios.jsx'
import AdminUsuario from './paginas/AdminUsuario.jsx'
import FormularioUsuario from './paginas/FormularioUsuario.jsx'

const CLAVE_CARRITO = 'lqtlv-carrito'

// Lee el carrito guardado. Si no hay nada, o si está corrupto, parte vacío.
function leerCarritoGuardado() {
  try {
    const guardado = localStorage.getItem(CLAVE_CARRITO)
    return guardado ? JSON.parse(guardado) : []
  } catch {
    return []
  }
}

export default function App() {
  // El carrito vive en App porque lo necesitan varias rutas.
  const [carrito, setCarrito] = useState(leerCarritoGuardado)

  // Cada vez que cambia el carrito lo guardamos: así sobrevive a un F5.
  useEffect(() => {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito))
  }, [carrito])

  function agregarAlCarrito(producto, cantidad = 1) {
    setCarrito((actual) => {
      const existente = actual.find((linea) => linea.id === producto.id)
      if (existente) {
        return actual.map((linea) =>
          linea.id === producto.id ? { ...linea, cantidad: linea.cantidad + cantidad } : linea,
        )
      }
      return [
        ...actual,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen: producto.imagen,
          cantidad,
        },
      ]
    })
  }

  // Cambia la cantidad de una línea. Si llega a cero, la línea se elimina.
  function cambiarCantidad(id, cantidad) {
    setCarrito((actual) =>
      actual
        .map((linea) => (linea.id === id ? { ...linea, cantidad } : linea))
        .filter((linea) => linea.cantidad > 0),
    )
  }

  function quitarDelCarrito(id) {
    setCarrito((actual) => actual.filter((linea) => linea.id !== id))
  }

  function vaciarCarrito() {
    setCarrito([])
  }

  const unidades = carrito.reduce((suma, linea) => suma + linea.cantidad, 0)

  return (
    <Routes>
      <Route path="/" element={<Layout unidadesEnCarrito={unidades} />}>
        <Route index element={<Inicio onAgregar={agregarAlCarrito} />} />
        <Route path="catalogo" element={<Catalogo onAgregar={agregarAlCarrito} />} />
        <Route path="producto/:id" element={<DetalleProducto onAgregar={agregarAlCarrito} />} />
        <Route
          path="carrito"
          element={
            <Carrito
              carrito={carrito}
              onQuitar={quitarDelCarrito}
              onCantidad={cambiarCantidad}
              onVaciar={vaciarCarrito}
            />
          }
        />
        <Route path="contacto" element={<Contacto />} />
        <Route path="nosotros" element={<Nosotros />} />
        <Route path="registro" element={<Registro />} />
        <Route path="login" element={<Login />} />
        <Route path="blogs" element={<Blogs />} />
        <Route path="blogs/:id" element={<BlogDetalle />} />

        {/* Panel de administración: el CRUD completo contra la API.
            RutaProtegida exige sesión abierta y rol de administrador. */}
        <Route
          path="admin"
          element={
            <RutaProtegida soloAdmin>
              <AdminProductos />
            </RutaProtegida>
          }
        />
        <Route
          path="admin/productos/:id"
          element={
            <RutaProtegida soloAdmin>
              <AdminProducto />
            </RutaProtegida>
          }
        />
        <Route
          path="admin/nuevo"
          element={
            <RutaProtegida soloAdmin>
              <FormularioProducto />
            </RutaProtegida>
          }
        />
        <Route
          path="admin/editar/:id"
          element={
            <RutaProtegida soloAdmin>
              <FormularioProducto />
            </RutaProtegida>
          }
        />

        {/* Usuarios del panel: listado, nuevo, editar y mostrar. */}
        <Route
          path="admin/usuarios"
          element={
            <RutaProtegida soloAdmin>
              <AdminUsuarios />
            </RutaProtegida>
          }
        />
        <Route
          path="admin/usuarios/nuevo"
          element={
            <RutaProtegida soloAdmin>
              <FormularioUsuario />
            </RutaProtegida>
          }
        />
        <Route
          path="admin/usuarios/editar/:id"
          element={
            <RutaProtegida soloAdmin>
              <FormularioUsuario />
            </RutaProtegida>
          }
        />
        <Route
          path="admin/usuarios/:id"
          element={
            <RutaProtegida soloAdmin>
              <AdminUsuario />
            </RutaProtegida>
          }
        />

        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}
