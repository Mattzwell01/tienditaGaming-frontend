import api, { CLAVE_SESION } from './api'

// La sesión vive en sessionStorage: si se cierra la pestaña, se cierra la sesión.
// La clave la comparte api.js, que manda el token en cada petición.

// Llama a la API y devuelve la sesión (token + datos del usuario).
// Quien llama es responsable de guardarla con guardarSesion.
export async function registrar(datos) {
  const respuesta = await api.post('/auth/registro', datos)
  return respuesta.data
}

export async function iniciarSesion(datos) {
  const respuesta = await api.post('/auth/login', datos)
  return respuesta.data
}

// Revisa contra la API si el token guardado todavía sirve.
// Si la API responde 401, el token venció o el backend se reinició.
export async function verificarSesion(token) {
  const respuesta = await api.get('/auth/yo', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return respuesta.data
}

export async function cerrarSesionRemoto(token) {
  try {
    await api.post('/auth/logout', {
      headers: { Authorization: `Bearer ${token}` },
    })
  } catch {
    // Si el backend no responde, la sesión local igual se borra.
  }
}

export function guardarSesion(sesion) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
}

export function leerSesion() {
  try {
    const guardado = sessionStorage.getItem(CLAVE_SESION)
    return guardado ? JSON.parse(guardado) : null
  } catch {
    return null
  }
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION)
}

export function esAdmin() {
  const sesion = leerSesion()
  return sesion?.rol === 'ADMIN'
}
