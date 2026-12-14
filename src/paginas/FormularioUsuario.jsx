import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'

import { comunasDe, regiones } from '../datos/regiones.js'
import { mensajeDeError } from '../servicios/errores.js'
import { actualizarUsuario, crearUsuario, obtenerUsuario } from '../servicios/usuarios.js'
import '../css/FormularioProducto.css'
import '../css/Admin.css'

const DOMINIOS_PERMITIDOS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com']

const FORMULARIO_VACIO = {
  nombre: '',
  correo: '',
  telefono: '',
  region: '',
  comuna: '',
  rol: 'CLIENTE',
  password: '',
}

// Reglas del formulario de usuarios del panel:
//   nombre       requerido, máximo 100 caracteres
//   correo       requerido, máximo 100, formato válido, solo dominios permitidos
//   teléfono     opcional; si se escribe, entre 8 y 15 dígitos
//   región       requerida
//   comuna        requerida y debe pertenecer a la región elegida
//   rol          requerido (ADMIN o CLIENTE)
//   contraseña   al crear, requerida de 4 a 10 caracteres; al editar es
//                opcional y si se deja vacía se mantiene la actual
function validar(datos, esEdicion) {
  const errores = {}
  const correo = datos.correo.trim().toLowerCase()

  if (!datos.nombre.trim()) {
    errores.nombre = 'Escribe el nombre del usuario.'
  } else if (datos.nombre.trim().length > 100) {
    errores.nombre = 'El nombre admite hasta 100 caracteres.'
  }

  if (!correo) {
    errores.correo = 'Escribe el correo.'
  } else if (correo.length > 100) {
    errores.correo = 'El correo admite hasta 100 caracteres.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errores.correo = 'El correo no tiene un formato válido.'
  } else if (!DOMINIOS_PERMITIDOS.some((dominio) => correo.endsWith('@' + dominio))) {
    errores.correo = 'Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com.'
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

  if (!datos.rol) {
    errores.rol = 'Elige un rol.'
  }

  if (datos.password) {
    if (datos.password.length < 4 || datos.password.length > 10) {
      errores.password = 'La contraseña debe tener entre 4 y 10 caracteres.'
    }
  } else if (!esEdicion) {
    errores.password = 'Escribe una contraseña (entre 4 y 10 caracteres).'
  }

  return errores
}

// Un solo formulario para crear (/admin/usuarios/nuevo) y editar
// (/admin/usuarios/editar/:id). Si la URL trae id, estamos editando.
export default function FormularioUsuario() {
  const { id } = useParams()
  const esEdicion = id !== undefined
  const navegar = useNavigate()

  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)
  const [erroresCampos, setErroresCampos] = useState({})
  const [tocado, setTocado] = useState({})

  useEffect(() => {
    if (!esEdicion) return
    let ignorar = false

    async function cargar() {
      try {
        const usuario = await obtenerUsuario(id)
        if (!ignorar) {
          setDatos({
            nombre: usuario.nombre ?? '',
            correo: usuario.correo ?? '',
            telefono: usuario.telefono ?? '',
            region: usuario.region ?? '',
            comuna: usuario.comuna ?? '',
            rol: usuario.rol ?? 'CLIENTE',
            password: '',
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
    if (tocado[name]) {
      setErroresCampos(validar({ ...datos, [name]: value }, esEdicion))
    }
  }

  function alSalir(evento) {
    const { name } = evento.target
    setTocado((actual) => ({ ...actual, [name]: true }))
    setErroresCampos(validar(datos, esEdicion))
  }

  async function alGuardar(evento) {
    evento.preventDefault()

    const encontrados = validar(datos, esEdicion)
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
      const payload = {
        nombre: datos.nombre.trim(),
        correo: datos.correo.trim().toLowerCase(),
        telefono: datos.telefono.trim() ? datos.telefono.trim() : null,
        region: datos.region,
        comuna: datos.comuna,
        rol: datos.rol,
        // Al editar, si el campo va vacío se mantiene la contraseña actual.
        password: datos.password ? datos.password : null,
      }

      const guardado = esEdicion
        ? await actualizarUsuario(id, payload)
        : await crearUsuario(payload)

      navegar('/admin/usuarios', {
        state: { aviso: `Se guardó «${guardado.nombre}».` },
      })
    } catch (e) {
      setError(mensajeDeError(e))
      // 400: la API devuelve el mensaje por campo en data.campos.
      if (e.response?.status === 400) {
        setErroresCampos((actual) => ({ ...actual, ...(e.response.data?.campos ?? {}) }))
      }
      // 409: el correo ya está registrado en otra cuenta.
      if (e.response?.status === 409) {
        setErroresCampos((actual) => ({ ...actual, correo: 'Ese correo ya está registrado.' }))
      }
    } finally {
      setGuardando(false)
    }
  }

  const mostrarError = (campo) => erroresCampos[campo] || null
  const comunas = datos.region ? comunasDe(datos.region) : []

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
        <h1>{esEdicion ? 'Editar usuario' : 'Nuevo usuario'}</h1>
      </header>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form noValidate onSubmit={alGuardar}>
        <Row className="g-3">
          <Col xs={12} md={6}>
            <Form.Group className="campo" controlId="nombre">
              <Form.Label>Nombre</Form.Label>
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
            <Form.Group className="campo" controlId="rol">
              <Form.Label>Rol</Form.Label>
              <Form.Select
                name="rol"
                value={datos.rol}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('rol')}
              >
                <option value="CLIENTE">Cliente</option>
                <option value="ADMIN">Administrador</option>
              </Form.Select>
              <Form.Control.Feedback type="invalid">{mostrarError('rol')}</Form.Control.Feedback>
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

          <Col xs={12} md={6}>
            <Form.Group className="campo" controlId="password">
              <Form.Label>
                Contraseña {esEdicion ? '(opcional, vacío = se mantiene)' : ''}
              </Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={datos.password}
                onChange={alEscribir}
                onBlur={alSalir}
                isInvalid={!!mostrarError('password')}
                placeholder="Entre 4 y 10 caracteres"
                autoComplete="new-password"
              />
              <Form.Control.Feedback type="invalid">{mostrarError('password')}</Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        <div className="acciones">
          <Button type="submit" disabled={guardando}>
            {guardando ? 'Guardando…' : esEdicion ? 'Guardar cambios' : 'Crear usuario'}
          </Button>
          <Button as={Link} to="/admin/usuarios" variant="outline-secondary">
            Cancelar
          </Button>
        </div>
      </Form>
    </section>
  )
}
