import '../css/Nosotros.css'

export default function Nosotros() {
  return (
    <>
      <h1 className="h3 mb-3">Nosotros</h1>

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
        </article>
      </div>
    </>
  )
}
