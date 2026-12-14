import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'

import TarjetaProducto from '../componentes/TarjetaProducto.jsx'
import { mensajeDeError } from '../servicios/errores.js'
import { listarProductos } from '../servicios/productos.js'
import '../css/Home.css'

// Cuántos productos se muestran en la lista de destacados de la portada.
const CANTIDAD_DESTACADOS = 8

export default function Home({ onAgregar }) {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0) // sube en 1 para "Reintentar"

  const ubicacion = useLocation()
  const navegar = useNavigate()
  // Mensaje que deja una redirección (por ejemplo, al entrar o al salir de la sesión).
  const aviso = ubicacion.state?.aviso

  // La portada pide los productos a la API: los destacados salen de ahí.
  useEffect(() => {
    let ignorar = false

    async function cargar() {
      setCargando(true)
      setError(null)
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
  }, [intento])

  const destacados = productos.slice(0, CANTIDAD_DESTACADOS)

  return (
    <>
      {aviso && (
        <Alert
          variant="info"
          dismissible
          onClose={() => navegar(ubicacion.pathname, { replace: true, state: null })}
        >
          {aviso}
        </Alert>
      )}

      <section className="portada">
        <div>
          <h1 className="titulo">
            <span>Dale</span>Play
          </h1>
          <p className="bajada">
            Tecnología y Gaming con despacho a todo Chile. Elige tu producto, revisa el detalle y
            agrégalo al carrito.
          </p>
          <div className="acciones">
            <Link className="boton-primario" to="/catalogo">
              Ver catálogo
            </Link>
            <Link className="boton-secundario" to="/catalogo?categoria=videojuego">
              Ofertas en videojuegos
            </Link>
          </div>
        </div>
      </section>

      <section className="franjas">
        <article className="franja">
          <div className="icono" aria-hidden="true">🚚</div>
          <h3>Despacho a todo Chile</h3>
          <p>Enviamos a todas las regiones del país, con seguimiento de tu pedido.</p>
        </article>
        <article className="franja">
          <div className="icono" aria-hidden="true">🛡️</div>
          <h3>Compra protegida</h3>
          <p>Garantía de 6 meses en todos los productos del catálogo.</p>
        </article>
        <article className="franja">
          <div className="icono" aria-hidden="true">💳</div>
          <h3>Pago seguro</h3>
          <p>Tu cuenta y tus datos quedan protegidos en cada compra.</p>
        </article>
      </section>

      <section className="destacados">
        <header className="encabezado">
          <h2>Productos destacados</h2>
          <Link to="/catalogo">Ver todo el catálogo →</Link>
        </header>

        {cargando ? (
          <div className="text-center py-4">
            <Spinner animation="border" role="status" />
            <p className="text-muted mt-2">Cargando productos…</p>
          </div>
        ) : error ? (
          <Alert variant="danger">
            <Alert.Heading>No pudimos cargar los productos</Alert.Heading>
            <p>{error}</p>
            <Button variant="outline-danger" onClick={() => setIntento((n) => n + 1)}>
              Reintentar
            </Button>
          </Alert>
        ) : (
          <Row xs={1} sm={2} lg={4} className="g-3">
            {destacados.map((producto) => (
              <Col key={producto.id}>
                <TarjetaProducto producto={producto} onAgregar={onAgregar} />
              </Col>
            ))}
          </Row>
        )}
      </section>
    </>
  )
}
