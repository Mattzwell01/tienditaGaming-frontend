import { useState } from 'react'

import { rutaImagen } from '../datos/productos.js'

export default function ImagenProducto({ producto, alt = '', className = '' }) {
  const [rota, setRota] = useState(false)
  const imagen = rutaImagen(producto)

  if (!imagen || rota) {
    return (
      <span className={className} aria-hidden="true">

      </span>
    )
  }

  return (
    <img
      src={imagen}
      alt={alt}
      className={className}
      onError={() => setRota(true)}
    />
  )
}
