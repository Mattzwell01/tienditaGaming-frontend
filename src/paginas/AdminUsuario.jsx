import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

import { formatearFecha } from '../datos/formato.js'
import { mensajeDeError } from '../servicios/errores.js'
import { obtenerUsuario } from '../servicios/usuarios.js'
import MenuAdmin from '../componentes/MenuAdmin.jsx'
import '../css/Admin.css'

export default function AdminUsuario() {
  const { id } = useParams()
  const navegar = useNavigate()

  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [noExiste, setNoExiste] = useState(false)

  useEffect(() => {
    let ignorar = false

    async function cargar() {
      setCargando(true)
      setError(null)
      setNoExiste(false)
      try {
        const datos = await obtenerUsuario(id)
        if (!ignorar) setUsuario(datos)
      } catch (e) {
        if (ignorar) return
        const estado = e.response?.status
        if (estado === 404) {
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

  if (cargando) {
    return (
      <div className="admin-panel">
        <MenuAdmin />
        <section className="admin-contenido">
          <div className="cargando">
            <Spinner animation="border" size="sm" role="status" /> Cargando usuario…
          </div>
        </section>
      </div>
    )
  }

  if (noExiste) {
    return (
      <div className="admin-panel">
        <MenuAdmin />
        <section className="admin-contenido">
          <Alert variant="danger">
            <Alert.Heading>No encontramos ese usuario</Alert.Heading>
            <p>El identificador {id} no corresponde a ninguna cuenta registrada.</p>
            <Button as={Link} to="/admin/usuarios" variant="outline-danger">
              Volver al listado
            </Button>
          </Alert>
        </section>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-panel">
        <MenuAdmin />
        <section className="admin-contenido">
          <Alert variant="danger">
            <Alert.Heading>No pudimos cargar el usuario</Alert.Heading>
            <p className="mb-0">{error}</p>
          </Alert>
        </section>
      </div>
    )
  }

  const iniciales = usuario.nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('')

  return (
    <div className="admin-panel">
      <MenuAdmin />

      <section className="admin-contenido">
        <header className="admin-header">
          <h1>Detalle del usuario</h1>
        </header>

        <div className="panel-tabla">
          <div className="ficha-usuario">
            <div className="avatar" aria-hidden="true">
              {iniciales}
            </div>
            <h2>{usuario.nombre}</h2>
            <span className="rol">
              {usuario.rol === 'ADMIN' ? 'Administrador' : 'Cliente'}
            </span>

            <dl>
              <dt>Correo</dt>
              <dd>{usuario.correo}</dd>

              <dt>Teléfono</dt>
              <dd>{usuario.telefono || 'Sin teléfono'}</dd>

              <dt>Región</dt>
              <dd>{usuario.region}</dd>

              <dt>Comuna</dt>
              <dd>{usuario.comuna}</dd>

              <dt>Fecha de registro</dt>
              <dd>{formatearFecha(usuario.fechaRegistro)}</dd>
            </dl>

            <div className="acciones">
              <Button as={Link} to={`/admin/usuarios/editar/${usuario.id}`}>
                Editar
              </Button>
              <Button
                variant="outline-secondary"
                onClick={() => navegar('/admin/usuarios')}
              >
                Volver al listado
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
