import { useState } from 'react'
import { Link } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'

import { useSesion } from '../componentes/SesionProveedor.jsx'
import { comunasDe, regiones } from '../datos/regiones.js'
import { mensajeDeError } from '../servicios/errores.js'
import { registrar } from '../servicios/auth.js'
import '../css/Registro.css'

// Dominios aceptados en la tienda (los mismos que valida la API).
const DOMINIOS_PERMITIDOS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com']

const FORMULARIO_VACIO = {
  nombre: '',
  correo: '',
  correoConfirmacion: '',
  password: '',
  passwordConfirmacion: '',
  telefono: '',
  region: '',
  comuna: '',
}

// Reglas del formulario de registro:
//   nombre          requerido, máximo 100 caracteres
//   correo          requerido, máximo 100, formato válido, solo dominios permitidos
//   confirmar correo  debe ser igual al correo
//   contraseña      requerida, entre 4 y 10 caracteres
//   confirmar contraseña  debe ser igual a la contraseña
//   teléfono        opcional; si se escribe, entre 8 y 15 dígitos
//   región/comuna   obligatorias, y la comuna debe ser de la región elegida
function validar(datos) {
  const errores = {}
  const correo = datos.correo.trim().toLowerCase()
  const confirmacion = datos.correoConfirmacion.trim().toLowerCase()

  if (!datos.nombre.trim()) {
    errores.nombre = 'Escribe tu nombre completo.'
  } else if (datos.nombre.trim().length > 100) {
    errores.nombre = 'El nombre admite hasta 100 caracteres.'
  }

  if (!correo) {
    errores.correo = 'Escribe tu correo.'
  } else if (correo.length > 100) {
    errores.correo = 'El correo admite hasta 100 caracteres.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errores.correo = 'El correo no tiene un formato válido.'
  } else if (!DOMINIOS_PERMITIDOS.some((dominio) => correo.endsWith('@' + dominio))) {
    errores.correo = 'Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com.'
  }

  if (!confirmacion) {
    errores.correoConfirmacion = 'Repite el correo.'
  } else if (correo && confirmacion !== correo) {
    errores.correoConfirmacion = 'Los correos no coinciden.'
  }

  if (!datos.password) {
    errores.password = 'Escribe una contraseña.'
  } else if (datos.password.length < 4 || datos.password.length > 10) {
    errores.password = 'La contraseña debe tener entre 4 y 10 caracteres.'
  }

  if (!datos.passwordConfirmacion) {
    errores.passwordConfirmacion = 'Repite la contraseña.'
  } else if (datos.password !== datos.passwordConfirmacion) {
    errores.passwordConfirmacion = 'Las contraseñas no coinciden.'
  }

  if (datos.telefono.trim()) {
    const digitos = datos.telefono.replace(/\D/g, '')
    if (digitos.length < 8 || digitos.length > 15) {
      errores.telefono = 'El teléfono debe tener entre 8 y 15 dígitos.'
    }
  }

  if (!datos.region) {
    errores.region = 'Elige una región.'
  }

  if (!datos.comuna) {
    errores.comuna = 'Elige una comuna.'
  } else if (datos.region && !comunasDe(datos.region).includes(datos.comuna)) {
    errores.comuna = 'La comuna no pertenece a la región elegida.'
  }

  return errores
}

