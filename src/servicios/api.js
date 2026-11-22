import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
})

if (import.meta.env.DEV) {
  api.interceptors.request.use((config) => {
    console.info('→', config.method.toUpperCase(), config.baseURL + config.url, config.params ?? '')
    return config
  })
}

export default api
