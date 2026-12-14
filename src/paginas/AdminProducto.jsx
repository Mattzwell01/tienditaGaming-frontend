import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

import { formatearPrecio, galeriaDe } from '../datos/productos.js'
import { mensajeDeError } from '../servicios/errores.js'
import { obtenerProducto } from '../servicios/productos.js'
import MenuAdmin from '../componentes/MenuAdmin.jsx'
import '../css/Admin.css'

export default function AdminProducto() {
  const { id } = useParams()
  const navegar = useNavigate()

  const [producto, setProducto] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [noExiste, setNoExiste] = useState(false)
  const [imagenActiva, setImagenActiva] = useState(0)
  const [imagenRota, setImagenRota] = useState(false) // la dirección escrita no cargó

  useEffect(() => {
    let ignorar = false

    async function cargar() {
      setCargando(true)
      setError(null)
      setNoExiste(false)
      try {
        const datos = await obtenerProducto(id)
        if (!ignorar) setProducto(datos)
      } catch (e) {
        if (ignorar) return
        const estado = e.response?.status
        if (estado === 404 || estado === 400) {
          setNoExiste(true)
        } else {
          setError(mensajeDeError(e))
        }
      } finally {
        if (!ignorar) setCargando(false)
      }
    }

    cargar()
    return () => {
      ignorar = true
    }
  }, [id])

  // La galería y la imagen principal se calculan siempre, para que el effect
  // que reinicia el estado de "imagen rota" quede antes de los return.
  const galeria = producto ? galeriaDe(producto) : []
  const imagen = galeria[imagenActiva] ?? producto?.imagen ?? ''

  // Si el producto no trae imagen (o la dirección falla), se avisa en vez de
  // dejar el ícono de imagen rota del navegador.
  useEffect(() => {
    setImagenRota(false)
  }, [imagen])

  if (cargando) {
    return (
      <div className="admin-panel">
        <MenuAdmin />
        <section className="admin-contenido">
          <div className="cargando">
            <Spinner animation="border" size="sm" role="status" /> Cargando producto…
          </div>
        </section>
      </div>
    )
  }

  if (noExiste) {
    return (
      <div className="admin-panel">
        <MenuAdmin />
        <section className="admin-contenido">
          <Alert variant="danger">
            <Alert.Heading>No encontramos ese producto</Alert.Heading>
            <p>El identificador {id} no corresponde a ningún artículo del catálogo.</p>
            <Button as={Link} to="/admin" variant="outline-danger">
              Volver al listado
            </Button>
          </Alert>
        </section>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-panel">
        <MenuAdmin />
        <section className="admin-contenido">
          <Alert variant="danger">
            <Alert.Heading>No pudimos cargar el producto</Alert.Heading>
            <p className="mb-0">{error}</p>
          </Alert>
        </section>
      </div>
    )
  }

  return (
    <div className="admin-panel">
      <MenuAdmin />

      <section className="admin-contenido">
        <header className="admin-header">
          <h1>Detalle del producto</h1>
        </header>

        <div className="panel-tabla">
          <div className="ficha-producto">
            <div className="ficha-imagen">
              {imagen && !imagenRota ? (
                <img src={imagen} alt={producto.nombre} onError={() => setImagenRota(true)} />
              ) : (
                <div className="imagen-vacia">Sin imagen</div>
              )}
              {galeria.length > 1 && (
                <div className="miniaturas">
                  {galeria.map((miniatura, indice) => (
                    <button
                      key={miniatura}
                      type="button"
                      className={`miniatura ${indice === imagenActiva ? 'activa' : ''}`}
                      onClick={() => setImagenActiva(indice)}
                      aria-label={`Ver imagen ${indice + 1} de ${galeria.length}`}
                    >
                      <img src={miniatura} alt={`${producto.nombre} - vista ${indice + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <h2>{producto.nombre}</h2>
            <span className="marca-categoria">{producto.categoria}</span>

            <dl>
              <dt>Precio</dt>
              <dd>{formatearPrecio(producto.precio)}</dd>

              <dt>Stock</dt>
              <dd>{producto.stock === 0 ? 'Sin stock' : `${producto.stock} unidades`}</dd>

              <dt>Valor del inventario</dt>
              <dd>{formatearPrecio(producto.precio * producto.stock)}</dd>

              <dt>Descripción</dt>
              <dd>{producto.descripcion || 'Sin descripción'}</dd>
            </dl>

            <div className="acciones">
              <Button as={Link} to={`/admin/editar/${producto.id}`}>
                Editar
              </Button>
              <Button as={Link} to={`/producto/${producto.id}`} variant="outline-secondary">
                Ver en la tienda
              </Button>
              <Button variant="outline-secondary" onClick={() => navegar('/admin')}>
                Volver al listado
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
