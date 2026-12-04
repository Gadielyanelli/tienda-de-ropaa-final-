import { useState } from "react";
import {  ScrollView, View,Text,TextInput,  Pressable, ActivityIndicator,Alert,} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useCart } from "../../context/CartContext";
import CarritoItem from "../../components/carritoItem";
import { carritoStyles as styles } from "../../styles";

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

export default function CarritoPantalla() {
  const { carrito, removeFromCart, clearCart, total } = useCart();
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [cargando, setCargando] = useState(false);
  const [orden, setOrden] = useState(null);

  const validar = () => {
    if (!nombre.trim() || !direccion.trim()) {
      return "CompletÃ¡ nombre y direcciÃ³n";
    }
    return null;
  };

  const handlePagar = async () => {
    const error = validar();
    if (error) {
      Alert.alert("RevisÃ¡ los datos", error);
      return;
    }

    setCargando(true);
    try {
      const respuesta = await fetch(`${API_BASE_URL}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comprador: { nombre: nombre.trim(), direccion: direccion.trim() },
          items: carrito.map((item) => ({
            id: item.id,
            nombre: item.nombre,
            precio: Number(item.precio),
            cantidad: 1,
            talla: item.talla ?? null,
          })),
          total: Number(total) || 0,
        }),
      });
      const data = await respuesta.json();
      if (!respuesta.ok) {
        throw new Error(data.detail || "No se pudo guardar la orden.");
      }

      setOrden(data);
      clearCart();
    } catch (e) {
      Alert.alert("No se pudo pagar", e.message);
    } finally {
      setCargando(false);
    }
  };

  // 1) Comprobante de Ã©xito (primero, porque el carrito ya quedÃ³ vacÃ­o)
  if (orden) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centro}>
          <Text style={styles.exito}>Â¡Orden creada!</Text>
          <Text style={styles.texto}>{orden.mensaje}</Text>
          <Text style={styles.texto}>NÃºmero de orden:</Text>
          <Text style={styles.orden}>{orden.numeroOrden}</Text>
          <Pressable style={styles.boton} onPress={() => router.replace("/")}>
            <Text style={styles.botonTexto}>Volver al catÃ¡logo</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 2) Carrito vacÃ­o (sin opciÃ³n de pagar)
  if (carrito.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centro}>
          <Text style={styles.texto}>El carrito estÃ¡ vacÃ­o</Text>
        </View>
      </SafeAreaView>
    );
  }

  // 3) Carrito con productos + pago
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {carrito.map((item) => (
          <CarritoItem
            key={item.id}
            producto={item}
            onRemove={() => removeFromCart(item.id)}
          />
        ))}

        <Pressable onPress={clearCart}>
          <Text style={styles.vaciar}>Vaciar carrito</Text>
        </Pressable>

        <Text style={styles.total}>Total: ${total}</Text>

        <Text style={styles.seccion}>Datos del comprador</Text>
        <TextInput
          style={styles.input}
          placeholder="Nombre completo"
          value={nombre}
          onChangeText={setNombre}
        />
        <TextInput
          style={styles.input}
          placeholder="DirecciÃ³n"
          value={direccion}
          onChangeText={setDireccion}
        />

        <View style={styles.mp}>
          <Text style={styles.mpLogo}>Compra de prueba</Text>
          <Text style={styles.mpSub}>No se realizara un cobro real; se mostrara una confirmacion simulada.</Text>
        </View>

        <Pressable
          style={[styles.boton, cargando && styles.botonDeshabilitado]}
          onPress={handlePagar}
          disabled={cargando}
        >
          {cargando ? (
            <ActivityIndicator color="#2d3277" />
          ) : (
            <Text style={styles.botonTexto}>Simular compra</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}


