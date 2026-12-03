import { useState } from "react";

export default function useCart() {
  const [carrito, setCarrito] = useState([]);

  // devuelve true si lo agregó, false si ya estaba
  const addToCart = (producto) => {
    if (carrito.some((item) => item.id === producto.id)) return false;
    setCarrito((prev) => [...prev, producto]);
    return true;
  };

  const removeFromCart = (id) => {
    setCarrito((prev) => prev.filter((a) => a.id !== id));
  };

  const clearCart = () => setCarrito([]);

  const total = carrito.reduce((acc, producto) => acc + Number(producto.precio), 0);

  return { carrito, addToCart, removeFromCart, clearCart, total };
}
