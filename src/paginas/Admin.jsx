import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

import { formatearPrecio } from '../datos/productos.js'
import { mensajeDeError } from '../servicios/errores.js'
import { eliminarProducto, listarProductos } from '../servicios/productos.js'
import ImagenProducto from '../componentes/ImagenProducto.jsx'
import MenuAdmin from '../componentes/MenuAdmin.jsx'
import '../css/Admin.css'

export default function Admin() {
  const ubicacion = useLocation()
  const [aviso, setAviso] = useState(ubicacion.state?.aviso ?? null)

  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let ignorar = false

    async function cargar() {
      try {
        const datos = await listarProductos()
        if (!ignorar) setProductos(datos)
      } catch (e) {
        if (!ignorar) setError(mensajeDeError(e))
      } finally {
        if (!ignorar) setCargando(false)
      }
    }

    cargar()
    return () => {
      ignorar = true
    }
  }, [])

  async function eliminar(producto) {
    if (!window.confirm(`¿Eliminar «${producto.nombre}»? No se puede deshacer.`)) return

    try {
      await eliminarProducto(producto.id)
      setProductos((actual) => actual.filter((p) => p.id !== producto.id))
      setAviso(`Se eliminó «${producto.nombre}».`)
    } catch (e) {
      setError(mensajeDeError(e))
    }
  }

  const totalProductos = productos.length
  const unidadesTotales = productos.reduce((suma, producto) => suma + producto.stock, 0)
  const valorInventario = productos.reduce(
    (suma, producto) => suma + producto.precio * producto.stock,
    0,
  )
  const sinStock = productos.filter((producto) => producto.stock === 0).length

  return (
    <div className="admin-panel">
      <MenuAdmin />

      <section className="admin-contenido">
        <header className="admin-header">
          <h1>Administrar productos</h1>
        </header>

        {aviso && (
          <Alert variant="success" dismissible onClose={() => setAviso(null)}>
            {aviso}
          </Alert>
        )}
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <div className="tarjetas-valor">
          <article className="tarjeta-valor">
            <h6>Productos</h6>
            <div className="valor primario">{totalProductos}</div>
            <div className="pie">en el catálogo</div>
          </article>

          <article className="tarjeta-valor">
            <h6>Unidades en stock</h6>
            <div className="valor">{unidadesTotales}</div>

          </article>

          <article className="tarjeta-valor">
            <h6>Valor del inventario</h6>
            <div className="valor">{formatearPrecio(valorInventario)}</div>
            <div className="pie">precio × stock</div>
          </article>

          <article className="tarjeta-valor">
            <h6>Sin stock</h6>
            <div className={`valor ${sinStock > 0 ? 'acento' : ''}`}>{sinStock}</div>
            <div className="pie">agotados</div>
          </article>
        </div>

        <div className="panel-tabla">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="mb-0">Listado de productos</h3>
            <Button as={Link} to="/admin/nuevo" size="sm">
              + Nuevo producto
            </Button>
          </div>

          {cargando ? (
            <div className="cargando">
              <Spinner animation="border" size="sm" role="status" /> Cargando productos…
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle tabla-admin">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th className="text-end">Precio</th>
                    <th className="text-end">Stock</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productos.map((producto) => (
                    <tr key={producto.id}>
                      <td>
                        <ImagenProducto
                          producto={producto}
                          alt=""
                          className="imagen-miniatura rounded me-2"
                        />
                        {producto.nombre}
                        {producto.stock === 0 && <span className="marca-oculto">Sin stock</span>}
                      </td>
                      <td>
                        <span className="marca-categoria">{producto.categoria}</span>
                      </td>
                      <td className="text-end">{formatearPrecio(producto.precio)}</td>
                      <td className="text-end">{producto.stock}</td>
                      <td className="text-end text-nowrap">
                        <Button
                          as={Link}
                          to={`/admin/productos/${producto.id}`}
                          size="sm"
                          variant="outline-secondary"
                          className="me-2"
                        >
                          Ver
                        </Button>
                        <Button
                          as={Link}
                          to={`/admin/editar/${producto.id}`}
                          size="sm"
                          variant="outline-primary"
                          className="me-2"
                        >
                          Editar
                        </Button>
                        <Button size="sm" variant="outline-danger" onClick={() => eliminar(producto)}>
                          Eliminar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
