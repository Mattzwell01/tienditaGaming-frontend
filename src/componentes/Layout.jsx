import { Outlet, useLocation } from "react-router";
import Container from "react-bootstrap/Container"

import Navbar from "./Navbar.jsx";
import PiePagina from "./PiePagina.jsx";

export default function Layout({ unidadesEnCarrito }) {
  const ubicacion = useLocation()
  const esAdmin = ubicacion.pathname.startsWith('/admin')

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar unidadesEnCarrito={unidadesEnCarrito} />

      {esAdmin ? (
        <main className="flex-grow-1">
          <Outlet />
        </main>
      ) : (
        <main className="flex-grow-1 py-4">
          <Container>
            <Outlet />
          </Container>
        </main>
      )}
      <PiePagina />
    </div>
  )
}
