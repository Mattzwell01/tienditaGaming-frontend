import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Spinner from 'react-bootstrap/Spinner'

import { useSesion } from '../componentes/SesionProveedor.jsx'
import { mensajeDeError } from '../servicios/errores.js'
import { iniciarSesion } from '../servicios/auth.js'
import '../css/Login.css'

// Dominios aceptados en la tienda (los mismos que valida la API).
const DOMINIOS_PERMITIDOS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com']

const FORMULARIO_VACIO = { correo: '', password: '' }

// Reglas del formulario de inicio de sesión:
//   correo     requerido, máximo 100, formato válido, solo dominios permitidos
//   contraseña requerida, entre 4 y 10 caracteres
function validar(datos) {
  const errores = {}
  const correo = datos.correo.trim().toLowerCase()

  if (!correo) {
    errores.correo = 'Escribe tu correo.'
  } else if (correo.length > 100) {
    errores.correo = 'El correo admite hasta 100 caracteres.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errores.correo = 'El correo no tiene un formato válido.'
  } else if (!DOMINIOS_PERMITIDOS.some((dominio) => correo.endsWith('@' + dominio))) {
    errores.correo = 'Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com.'
  }

  if (!datos.password) {
    errores.password = 'Escribe tu contraseña.'
  } else if (datos.password.length < 4 || datos.password.length > 10) {
    errores.password = 'La contraseña debe tener entre 4 y 10 caracteres.'
  }

  return errores
}

export default function Login() {
  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({})
  const [tocado, setTocado] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)

  const { entrar } = useSesion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const aviso = ubicacion.state?.aviso
  const destinoPedido = ubicacion.state?.desde

  function alEscribir(evento) {
    const { name, value } = evento.target
    setDatos((actual) => ({ ...actual, [name]: value }))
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
    setTocado({ correo: true, password: true })
    setError(null)
    if (Object.keys(encontrados).length > 0) {
      return
    }

    setEnviando(true)
    try {
      const sesion = await iniciarSesion({
        correo: datos.correo.trim().toLowerCase(),
        password: datos.password,
      })
      entrar(sesion)

      // Redirección por rol: el administrador entra al panel, el cliente a la tienda.
      // Solo se vuelve a la ruta pedida si era una del panel y el usuario es admin.
      const esAdmin = sesion.rol === 'ADMIN'
      const destino = esAdmin
        ? destinoPedido?.startsWith('/admin')
          ? destinoPedido
          : '/admin'
        : '/'

      navegar(destino, { state: { aviso: `Bienvenido, ${sesion.nombre}.` } })
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  const mostrarError = (campo) => (tocado[campo] && errores[campo]) || null

  return (
    <section className="login">
      <div className="login-marca">
        <span className="login-logo">
          Game<span>Start</span>
        </span>
        <p className="login-lema">Ingresa a tu cuenta para comprar y gestionar pedidos.</p>
      </div>

      {aviso && (
        <Alert variant="info" dismissible onClose={() => navegar(ubicacion.pathname, { replace: true })}>
          {aviso}
        </Alert>
      )}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Form noValidate onSubmit={alEnviar}>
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
            autoComplete="email"
          />
          <Form.Control.Feedback type="invalid">{mostrarError('correo')}</Form.Control.Feedback>
        </Form.Group>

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
            autoComplete="current-password"
          />
          <Form.Control.Feedback type="invalid">{mostrarError('password')}</Form.Control.Feedback>
        </Form.Group>

        <Button type="submit" disabled={enviando} className="w-100">
          {enviando ? (
            <>
              <Spinner size="sm" animation="border" className="me-2" /> Entrando…
            </>
          ) : (
            'Iniciar sesión'
          )}
        </Button>

        <p className="login-pie">
          ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
        </p>
      </Form>
    </section>
  )
}
