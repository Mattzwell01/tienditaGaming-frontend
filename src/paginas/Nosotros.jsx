import { equipo, tecnologias } from '../datos/equipo.js'
import '../css/Nosotros.css'

export default function Nosotros() {
  return (
    <>
      <header className="nosotros-encabezado">
        <h1>Nosotros</h1>
        <p>
          Somos el equipo detrás de <strong>GameStart</strong>, una tienda en línea de tecnología y
          gaming con despacho a todo Chile.
        </p>
      </header>

      <div className="nosotros">
        <article className="bloque">
          <h2>Quiénes somos</h2>
          <p>
            «Lo quieres, te lo vendo» es una tienda en línea creada por el Equipo 1 para la
            asignatura Desarrollo Fullstack II. Vendemos tecnología y artículos de hogar con
            despacho a todo Chile.
          </p>
        </article>

        <article className="bloque">
          <h2>Cómo está construida</h2>
          <p>
            Este sitio es una aplicación de una sola página construida con React, React Router y
            React Bootstrap, conectada a una API REST hecha en Spring Boot con base de datos H2.
          </p>
          <ul className="tecnologias">
            {tecnologias.map((tecnologia) => (
              <li key={tecnologia}>{tecnologia}</li>
            ))}
          </ul>
        </article>
      </div>

      <section className="equipo">
        <header className="encabezado">
          <h2>Nuestro equipo</h2>
          <p>Las personas que construyeron cada parte de la tienda.</p>
        </header>

        <div className="equipo-grilla">
          {equipo.map((desarrollador) => (
            <article
              className="desarrollador"
              key={`${desarrollador.nombre}-${desarrollador.rol}`}
            >
              <div className="avatar" aria-hidden="true">
                {desarrollador.iniciales}
              </div>
              <h3>{desarrollador.nombre}</h3>
              <span className="rol">{desarrollador.rol}</span>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
