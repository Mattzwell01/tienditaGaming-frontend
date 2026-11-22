import { Link } from 'react-router';

import '../css/Home.css'

export default function Home() {
  return (
    <>
      <section className="portada">
        <div>
          <h1 className="titulo">
            <span>Dale</span>Play
          </h1>
          <p className="bajada">
            Tecnología y Gaming con despacho a todo Chile. Elige tu producto, revisa el detalle y
            agrégalo al carrito.
          </p>
          <div className="acciones">
            <Link className="boton-primario" to="/catalogo">
              Ver catálogo
            </Link>
            <Link className="boton-secundario" to="/catalogo?categoria=videojuego">
              Ofertas en videojuegos
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
