import { useEffect, useState } from "react";
import { ScrollView, Text, Image, ActivityIndicator, Alert, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { useCart } from "../../../context/CartContext";
import { obtenerProducto } from "../../../hooks/useFetchData";
import { detalleStyles as styles } from "../../../styles";

export default function Detalle() {
  const { id } = useLocalSearchParams();
  const [producto, setProducto] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let cancelado = false;

    async function carga() {
      const idRuta = Array.isArray(id) ? id[0] : id;
      if (!idRuta) {
        setError("No se recibió el identificador de la prenda.");
        setCargando(false);
        return;
      }

      try {
        const resultado = await obtenerProducto(idRuta);
        if (!cancelado) setProducto(resultado);
      } catch (e) {
        if (!cancelado) setError(e.message || "No se pudo cargar la prenda.");
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    carga();

    return () => {
      cancelado = true;
    };
  }, [id]);

  const { addToCart } = useCart();

const handleAddToCart = () => {
  const agregado = addToCart(producto);
  Alert.alert(agregado ? "Listo" : "Ya está en el carrito", producto.nombre);
};

  if (cargando) {
    return (
      <SafeAreaView style={styles.centro}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (error || !producto) {
    return (
      <SafeAreaView style={styles.centro}>
        <Text style={styles.descripcion}>{error || "No se pudo cargar la prenda."}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Image source={{ uri: producto.imagen }} style={styles.imagen} />
        <Text style={styles.categoria}>{producto.categoria || "NUEVA TEMPORADA"}</Text>
        <Text style={styles.nombre}>{producto.nombre}</Text>
        <Text style={styles.precio}>${Number(producto.precio).toLocaleString("es-AR")}</Text>
        <Text style={styles.descripcion}>{producto.descripcion}</Text>
        {!!producto.color && <Text style={styles.detalle}>Color: {producto.color}</Text>}
        {!!producto.tallas?.length && <Text style={styles.detalle}>Talles disponibles: {producto.tallas.join(" · ")}</Text>}
        {producto.stock !== undefined && <Text style={styles.detalle}>{producto.stock > 0 ? `Disponibles: ${producto.stock}` : "Sin stock"}</Text>}

        <Pressable style={styles.boton} onPress={handleAddToCart}>
         <Text style={styles.textoBoton}>🛒 Agregar al carrito</Text>
        </Pressable>

        
        
      </ScrollView>
    </SafeAreaView>
  );
}

