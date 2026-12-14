import { createContext, useCallback, useContext, useMemo, useState } from 'react'

import { cerrarSesion as borrarSesionLocal, guardarSesion, leerSesion } from '../servicios/auth.js'

const ContextoSesion = createContext(null)

// Guarda la sesión en un solo lugar para que el Navbar, el guard de rutas y las
// páginas vean siempre la misma información.
export function SesionProveedor({ children }) {
  const [sesion, setSesion] = useState(leerSesion)

  // Entra un usuario: se guarda en sessionStorage y se actualiza el estado.
  const entrar = useCallback((datos) => {
    guardarSesion(datos)
    setSesion(datos)
  }, [])

  // Sale un usuario: se borra la sesión local.
  const salir = useCallback(() => {
    borrarSesionLocal()
    setSesion(null)
  }, [])

  const valor = useMemo(
    () => ({ sesion, entrar, salir, esAdmin: sesion?.rol === 'ADMIN' }),
    [sesion, entrar, salir],
  )

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>
}

export function useSesion() {
  const contexto = useContext(ContextoSesion)
  if (!contexto) {
    throw new Error('useSesion debe usarse dentro de <SesionProveedor>')
  }
  return contexto
}
