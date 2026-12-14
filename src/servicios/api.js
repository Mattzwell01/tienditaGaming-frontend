import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
})

// La sesión vive en sessionStorage. La clave se exporta desde aquí para que el
// login y el interceptor que manda el token hablen del mismo sitio.
export const CLAVE_SESION = 'lqtlv-sesion'

// Devuelve el token de la sesión abierta (o null si no hay sesión).
export function tokenDeSesion() {
  try {
    const guardado = sessionStorage.getItem(CLAVE_SESION)
    return guardado ? JSON.parse(guardado)?.token ?? null : null
  } catch {
    return null
  }
}

// Todas las peticiones llevan el token de la sesión abierta, para que la API
// pueda validar el rol en las rutas del panel de administración.
api.interceptors.request.use((config) => {
  const token = tokenDeSesion()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  if (import.meta.env.DEV) {
    console.info('→', config.method.toUpperCase(), config.baseURL + config.url, config.params ?? '')
  }
  return config
})

export default api
