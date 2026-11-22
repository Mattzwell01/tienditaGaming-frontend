import api from "./api";

export async function enviarPedido(carrito) {
  const solitcitud = {
    lineas: carrito.map((linea) => ({ productoId: linea.id, cantidad: linea.cantidad })),  }
  const respuesta = await api.post('/pedidos', solitcitud);
  return respuesta.data;
}
