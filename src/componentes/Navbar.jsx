import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'

import { useSesion } from './SesionProveedor.jsx'
import { cerrarSesionRemoto } from '../servicios/auth.js'
import '../css/Navbar.css'

export default function BarraNavegacion({ unidadesEnCarrito }) {
  const [busqueda, setBusqueda] = useState('')
  const navegar = useNavigate()
  const { sesion, salir, esAdmin } = useSesion()

  function buscar(evento) {
    evento.preventDefault()
    const texto = busqueda.trim()
    navegar(texto ? `/catalogo?buscar=${encodeURIComponent(texto)}` : '/catalogo')
  }

  // Cierra la sesión en el servidor y en el navegador.
  async function cerrar() {
    if (sesion?.token) {
      await cerrarSesionRemoto(sesion.token)
    }
    // Salimos del panel antes de borrar la sesión: si no, el guard de rutas
    // vuelve a mandar al login.
    navegar('/')
    salir()
  }

  return (
    <header className="header">
      <div className="logo" onClick={() => navegar('/')}>
        Game<span>Start</span>
      </div>

      <nav className="navbar">
        <ul className="nav-links">
          <li>
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'activo' : '')}>
              Inicio
            </NavLink>
          </li>
          <li>
            <NavLink to="/catalogo" className={({ isActive }) => (isActive ? 'activo' : '')}>
              Catálogo
            </NavLink>
          </li>
          <li>
            <NavLink to="/nosotros" className={({ isActive }) => (isActive ? 'activo' : '')}>
              Nosotros
            </NavLink>
          </li>
          <li>
            <NavLink to="/blogs" className={({ isActive }) => (isActive ? 'activo' : '')}>
              Blog
            </NavLink>
          </li>
          <li>
            <NavLink to="/contacto" className={({ isActive }) => (isActive ? 'activo' : '')}>
              Contacto
            </NavLink>
          </li>
          {esAdmin && (
            <li>
              <NavLink to="/admin" className={({ isActive }) => (isActive ? 'activo' : '')}>
                Administrar
              </NavLink>
            </li>
          )}
        </ul>
      </nav>

      <div className="icons">
        <form className="icons" onSubmit={buscar}>
          <input
            className="search-bar"
            type="search"
            placeholder="Buscar producto…"
            aria-label="Buscar producto"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />
          <button className="search-button" type="submit" aria-label="Buscar">
            🔍
          </button>
        </form>

        <NavLink to="/carrito" className="icon-button" aria-label={`Carrito con ${unidadesEnCarrito} productos`}>
          🛒
          <span className="counter">{unidadesEnCarrito}</span>
        </NavLink>

        {sesion ? (
          <div className="sesion">
            <span className="sesion-nombre" title={sesion.correo}>
              Hola, {sesion.nombre}
            </span>
            <button className="sesion-salir" onClick={cerrar}>
              Salir
            </button>
          </div>
        ) : (
          <div className="sesion">
            <NavLink to="/login" className="sesion-entrar">
              Iniciar sesión
            </NavLink>
            <NavLink to="/registro" className="sesion-entrar">
              Registrarse
            </NavLink>
          </div>
        )}
      </div>
    </header>
  )
}
