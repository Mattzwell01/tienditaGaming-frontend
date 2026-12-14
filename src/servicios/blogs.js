import api from './api'

export async function listarBlogs() {
  const respuesta = await api.get('/blogs')
  return respuesta.data
}

export async function obtenerBlog(id) {
  const respuesta = await api.get(`/blogs/${id}`)
  return respuesta.data
}
