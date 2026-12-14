import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'

import "../css/FormularioProducto.css"

import { categorias, rutaImagen } from '../datos/productos.js'
import { mensajeDeError } from '../servicios/errores.js'
import { actualizarProducto, crearProducto, obtenerProducto } from '../servicios/productos.js'

const FORMULARIO_VACIO = {
  nombre: '',
  categoria: 'consola',
  precio: '',
  stock: '',
  descripcion: '',
  imagen: '',
}

// Reglas del formulario de productos (las mismas que valida la API):
//   nombre       requerido, máximo 100 caracteres
//   categoría    requerida
//   precio       requerido, número mayor que cero
//   stock        requerido, número entero igual o mayor que cero
//   descripción  opcional, hasta 300 caracteres
//   imagen       opcional; si se escribe, una dirección http/https o una ruta
//                interna del proyecto (src/assets/...)
function validar(datos) {
  const errores = {}

  if (!datos.nombre.trim()) {
    errores.nombre = 'Escribe el nombre del producto.'
  } else if (datos.nombre.trim().length > 100) {
    errores.nombre = 'El nombre admite hasta 100 caracteres.'
  }

  if (!datos.categoria) {
    errores.categoria = 'Elige una categoría.'
  }

  if (datos.precio === '') {
    errores.precio = 'Escribe el precio.'
  } else if (Number.isNaN(Number(datos.precio))) {
    errores.precio = 'El precio debe ser un número.'
  } else if (Number(datos.precio) <= 0) {
    errores.precio = 'El precio debe ser mayor que cero.'
  }

  if (datos.stock === '') {
    errores.stock = 'Escribe el stock.'
  } else if (Number.isNaN(Number(datos.stock))) {
    errores.stock = 'El stock debe ser un número.'
  } else if (!Number.isInteger(Number(datos.stock))) {
    errores.stock = 'El stock debe ser un número entero.'
  } else if (Number(datos.stock) < 0) {
    errores.stock = 'El stock no puede ser negativo.'
  }

  if (datos.descripcion.length > 300) {
    errores.descripcion = 'La descripción admite hasta 300 caracteres.'
  }

  const imagen = datos.imagen.trim()
  if (imagen) {
    const esUrl = /^https?:\/\/.+/.test(imagen)
    const esRutaInterna = imagen.startsWith('src/') || imagen.startsWith('/')
    if (!esUrl && !esRutaInterna) {
      errores.imagen = 'La imagen debe ser una dirección https:// o una ruta de src/assets.'
    }
  }

  return errores
}

