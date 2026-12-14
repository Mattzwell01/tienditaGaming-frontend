import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'

import { formatearPrecio, galeriaDe } from '../datos/productos.js'
import { mensajeDeError } from '../servicios/errores.js'
import { listarProductos, obtenerProducto } from '../servicios/productos.js'
import ImagenProducto from '../componentes/ImagenProducto.jsx'
import TarjetaProducto from '../componentes/TarjetaProducto.jsx'
import '../css/Detalle.css'

export default function DetalleProducto({ onAgregar }) {
  const { id } = useParams()
  const navegar = useNavigate()

  const [producto, setProducto] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [noExiste, setNoExiste] = useState(false)

  // Cantidad elegida y miniatura que se está viendo.
  const [cantidad, setCantidad] = useState(1)
  const [imagenActiva, setImagenActiva] = useState(0)
  // Productos de la misma categoría, para la sección de relacionados.
  const [relacionados, setRelacionados] = useState([])

  useEffect(() => {
    let ignorar = false

    async function cargar() {
      setCargando(true)
      setError(null)
      setNoExiste(false)
      try {
        // Ya no hace falta Number(id): el id viaja en la URL y lo
        // convierte Spring Boot con @PathVariable Long id.
        const datos = await obtenerProducto(id)
        if (!ignorar) setProducto(datos)
      } catch (e) {
        if (ignorar) return
        // 404: no existe · 400: el id no es un número (/producto/abc).
        // Cualquier otro error es un problema de conexión o del servidor.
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

  // Los relacionados salen de la API: los productos de la misma categoría.
  useEffect(() => {
    if (!producto?.categoria) {
      return
    }
    let ignorar = false

    async function cargarRelacionados() {
      try {
        const datos = await listarProductos(producto.categoria)
        if (!ignorar) {
          setRelacionados(datos.filter((otro) => otro.id !== producto.id).slice(0, 4))
        }
      } catch {
        // Si no se pueden cargar, la sección simplemente no se muestra.
        if (!ignorar) setRelacionados([])
      }
    }

    cargarRelacionados()
    return () => {
      ignorar = true
    }
  }, [producto])

  if (cargando) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
        <p className="text-muted mt-2">Cargando producto…</p>
      </div>
    )
  }

  if (noExiste) {
    return (
      <Alert variant="danger">
        <Alert.Heading>No encontramos ese producto</Alert.Heading>
        <p>
          El identificador <code>{id}</code> no corresponde a ningún artículo del catálogo.
        </p>
        <Button as={Link} to="/catalogo" variant="outline-danger">
          Volver al catálogo
        </Button>
      </Alert>
    )
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>No pudimos cargar el producto</Alert.Heading>
        <p className="mb-0">{error}</p>
      </Alert>
    )
  }

  const galeria = galeriaDe(producto)
  const imagenActual = galeria[imagenActiva] ?? producto.imagen
  const sinStock = producto.stock === 0
  const maximo = Math.max(1, producto.stock)

  function cambiarCantidad(delta) {
    setCantidad((actual) => Math.min(Math.max(1, actual + delta), maximo))
  }

  function escribirCantidad(valor) {
    const numero = Number(valor)
    if (Number.isNaN(numero) || numero < 1) {
      setCantidad(1)
      return
    }
    setCantidad(Math.min(numero, maximo))
  }

  return (
    <>
      <section className="detalle-producto">
        <Row className="g-4">
          <Col xs={12} md={5} className="imagen-detalle">
            <ImagenProducto
              producto={{ imagen: imagenActual }}
              alt={producto.nombre}
              className="img-fluid rounded"
            />

            {galeria.length > 1 && (
              <div className="miniaturas" aria-label="Miniaturas del producto">
                {galeria.map((imagen, indice) => (
                  <button
                    key={imagen}
                    type="button"
                    className={`miniatura ${indice === imagenActiva ? 'activa' : ''}`}
                    onClick={() => setImagenActiva(indice)}
                    aria-label={`Ver imagen ${indice + 1} de ${galeria.length}`}
                  >
                    <img src={imagen} alt={`${producto.nombre} - vista ${indice + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </Col>

          <Col xs={12} md={7}>
            <span className="categoria">{producto.categoria}</span>
            <h1>{producto.nombre}</h1>
            <p className="precio">{formatearPrecio(producto.precio)}</p>
            <p className="descripcion">{producto.descripcion}</p>
            <p className={`stock ${sinStock ? 'agotado' : ''}`}>
              {sinStock
                ? 'Producto agotado por ahora.'
                : `Quedan ${producto.stock} unidades disponibles.`}
            </p>

            {!sinStock && (
              <div className="selector-cantidad">
                <span className="etiqueta">Cantidad</span>
                <div className="controles">
                  <button
                    type="button"
                    onClick={() => cambiarCantidad(-1)}
                    disabled={cantidad <= 1}
                    aria-label="Quitar una unidad"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={maximo}
                    value={cantidad}
                    onChange={(evento) => escribirCantidad(evento.target.value)}
                    aria-label={`Cantidad de ${producto.nombre}`}
                  />
                  <button
                    type="button"
                    onClick={() => cambiarCantidad(1)}
                    disabled={cantidad >= maximo}
                    aria-label="Agregar una unidad"
                  >
                    +
                  </button>
                </div>
                <span className="ayuda">
                  {cantidad} {cantidad === 1 ? 'unidad' : 'unidades'} ·{' '}
                  {formatearPrecio(producto.precio * cantidad)}
                </span>
              </div>
            )}

            <div className="acciones">
              <Button
                disabled={sinStock}
                onClick={() => {
                  onAgregar(producto, cantidad)
                  navegar('/carrito')
                }}
              >
                {sinStock ? 'Sin stock' : 'Agregar al carrito'}
              </Button>
              <Button variant="outline-secondary" onClick={() => navegar(-1)}>
                Volver
              </Button>
            </div>
          </Col>
        </Row>
      </section>

      {relacionados.length > 0 && (
        <section className="relacionados">
          <header className="encabezado">
            <h2>Productos relacionados</h2>
            <Link to={`/catalogo?categoria=${encodeURIComponent(producto.categoria)}`}>
              Ver todo en {producto.categoria.charAt(0).toUpperCase() + producto.categoria.slice(1)} →
            </Link>
          </header>
          <Row xs={1} sm={2} lg={4} className="g-3">
            {relacionados.map((otro) => (
              <Col key={otro.id}>
                <TarjetaProducto producto={otro} onAgregar={onAgregar} />
              </Col>
            ))}
          </Row>
        </section>
      )}
    </>
  )
}
