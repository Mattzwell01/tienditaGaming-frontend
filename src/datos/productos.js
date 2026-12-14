// Las imágenes de los productos pueden venir como URL (Unsplash) o como ruta
// del proyecto. Las locales se resuelven con los archivos de src/assets.
const imagenesLocales = import.meta.glob('../assets/imageProductos/*', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function formatearPrecio(valor) {
  return valor.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  })
}

// Devuelve la dirección de la imagen del producto, o null si no tiene ninguna.
export function rutaImagen(producto) {
  const valor = producto?.imagen
  if (!valor) return null
  if (valor.startsWith('http')) return valor
  // Las imágenes locales vienen con la ruta del proyecto: buscamos el archivo.
  const nombre = valor.split('/').pop()
  for (const ruta of Object.keys(imagenesLocales)) {
    if (ruta.endsWith(nombre)) return imagenesLocales[ruta]
  }
  return valor
}

// Devuelve las imágenes del producto: la principal y las miniaturas de la
// galería. Si el producto no trae galería, queda solo la imagen principal.
export function galeriaDe(producto) {
  const principal = producto?.imagen
  const extra = (producto?.galeria ?? '')
    .split(',')
    .map((valor) => valor.trim())
    .filter(Boolean)

  const imagenes = [...new Set([principal, ...extra].filter(Boolean))]
  return imagenes.map((imagen) => rutaImagen({ imagen })).filter(Boolean)
}

export const categorias = ['consola', 'periferico', 'videojuego']
