import { useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Spinner from 'react-bootstrap/Spinner'

import '../css/Contacto.css'

// Mientras diga 'TU-CLAVE-AQUI', el formulario valida y simula el envío,
// para que puedas trabajar sin conexión.
const CLAVE_WEB3FORMS = 'TU-CLAVE-AQUI'

const FORMULARIO_VACIO = { nombre: '', correo: '', asunto: 'consulta', mensaje: '' }

// Devuelve un objeto con los errores encontrados (vacío si no hay errores).
function validar(datos) {
  const errores = {}

  if (datos.nombre.trim().length < 3) {
    errores.nombre = 'Escribe tu nombre completo (mínimo 3 caracteres).'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {
    errores.correo = 'Escribe un correo válido, por ejemplo nombre@dominio.cl'
  }
  if (datos.mensaje.trim().length < 10) {
    errores.mensaje = 'Cuéntanos un poco más: al menos 10 caracteres.'
  }

  return errores
}

export default function Contacto() {
  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [resultado, setResultado] = useState(null) // 'ok' | 'error' | null

  // Un solo manejador para todos los campos: usa el atributo name del input.
  function alEscribir(evento) {
    const { name, value } = evento.target
    setDatos((actual) => ({ ...actual, [name]: value }))
    if (errores[name]) {
      setErrores((actual) => ({ ...actual, [name]: undefined }))
    }
  }

  async function alEnviar(evento) {
    evento.preventDefault()

    const encontrados = validar(datos)
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return

    setEnviando(true)
    setResultado(null)

    try {
      if (CLAVE_WEB3FORMS === 'TU-CLAVE-AQUI') {
        await new Promise((listo) => setTimeout(listo, 1000))
      } else {
        const respuesta = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ access_key: CLAVE_WEB3FORMS, ...datos }),
        })
        if (!respuesta.ok) throw new Error('El servidor respondió con error')
      }
      setResultado('ok')
      setDatos(FORMULARIO_VACIO)
    } catch {
      setResultado('error')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="contacto">
      <h1>Contáctanos</h1>


      {resultado === 'ok' && (
        <Alert variant="success" dismissible onClose={() => setResultado(null)}>
          Mensaje enviado. Gracias por escribirnos.
        </Alert>
      )}
      {resultado === 'error' && (
        <Alert variant="danger" dismissible onClose={() => setResultado(null)}>
          No pudimos enviar el mensaje. Inténtalo de nuevo en unos minutos.
        </Alert>
      )}

      <Form noValidate onSubmit={alEnviar}>
        <Form.Group className="campo" controlId="nombre">
          <Form.Label>Nombre</Form.Label>
          <Form.Control name="nombre" value={datos.nombre} onChange={alEscribir} isInvalid={!!errores.nombre} />
          <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="campo" controlId="correo">
          <Form.Label>Correo</Form.Label>
          <Form.Control
            type="email"
            name="correo"
            value={datos.correo}
            onChange={alEscribir}
            isInvalid={!!errores.correo}
          />
          <Form.Control.Feedback type="invalid">{errores.correo}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="campo" controlId="asunto">
          <Form.Label>Asunto</Form.Label>
          <Form.Select name="asunto" value={datos.asunto} onChange={alEscribir}>
            <option value="consulta">Consulta sobre un producto</option>
            <option value="pedido">Estado de mi pedido</option>
            <option value="otro">Otro</option>
          </Form.Select>
        </Form.Group>

        <Form.Group className="campo" controlId="mensaje">
          <Form.Label>Mensaje</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            name="mensaje"
            value={datos.mensaje}
            onChange={alEscribir}
            isInvalid={!!errores.mensaje}
          />
          <Form.Control.Feedback type="invalid">{errores.mensaje}</Form.Control.Feedback>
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
