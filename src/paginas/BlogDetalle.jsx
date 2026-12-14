import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

import { formatearFecha } from '../datos/formato.js'
import { mensajeDeError } from '../servicios/errores.js'
import { listarBlogs, obtenerBlog } from '../servicios/blogs.js'
import '../css/Blogs.css'

export default function BlogDetalle() {
  const { id } = useParams()
  const navegar = useNavigate()

  const [blog, setBlog] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [noExiste, setNoExiste] = useState(false)
  // Entradas anterior y siguiente para poder recorrer el blog.
  const [vecinas, setVecinas] = useState({ anterior: null, siguiente: null })

  useEffect(() => {
    let ignorar = false

    async function cargar() {
      setCargando(true)
      setError(null)
      setNoExiste(false)
      try {
        const datos = await obtenerBlog(id)
        if (!ignorar) setBlog(datos)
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

  // Buscamos el listado para saber cuál es la entrada anterior y la siguiente.
  useEffect(() => {
    let ignorar = false

    async function cargarVecinas() {
      try {
        const datos = await listarBlogs()
        if (ignorar) return
        const indice = datos.findIndex((entrada) => entrada.id === Number(id))
        if (indice === -1) return
        setVecinas({
          anterior: indice > 0 ? datos[indice - 1] : null,
          siguiente: indice < datos.length - 1 ? datos[indice + 1] : null,
        })
      } catch {
        // Sin vecinas se omite la navegación entre entradas.
        if (!ignorar) setVecinas({ anterior: null, siguiente: null })
      }
    }

    cargarVecinas()
    return () => {
      ignorar = true
    }
  }, [id])

  if (cargando) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
        <p className="text-muted mt-2">Cargando entrada…</p>
      </div>
    )
  }

  if (noExiste) {
    return (
      <Alert variant="danger">
        <Alert.Heading>No encontramos esa entrada</Alert.Heading>
        <p>
          El identificador <code>{id}</code> no corresponde a ninguna publicación del blog.
        </p>
        <Button as={Link} to="/blogs" variant="outline-danger">
          Volver al blog
        </Button>
      </Alert>
    )
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>No pudimos cargar la entrada</Alert.Heading>
        <p className="mb-0">{error}</p>
      </Alert>
    )
  }

  // El contenido llega como un solo texto largo: lo partimos en párrafos.
  const parrafos = blog.contenido
    .split('. ')
    .map((parrafo) => parrafo.trim())
    .filter(Boolean)
    .map((parrafo) => (parrafo.endsWith('.') ? parrafo : `${parrafo}.`))

  return (
    <article className="blog-detalle">
      <Link to="/blogs" className="blog-volver">
        ← Volver a las entradas
      </Link>

      <img className="blog-portada" src={blog.imagen} alt={blog.titulo} />

      <span className="blog-fecha">{formatearFecha(blog.fecha)}</span>
      <h1>{blog.titulo}</h1>
      <p className="blog-bajada">{blog.descripcionCorta}</p>

      <div className="blog-contenido">
        {parrafos.map((parrafo, indice) => (
          <p key={indice}>{parrafo}</p>
        ))}
      </div>

      <nav className="blog-navegacion" aria-label="Otras entradas">
        {vecinas.anterior ? (
          <Link to={`/blogs/${vecinas.anterior.id}`} className="blog-vecina anterior">
            <span>← Entrada anterior</span>
            <strong>{vecinas.anterior.titulo}</strong>
          </Link>
        ) : (
          <span />
        )}
        {vecinas.siguiente ? (
          <Link to={`/blogs/${vecinas.siguiente.id}`} className="blog-vecina siguiente">
            <span>Siguiente entrada →</span>
            <strong>{vecinas.siguiente.titulo}</strong>
          </Link>
        ) : (
          <span />
        )}
      </nav>

      <div className="blog-acciones">
        <Button variant="outline-secondary" onClick={() => navegar('/blogs')}>
          Volver al blog
        </Button>
      </div>
    </article>
  )
}
