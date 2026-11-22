import { useState } from "react";
import { Link } from "react-router";

import { formatearPrecio } from "../datos/productos.js";
import { mensajeDeError } from "../servicios/errores.js";
import { enviarPedido } from "../servicios/pedidos.js";
import ImagenProducto from "../componentes/ImagenProducto.jsx";
import "../css/Cart.css";

export default function Cart({ carrito, onQuitar, onCantidad, onVaciar }) {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [pedido, setPedido] = useState(null)

  const total = carrito.reduce((suma, linea) => suma + linea.precio * linea.cantidad, 0)
  const unidades = carrito.reduce((suma, linea) => suma + linea.cantidad, 0)

  async function finalizarCompra() {
    setEnviando(true)
    setError(null)
    try {
      const confirmado = await enviarPedido(carrito)
      setPedido(confirmado)
      onVaciar()
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  if (pedido) {
    return (
      <div className="pedido-listo">
        <div className="icono" aria-hidden="true">

        </div>
        <h2>
          Pedido N° {pedido.id} <span>confirmado</span>
        </h2>
        <p>
          Compraste {pedido.unidades} unidad(es). Total cobrado:{' '}
          <strong>{formatearPrecio(pedido.total)}</strong>
        </p>
        <Link className="btn btn-primary" to="/catalogo">
          Seguir comprando
        </Link>
      </div>
    )
  }

  if (carrito.length === 0) {
    return (
      <div className="carrito-vacio">
        <div className="icono" aria-hidden="true">

        </div>
        <h2>Tu carrito está vacío</h2>

        <Link className="btn btn-primary" to="/catalogo">
          Ir al catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="cart-container">
      <h2>
        Tu carrito <span>({unidades} {unidades === 1 ? 'producto' : 'productos'})</span>
      </h2>

      {error && <div className="caja-error">{error}</div>}

      <div className="cart-header">
        <span>Producto</span>
        <span>Precio</span>
        <span>Cantidad</span>
        <span>Subtotal</span>
        <span></span>
      </div>

      <ul className="cart-items">
        {carrito.map((linea) => (
          <li className="cart-item" key={linea.id}>
            <div className="product-info">
              <ImagenProducto
                producto={{ imagen: linea.imagen }}
                alt={linea.nombre}
                className="product-images"
              />
              <span className="nombre">{linea.nombre}</span>
            </div>

            <span>{formatearPrecio(linea.precio)}</span>

            <div className="quantity-controls">
              <button
                className="quantity-btn"
                onClick={() => onCantidad(linea.id, linea.cantidad - 1)}
                aria-label={`Quitar una unidad de ${linea.nombre}`}
              >
                −
              </button>
              <input
                className="quantity-input"
                type="number"
                min="1"
                value={linea.cantidad}
                onChange={(evento) =>
                  onCantidad(linea.id, Math.max(1, Number(evento.target.value) || 1))
                }
                aria-label={`Cantidad de ${linea.nombre}`}
              />
              <button
                className="quantity-btn"
                onClick={() => onCantidad(linea.id, linea.cantidad + 1)}
                aria-label={`Agregar una unidad de ${linea.nombre}`}
              >
                +
              </button>
            </div>

            <span>{formatearPrecio(linea.precio * linea.cantidad)}</span>

            <button
              className="delete-btn"
              onClick={() => onQuitar(linea.id)}
              aria-label={`Eliminar ${linea.nombre} del carrito`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="cart-summary">
        <h2>
          Resumen <span>del pedido</span>
        </h2>
        <p>
          <span>Productos</span>
          <span>{unidades}</span>
        </p>
        <p>
          <span>Subtotal</span>
          <span>{formatearPrecio(total)}</span>
        </p>
        <p className="total">
          <span>Total</span>
          <span>{formatearPrecio(total)}</span>
        </p>

        <button className="checkout-btn" onClick={finalizarCompra} disabled={enviando}>
          {enviando ? 'Enviando…' : 'Finalizar compra'}
        </button>

        <button
          className="btn btn-link text-decoration-none w-100 mt-2"
          onClick={onVaciar}
          disabled={enviando}
        >
          Vaciar carrito
        </button>
      </div>
    </div>
  )
}
