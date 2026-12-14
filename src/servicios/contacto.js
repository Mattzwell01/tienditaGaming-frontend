import api from './api'

// Envía el mensaje del formulario de contacto a la API.
// La respuesta es el mensaje registrado (id, fecha, etc.).
export async function enviarContacto(datos) {
  const respuesta = await api.post('/contacto', datos)
  return respuesta.data
}
