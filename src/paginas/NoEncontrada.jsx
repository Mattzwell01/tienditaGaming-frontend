import { Link, useLocation } from 'react-router'

import '../css/NoEncontrada.css'

export default function NoEncontrada() {
  const ubicacion = useLocation()

  return (
    <section className="no-encontrada">
      <p className="codigo">404</p>
      <h1>Esta página no existe</h1>
      <p>
        No encontramos nada en <code>{ubicacion.pathname}</code>.
      </p>
      <Link className="btn btn-primary" to="/">
        Volver al inicio
      </Link>
    </section>
  )
}
