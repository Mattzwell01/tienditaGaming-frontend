import { Link } from 'react-router'

import '../css/Navbar.css'

export default function PiePagina() {
  return (
    <footer className="pie-pagina">
      <div className="container d-flex flex-column flex-md-row justify-content-between gap-2">
        <span>&copy; 2026 <span className="marca-pie">GameStart</span></span>
        <span>
          <Link to="/contacto">Contacto</Link> · <Link to="/nosotros">Nosotros</Link> ·{' '}
          <Link to="/blogs">Blog</Link> · GameStart
        </span>
      </div>
    </footer>
  )
}
