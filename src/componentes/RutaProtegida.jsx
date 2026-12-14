import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import Spinner from 'react-bootstrap/Spinner'

import { useSesion } from './SesionProveedor.jsx'
import { verificarSesion } from '../servicios/auth.js'

// Guard de rutas: deja pasar solo a quien tiene sesión abierta.
// Con soloAdmin=true exige además el rol de administrador.
// TODO: reemplazar por JWT/Spring Security cuando la validación de permisos
// pase a estar del lado del servidor.
export default function RutaProtegida({ children, soloAdmin = false }) {
  const { sesion, esAdmin, salir } = useSesion()
  const ubicacion = useLocation()
  const [comprobando, setComprobando] = useState(true)

  // El token vive en el servidor: lo revisamos contra la API antes de mostrar
  // el contenido protegido. Si ya no sirve (expiró o el backend se reinició),
  // cerramos la sesión y mandamos al login.
  useEffect(() => {
    let ignorar = false

    async function comprobar() {
      if (!sesion?.token) {
        setComprobando(false)
        return
      }
      try {
        await verificarSesion(sesion.token)
      } catch (e) {
        if (!ignorar && e.response?.status === 401) {
          salir()
        }
      } finally {
        if (!ignorar) setComprobando(false)
      }
    }

    comprobar()
    return () => {
      ignorar = true
    }
  }, [sesion, salir])

  if (!sesion) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          desde: ubicacion.pathname,
          aviso: 'Inicia sesión para entrar al panel de administración.',
        }}
      />
    )
  }

  if (soloAdmin && !esAdmin) {
    return (
      <Navigate to="/" replace state={{ aviso: 'Tu cuenta no tiene permisos de administrador.' }} />
    )
  }

  if (comprobando) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
        <p className="text-muted mt-2">Verificando sesión…</p>
      </div>
    )
  }

  return children
}
