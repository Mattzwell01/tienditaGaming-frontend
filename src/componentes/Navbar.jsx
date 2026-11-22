import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'

import '../css/Navbar.css'

export default function BarraNavegacion({ unidadesEnCarrito }) {
  const [busqueda, setBusqueda] = useState('')
  const navegar = useNavigate()

  function buscar(evento) {
    evento.preventDefault()
    const texto = busqueda.trim()
    navegar(texto ? `/catalogo?buscar=${encodeURIComponent(texto)}` : '/catalogo')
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
            <NavLink to="/contacto" className={({ isActive }) => (isActive ? 'activo' : '')}>
              Contacto
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin" className={({ isActive }) => (isActive ? 'activo' : '')}>
              Administrar
            </NavLink>
          </li>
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
      </div>
    </header>
  )
}
