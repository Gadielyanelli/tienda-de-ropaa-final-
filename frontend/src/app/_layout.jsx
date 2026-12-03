import { Stack } from "expo-router";
import { CartProvider } from "../../context/CartContext";

export default function RootLayout() {
  return (
    <CartProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Tienda" }} />
        <Stack.Screen name="detalle/[id]" options={{ title: "Prenda" }} />
        <Stack.Screen name="Carrito" options={{ title: "Carrito" }} />
      </Stack>
    </CartProvider>
  );
}
