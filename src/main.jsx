import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import 'bootstrap/dist/css/bootstrap.min.css'
import './css/tema.css'

import App from './App.jsx'
import { SesionProveedor } from './componentes/SesionProveedor.jsx'

// <BrowserRouter> envuelve toda la aplicación una sola vez, aquí.
// <SesionProveedor> guarda la sesión abierta para que el Navbar y el guard
// de rutas usen la misma información.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SesionProveedor>
        <App />
      </SesionProveedor>
    </BrowserRouter>
  </StrictMode>,
)
