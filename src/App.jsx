import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router'

import Layout from './componentes/Layout.jsx'
import Inicio from './paginas/Home.jsx'
import Catalogo from './paginas/ProductList.jsx'
import DetalleProducto from './paginas/DetalleProducto.jsx'
import Carrito from './paginas/Cart.jsx'
import Contacto from './paginas/Contacto.jsx'
import Nosotros from './paginas/Nosotros.jsx'
import NoEncontrada from './paginas/NoEncontrada.jsx'
import AdminProductos from './paginas/Admin.jsx'
import FormularioProducto from './paginas/FormularioProducto.jsx'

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

  function agregarAlCarrito(producto) {
    setCarrito((actual) => {
      const existente = actual.find((linea) => linea.id === producto.id)
      if (existente) {
        return actual.map((linea) =>
          linea.id === producto.id ? { ...linea, cantidad: linea.cantidad + 1 } : linea,
        )
      }
      return [
        ...actual,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen: producto.imagen,
          cantidad: 1,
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
        <Route index element={<Inicio />} />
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

        {/* Panel de administración: el CRUD completo contra la API */}
        <Route path="admin" element={<AdminProductos />} />
        <Route path="admin/nuevo" element={<FormularioProducto />} />
        <Route path="admin/editar/:id" element={<FormularioProducto />} />

        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}
