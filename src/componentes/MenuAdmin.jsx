import { NavLink } from 'react-router'

import '../css/Admin.css'

// Menú lateral del panel de administración. Lo usan el listado y el formulario.
export default function MenuAdmin() {
  // NavLink pone la clase "active" sola cuando la ruta está activa.
  const clase = ({ isActive }) => (isActive ? 'admin-enlace active' : 'admin-enlace')

  return (
    <aside className="admin-lateral">
      <div className="admin-titulo">
        Administración
      </div>
      <p className="admin-subtitulo"></p>

      <nav className="admin-menu">
        <NavLink to="/admin" end className={clase}>
          <span aria-hidden="true"></span> Productos
        </NavLink>
        <NavLink to="/admin/nuevo" className={clase}>
          <span aria-hidden="true"></span> Nuevo producto
        </NavLink>
        <NavLink to="/admin/usuarios" end className={clase}>
          <span aria-hidden="true"></span> Usuarios
        </NavLink>
        <NavLink to="/admin/usuarios/nuevo" className={clase}>
          <span aria-hidden="true"></span> Nuevo usuario
        </NavLink>
        <NavLink to="/catalogo" className={clase}>
          <span aria-hidden="true"></span> Ver tienda
        </NavLink>
      </nav>

      <NavLink to="/" className="admin-volver">
        ← Volver al inicio
      </NavLink>
    </aside>
  )
}
