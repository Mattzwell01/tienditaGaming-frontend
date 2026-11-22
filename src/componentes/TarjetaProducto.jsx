import { Link } from 'react-router'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'

import { formatearPrecio } from '../datos/productos.js'
import ImagenProducto from './ImagenProducto.jsx'

// No sabe nada del carrito ni de las rutas: recibe todo por props.
export default function TarjetaProducto({ producto, onAgregar }) {
  const sinStock = producto.stock === 0

  return (
    <Card className="h-100 shadow-sm">
      <Card.Body className="d-flex flex-column">
        <div className="text-center imagen-tarjeta">
          <ImagenProducto
            producto={producto}
            alt={producto.nombre}
            className="imagen-producto rounded"
          />
        </div>

        <Card.Title as="h3" className="h6">
          {producto.nombre}
        </Card.Title>

        <Badge bg="light" text="dark" className="align-self-start mb-2 text-capitalize">
          {producto.categoria}
        </Badge>

        <Card.Text className="fw-semibold mb-3">{formatearPrecio(producto.precio)}</Card.Text>

        <div className="mt-auto d-grid gap-2">
          <Button as={Link} to={`/producto/${producto.id}`} variant="outline-primary">
            Ver detalle
          </Button>
          <Button variant="primary" disabled={sinStock} onClick={() => onAgregar(producto)}>
            {sinStock ? 'Sin stock' : 'Agregar al carrito'}
          </Button>
        </div>
      </Card.Body>
    </Card>
  )
}
