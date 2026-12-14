import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'

import { formatearFecha } from '../datos/formato.js'
import { mensajeDeError } from '../servicios/errores.js'
import { listarBlogs } from '../servicios/blogs.js'
import '../css/Blogs.css'

export default function Blogs() {
  const [blogs, setBlogs] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0) // sube en 1 para "Reintentar"

  useEffect(() => {
    let ignorar = false

    async function cargar() {
      setCargando(true)
      setError(null)
      try {
        const datos = await listarBlogs()
        if (!ignorar) setBlogs(datos)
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

  return (
    <section className="blogs">
      <header className="encabezado">
        <h1>Blog</h1>
        <p>Guías, comparativas y recomendaciones del equipo de GameStart.</p>
      </header>

      {cargando ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" />
          <p className="text-muted mt-2">Cargando entradas…</p>
        </div>
      ) : error ? (
        <Alert variant="danger">
          <Alert.Heading>No pudimos cargar el blog</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={() => setIntento((n) => n + 1)}>
            Reintentar
          </Button>
        </Alert>
      ) : blogs.length === 0 ? (
        <div className="sin-resultados">
          <div className="icono" aria-hidden="true">📝</div>
          <p>Todavía no hay entradas publicadas.</p>
        </div>
      ) : (
        <Row xs={1} md={2} className="g-4">
          {blogs.map((blog) => (
            <Col key={blog.id}>
              <article className="blog-card">
                <Link to={`/blogs/${blog.id}`} className="blog-imagen">
                  <img src={blog.imagen} alt={blog.titulo} />
                </Link>
                <div className="blog-cuerpo">
                  <span className="blog-fecha">{formatearFecha(blog.fecha)}</span>
                  <h2>
                    <Link to={`/blogs/${blog.id}`}>{blog.titulo}</Link>
                  </h2>
                  <p className="blog-resumen">{blog.descripcionCorta}</p>
                  <Link className="blog-leer" to={`/blogs/${blog.id}`}>
                    Leer la entrada →
                  </Link>
                </div>
              </article>
            </Col>
          ))}
        </Row>
      )}
    </section>
  )
}