export default function Registro() {
  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({})
  const [tocado, setTocado] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [resultado, setResultado] = useState(null) // 'ok' | null
  const [error, setError] = useState(null)
  const { entrar } = useSesion()

  function alEscribir(evento) {
    const { name, value } = evento.target
    setDatos((actual) => {
      const nuevos = { ...actual, [name]: value }
      // Si cambia la región, la comuna anterior ya no corresponde.
      if (name === 'region') {
        nuevos.comuna = ''
      }
      return nuevos
    })
    // Solo se muestra el error de un campo que ya se tocó.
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
    setTocado(Object.keys(FORMULARIO_VACIO).reduce((mapa, clave) => ({ ...mapa, [clave]: true }), {}))
    setError(null)
    if (Object.keys(encontrados).length > 0) {
      return
    }

    setEnviando(true)
    try {
      const sesion = await registrar({
        nombre: datos.nombre.trim(),
        correo: datos.correo.trim().toLowerCase(),
        password: datos.password,
        telefono: datos.telefono.trim() ? datos.telefono.trim() : null,
        region: datos.region,
        comuna: datos.comuna,
      })
      // La API devuelve el token al crear la cuenta: la sesión queda abierta.
      entrar(sesion)
      setResultado('ok')
      setDatos(FORMULARIO_VACIO)
      setTocado({})
    } catch (e) {
      setError(mensajeDeError(e))
      // 400: la API devuelve el mensaje por campo en data.campos.
      if (e.response?.status === 400) {
        setErrores((actual) => ({ ...actual, ...(e.response.data?.campos ?? {}) }))
      }
    } finally {
      setEnviando(false)
    }
  }

  const mostrarError = (campo) => (tocado[campo] && errores[campo]) || null
  const comunas = datos.region ? comunasDe(datos.region) : []

  return (
    <section className="registro">
      <header className="encabezado">
        <h1>Crear cuenta</h1>
        <p className="intro">
          Regístrate para guardar tus pedidos y comprar más rápido la próxima vez.
        </p>
      </header>

      {resultado === 'ok' && (
        <Alert variant="success" dismissible onClose={() => setResultado(null)}>
          ¡Cuenta creada! Ya iniciaste sesión con tu correo y contraseña.{' '}
          <Link to="/catalogo">Ir al catálogo</Link>
        </Alert>
      )}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Form noValidate onSubmit={alEnviar}>
        <Row className="g-3">
          <Col xs={12} md={6}>
            <Form.Group className="campo" controlId="nombre">
              <Form.Label>Nombre completo</Form.Label>
              <Form.Control
                name="nombre"
                value={datos.nombre}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('nombre')}
                placeholder="Ana Pérez"
              />
              <Form.Control.Feedback type="invalid">{mostrarError('nombre')}</Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group className="campo" controlId="telefono">
              <Form.Label>Teléfono (opcional)</Form.Label>
              <Form.Control
                name="telefono"
                value={datos.telefono}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('telefono')}
                placeholder="+56912345678"
              />
              <Form.Control.Feedback type="invalid">{mostrarError('telefono')}</Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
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
              <Form.Text className="ayuda">
                Solo aceptamos @duoc.cl, @profesor.duoc.cl y @gmail.com.
              </Form.Text>
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group className="campo" controlId="correoConfirmacion">
              <Form.Label>Confirmar correo</Form.Label>
              <Form.Control
                type="email"
                name="correoConfirmacion"
                value={datos.correoConfirmacion}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('correoConfirmacion')}
                placeholder="Repite tu correo"
              />
              <Form.Control.Feedback type="invalid">
                {mostrarError('correoConfirmacion')}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group className="campo" controlId="password">
              <Form.Label>Contraseña</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={datos.password}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('password')}
                placeholder="Entre 4 y 10 caracteres"
              />
              <Form.Control.Feedback type="invalid">{mostrarError('password')}</Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group className="campo" controlId="passwordConfirmacion">
              <Form.Label>Confirmar contraseña</Form.Label>
              <Form.Control
                type="password"
                name="passwordConfirmacion"
                value={datos.passwordConfirmacion}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('passwordConfirmacion')}
                placeholder="Repite la contraseña"
              />
              <Form.Control.Feedback type="invalid">
                {mostrarError('passwordConfirmacion')}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group className="campo" controlId="region">
              <Form.Label>Región</Form.Label>
              <Form.Select
                name="region"
                value={datos.region}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('region')}
              >
                <option value="">Selecciona una región</option>
                {regiones.map((item) => (
                  <option key={item.region} value={item.region}>
                    {item.region}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{mostrarError('region')}</Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group className="campo" controlId="comuna">
              <Form.Label>Comuna</Form.Label>
              <Form.Select
                name="comuna"
                value={datos.comuna}
                onChange={alEscribir}
                onBlur={alSalir}
                disabled={!datos.region}
                isInvalid={!!mostrarError('comuna')}
              >
                <option value="">
                  {datos.region ? 'Selecciona una comuna' : 'Elige primero una región'}
                </option>
                {comunas.map((comuna) => (
                  <option key={comuna} value={comuna}>
                    {comuna}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{mostrarError('comuna')}</Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        <div className="acciones">
          <Button type="submit" disabled={enviando}>
            {enviando ? (
              <>
                <Spinner size="sm" animation="border" className="me-2" /> Creando cuenta…
              </>
            ) : (
              'Crear cuenta'
            )}
          </Button>
          <Button as={Link} to="/" variant="outline-secondary">
            Volver al inicio
          </Button>
        </div>
      </Form>
    </section>
  )
}