// Un solo formulario para crear (/admin/nuevo) y editar (/admin/editar/:id).
// Si la URL trae id, estamos editando.
export default function FormularioProducto() {
  const { id } = useParams()
  const esEdicion = id !== undefined
  const navegar = useNavigate()

  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)
  const [erroresCampos, setErroresCampos] = useState({}) // { precio: 'El precio debe…' }
  const [tocado, setTocado] = useState({}) // campos que el usuario ya dejó
  const [imagenRota, setImagenRota] = useState(false) // la URL escrita no cargó

  // Al editar, primero traemos el producto y llenamos el formulario.
  useEffect(() => {
    if (!esEdicion) return
    let ignorar = false

    async function cargar() {
      try {
        const producto = await obtenerProducto(id)
        // Los inputs trabajan con texto: convertimos los números a String.
        if (!ignorar) {
          setDatos({
            nombre: producto.nombre,
            categoria: producto.categoria,
            precio: String(producto.precio),
            stock: String(producto.stock),
            descripcion: producto.descripcion ?? '',
            imagen: producto.imagen ?? '',
          })
        }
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
  }, [id, esEdicion])

  // Si se corrige la URL de la imagen, la vista previa vuelve a intentarlo.
  useEffect(() => {
    setImagenRota(false)
  }, [datos.imagen])

  // La imagen puede ser una URL de internet o una ruta dentro de src/assets.
  const urlImagen = datos.imagen.trim()
  const vistaImagen = urlImagen ? rutaImagen({ imagen: urlImagen }) : null

  function alEscribir(evento) {
    const { name, value } = evento.target
    setDatos((actual) => ({ ...actual, [name]: value }))
    // Solo se muestra el error de un campo que el usuario ya dejó.
    // Se revalida todo el formulario: así el error de un campo desaparece
    // apenas se corrige, en vez de quedar pegado.
    if (tocado[name]) {
      setErroresCampos(validar({ ...datos, [name]: value }))
    }
  }

  function alSalir(evento) {
    const { name } = evento.target
    setTocado((actual) => ({ ...actual, [name]: true }))
    setErroresCampos(validar(datos))
  }

  async function alGuardar(evento) {
    evento.preventDefault()

    // Primero validamos en el navegador: si algo está mal, no se envía nada.
    const encontrados = validar(datos)
    setErroresCampos(encontrados)
    setTocado(
      Object.keys(FORMULARIO_VACIO).reduce((mapa, clave) => ({ ...mapa, [clave]: true }), {}),
    )
    setError(null)
    if (Object.keys(encontrados).length > 0) {
      return
    }

    setGuardando(true)
    try {
      // Lo que viaja a la API: números como números.
      const producto = {
        ...datos,
        precio: datos.precio === '' ? null : Number(datos.precio),
        stock: datos.stock === '' ? null : Number(datos.stock),
      }

      const guardado = esEdicion
        ? await actualizarProducto(id, producto)
        : await crearProducto(producto)
      navegar('/admin', { state: { aviso: `Se guardó «${guardado.nombre}».` } })
    } catch (e) {
      setError(mensajeDeError(e))
      // 400: la API devuelve el mensaje por campo en data.campos.
      if (e.response?.status === 400) {
        setErroresCampos((actual) => ({ ...actual, ...(e.response.data?.campos ?? {}) }))
      }
    } finally {
      setGuardando(false)
    }
  }

  const mostrarError = (campo) => (tocado[campo] && erroresCampos[campo]) || null

  if (cargando) {
    return (
      <section className="formulario-producto">
        <div className="cargando-formulario">
          <Spinner animation="border" role="status" />
        </div>
      </section>
    )
  }

  return (
    <section className="formulario-producto">
      <header className="encabezado">
        <h1>{esEdicion ? 'Editar producto' : 'Nuevo producto'}</h1>
      </header>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form noValidate onSubmit={alGuardar}>
        <Row className="g-3">
          <Col xs={12} md={9}>
            <Form.Group className="campo" controlId="nombre">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                name="nombre"
                value={datos.nombre}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('nombre')}
                placeholder="PlayStation 5 Slim"
              />
              <Form.Control.Feedback type="invalid">{mostrarError('nombre')}</Form.Control.Feedback>
            </Form.Group>
          </Col>
          <Col xs={12} md={3}>
            <Form.Group className="campo" controlId="imagen">
              <Form.Label>URL de la imagen</Form.Label>
              <div className="imagen-vista">
                {vistaImagen && !imagenRota ? (
                  <img
                    className="imagen-vista-img"
                    src={vistaImagen}
                    alt="Vista previa de la imagen"
                    onError={() => setImagenRota(true)}
                  />
                ) : (
                  <span className="imagen-vacia">
                    {urlImagen ? 'No se pudo cargar' : 'Sin imagen'}
                  </span>
                )}
              </div>
              <Form.Control
                type="url"
                name="imagen"
                value={datos.imagen}
                onChange={alEscribir}
                onBlur={alSalir}
                placeholder="https://…"
                isInvalid={!!mostrarError('imagen')}
              />
              <Form.Control.Feedback type="invalid">{mostrarError('imagen')}</Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col xs={12} md={4}>
            <Form.Group className="campo" controlId="categoria">
              <Form.Label>Categoría</Form.Label>
              <Form.Select
                name="categoria"
                value={datos.categoria}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('categoria')}
              >
                {categorias.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {categoria}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{mostrarError('categoria')}</Form.Control.Feedback>
            </Form.Group>
          </Col>
          <Col xs={6} md={4}>
            <Form.Group className="campo" controlId="precio">
              <Form.Label>Precio (CLP)</Form.Label>
              <Form.Control
                type="number"
                name="precio"
                value={datos.precio}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('precio')}
                placeholder="549990"
              />
              <Form.Control.Feedback type="invalid">{mostrarError('precio')}</Form.Control.Feedback>
            </Form.Group>
          </Col>
          <Col xs={6} md={4}>
            <Form.Group className="campo" controlId="stock">
              <Form.Label>Stock</Form.Label>
              <Form.Control
                type="number"
                name="stock"
                value={datos.stock}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('stock')}
                placeholder="12"
              />
              <Form.Control.Feedback type="invalid">{mostrarError('stock')}</Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col xs={12}>
            <Form.Group className="campo" controlId="descripcion">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="descripcion"
                value={datos.descripcion}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('descripcion')}
              />
              <Form.Control.Feedback type="invalid">{mostrarError('descripcion')}</Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        <div className="acciones">
          <Button type="submit" disabled={guardando}>
            {guardando ? 'Guardando…' : esEdicion ? 'Guardar cambios' : 'Crear producto'}
          </Button>
          <Button as={Link} to="/admin" variant="outline-secondary">
            Cancelar
          </Button>
        </div>
      </Form>
    </section>
  )
}
