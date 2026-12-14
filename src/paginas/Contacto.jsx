import { useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Spinner from 'react-bootstrap/Spinner'

import '../css/Contacto.css'

import { enviarContacto } from '../servicios/contacto.js'
import { mensajeDeError } from '../servicios/errores.js'

const FORMULARIO_VACIO = { nombre: '', correo: '', asunto: 'consulta', mensaje: '' }

// La API solo acepta correos de estos dominios (misma regla del backend).
const DOMINIOS_PERMITIDOS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com']

// Reglas del formulario de contacto (las mismas que valida la API):
//   nombre      requerido, entre 3 y 100 caracteres
//   correo      requerido, formato válido, hasta 100 caracteres y con dominio
//               @duoc.cl, @profesor.duoc.cl o @gmail.com
//   asunto      requerido
//   mensaje     requerido, entre 10 y 2000 caracteres
function validar(datos) {
  const errores = {}

  const nombre = datos.nombre.trim()
  if (!nombre) {
    errores.nombre = 'Escribe tu nombre completo.'
  } else if (nombre.length < 3) {
    errores.nombre = 'El nombre necesita al menos 3 caracteres.'
  } else if (nombre.length > 100) {
    errores.nombre = 'El nombre admite hasta 100 caracteres.'
  }

  const correo = datos.correo.trim()
  if (!correo) {
    errores.correo = 'Escribe tu correo para poder responderte.'
  } else if (correo.length > 100) {
    errores.correo = 'El correo admite hasta 100 caracteres.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errores.correo = 'Escribe un correo válido, por ejemplo nombre@duoc.cl'
  } else if (!DOMINIOS_PERMITIDOS.includes(correo.split('@')[1].toLowerCase())) {
    errores.correo = 'Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com'
  }

  if (!datos.asunto) {
    errores.asunto = 'Elige un asunto.'
  }

  const mensaje = datos.mensaje.trim()
  if (!mensaje) {
    errores.mensaje = 'Escribe tu mensaje.'
  } else if (mensaje.length < 10) {
    errores.mensaje = 'Cuéntanos un poco más: al menos 10 caracteres.'
  } else if (mensaje.length > 2000) {
    errores.mensaje = 'El mensaje admite hasta 2000 caracteres.'
  }

  return errores
}

export default function Contacto() {
  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({}) // { nombre: 'El mensaje…' }
  const [tocado, setTocado] = useState({}) // campos que el usuario ya dejó
  const [enviando, setEnviando] = useState(false)
  const [aviso, setAviso] = useState(null) // { tipo: 'ok' | 'error', texto }

  // Un solo manejador para todos los campos: usa el atributo name del input.
  function alEscribir(evento) {
    const { name, value } = evento.target
    setDatos((actual) => ({ ...actual, [name]: value }))
    // Solo se avisa de los campos que el usuario ya dejó.
    if (tocado[name]) {
      setErrores(validar({ ...datos, [name]: value }))
    }
  }

  function alSalir(evento) {
    const { name } = evento.target
    setTocado((actual) => ({ ...actual, [name]: true }))
    setErrores(validar(datos))
  }

  async function alEnviar(evento) {
    evento.preventDefault()

    const encontrados = validar(datos)
    setErrores(encontrados)
    setTocado(
      Object.keys(FORMULARIO_VACIO).reduce((mapa, clave) => ({ ...mapa, [clave]: true }), {}),
    )
    if (Object.keys(encontrados).length > 0) return

    setEnviando(true)
    setAviso(null)

    try {
      const guardado = await enviarContacto({
        nombre: datos.nombre.trim(),
        correo: datos.correo.trim(),
        asunto: datos.asunto,
        mensaje: datos.mensaje.trim(),
      })
      setAviso({
        tipo: 'ok',
        texto: `Mensaje enviado. Gracias por escribirnos. Número de registro ${guardado.id}.`,
      })
      setDatos(FORMULARIO_VACIO)
      setErrores({})
      setTocado({})
    } catch (e) {
      // 400: la API devuelve el mensaje por campo en data.campos.
      if (e.response?.status === 400 && e.response.data?.campos) {
        setErrores((actual) => ({ ...actual, ...e.response.data.campos }))
        setAviso({ tipo: 'error', texto: 'Revisa los datos marcados.' })
      } else {
        setAviso({ tipo: 'error', texto: mensajeDeError(e) })
      }
    } finally {
      setEnviando(false)
    }
  }

  const mostrarError = (campo) => (tocado[campo] && errores[campo]) || null

  return (
    <section className="contacto">
      <h1>Contáctanos</h1>
      <p className="intro">
        ¿Tienes dudas de un producto o de tu pedido? Escríbenos y te respondemos dentro de 24
        horas hábiles.
      </p>

      {aviso && (
        <Alert variant={aviso.tipo === 'ok' ? 'success' : 'danger'} dismissible onClose={() => setAviso(null)}>
          {aviso.texto}
        </Alert>
      )}

      <Form noValidate onSubmit={alEnviar}>
        <Form.Group className="campo" controlId="nombre">
          <Form.Label>Nombre</Form.Label>
          <Form.Control
            name="nombre"
            value={datos.nombre}
            onChange={alEscribir}
            onBlur={alSalir}
            isInvalid={!!mostrarError('nombre')}
            placeholder="Nombre Apellido"
          />
          <Form.Control.Feedback type="invalid">{mostrarError('nombre')}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="campo" controlId="correo">
          <Form.Label>Correo</Form.Label>
          <Form.Control
            type="email"
            name="correo"
            value={datos.correo}
            onChange={alEscribir}
            onBlur={alSalir}
            isInvalid={!!mostrarError('correo')}
            placeholder="nombre@duoc.cl"
          />
          <Form.Control.Feedback type="invalid">{mostrarError('correo')}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="campo" controlId="asunto">
          <Form.Label>Asunto</Form.Label>
          <Form.Select
            name="asunto"
            value={datos.asunto}
            onChange={alEscribir}
            onBlur={alSalir}
            isInvalid={!!mostrarError('asunto')}
          >
            <option value="consulta">Consulta sobre un producto</option>
            <option value="pedido">Estado de mi pedido</option>
            <option value="otro">Otro</option>
          </Form.Select>
          <Form.Control.Feedback type="invalid">{mostrarError('asunto')}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="campo" controlId="mensaje">
          <Form.Label>Mensaje</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            name="mensaje"
            value={datos.mensaje}
            onChange={alEscribir}
            onBlur={alSalir}
            isInvalid={!!mostrarError('mensaje')}
            placeholder="Cuéntanos en detalle qué necesitas."
          />
          <Form.Control.Feedback type="invalid">{mostrarError('mensaje')}</Form.Control.Feedback>
          <Form.Text className="contador">{datos.mensaje.length}/2000</Form.Text>
        </Form.Group>

        <Button type="submit" disabled={enviando}>
          {enviando ? (
            <>
              <Spinner size="sm" animation="border" className="me-2" /> Enviando…
            </>
          ) : (
            'Enviar mensaje'
          )}
        </Button>
      </Form>
    </section>
  )
}
