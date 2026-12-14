import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

import { formatearFecha } from '../datos/formato.js'
import { mensajeDeError } from '../servicios/errores.js'
import { eliminarUsuario, listarUsuarios } from '../servicios/usuarios.js'
import MenuAdmin from '../componentes/MenuAdmin.jsx'
import '../css/Admin.css'

export default function AdminUsuarios() {
  const ubicacion = useLocation()
  const [aviso, setAviso] = useState(ubicacion.state?.aviso ?? null)
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let ignorar = false

    async function cargar() {
      try {
        const datos = await listarUsuarios()
        if (!ignorar) setUsuarios(datos)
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
  }, [])

  async function eliminar(usuario) {
    if (!window.confirm(`¿Eliminar la cuenta de «${usuario.nombre}»? No se puede deshacer.`)) return

    try {
      await eliminarUsuario(usuario.id)
      setUsuarios((actual) => actual.filter((u) => u.id !== usuario.id))
      setAviso(`Se eliminó la cuenta de «${usuario.nombre}».`)
    } catch (e) {
      setError(mensajeDeError(e))
    }
  }

  const administradores = usuarios.filter((u) => u.rol === 'ADMIN').length
  const clientes = usuarios.length - administradores

  return (
    <div className="admin-panel">
      <MenuAdmin />

      <section className="admin-contenido">
        <header className="admin-header">
          <h1>Administrar usuarios</h1>
        </header>

        {aviso && (
          <Alert variant="success" dismissible onClose={() => setAviso(null)}>
            {aviso}
          </Alert>
        )}
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <div className="tarjetas-valor">
          <article className="tarjeta-valor">
            <h6>Cuentas</h6>
            <div className="valor primario">{usuarios.length}</div>
            <div className="pie">registradas</div>
          </article>

          <article className="tarjeta-valor">
            <h6>Administradores</h6>
            <div className="valor">{administradores}</div>
            <div className="pie">con acceso al panel</div>
          </article>

          <article className="tarjeta-valor">
            <h6>Clientes</h6>
            <div className="valor">{clientes}</div>
            <div className="pie">cuentas de tienda</div>
          </article>
        </div>

        <div className="panel-tabla">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="mb-0">Listado de usuarios</h3>
            <Button as={Link} to="/admin/usuarios/nuevo" size="sm">
              + Nuevo usuario
            </Button>
          </div>

          {cargando ? (
            <div className="cargando">
              <Spinner animation="border" size="sm" role="status" /> Cargando usuarios…
            </div>
          ) : usuarios.length === 0 ? (
            <p className="text-muted mb-0">Todavía no hay usuarios registrados.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle tabla-admin">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Rol</th>
                    <th>Región / Comuna</th>
                    <th>Registro</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id}>
                      <td>
                        <strong>{usuario.nombre}</strong>
                        <div className="text-muted small">{usuario.correo}</div>
                      </td>
                      <td>
                        <span className={`marca-categoria ${usuario.rol === 'ADMIN' ? 'rol-admin' : ''}`}>
                          {usuario.rol === 'ADMIN' ? 'Administrador' : 'Cliente'}
                        </span>
                      </td>
                      <td>
                        {usuario.region} · {usuario.comuna}
                      </td>
                      <td>{formatearFecha(usuario.fechaRegistro)}</td>
                      <td className="text-end text-nowrap">
                        <Button
                          as={Link}
                          to={`/admin/usuarios/${usuario.id}`}
                          size="sm"
                          variant="outline-secondary"
                          className="me-2"
                        >
                          Ver
                        </Button>
                        <Button
                          as={Link}
                          to={`/admin/usuarios/editar/${usuario.id}`}
                          size="sm"
                          variant="outline-primary"
                          className="me-2"
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => eliminar(usuario)}
                        >
                          Eliminar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
