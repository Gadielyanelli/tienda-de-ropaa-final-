import { FlatList, Text, TextInput, Alert, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import useFetchData from "../../hooks/useFetchData";
import useSearch from "../../hooks/useSearch";
import { useCart } from "../../context/CartContext";
import ProductoInfo from "../../components/ProductoInfo";
import BotonCarrito from "../../components/BotonCarrito";
import { catalogoStyles as styles } from "../../styles";

export default function Index() {
  const { data: datos, error, carga: cargando } = useFetchData();
  const { busqueda, setBusqueda, filtrados } = useSearch(datos);
  const { carrito, addToCart } = useCart();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const columnas = width >= 1200 ? 4 : width >= 850 ? 3 : width >= 560 ? 2 : 1;

  const handleAddToCart = (producto) => {
    const agregado = addToCart(producto);
    Alert.alert(agregado ? "Listo" : "Ya está en el carrito", producto.nombre);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.encabezado}>
        <Text style={styles.etiqueta}>ESTILO PARA TODOS LOS DÍAS</Text>
        <Text style={styles.titulo}>TIENDA</Text>
        <Text style={styles.subtitulo}>Prendas elegidas para acompañarte</Text>
      </View>

      <View style={styles.barraAcciones}>
        <TextInput
          style={styles.input}
          placeholder="Buscar prendas..."
          placeholderTextColor="#9b958d"
          value={busqueda}
          onChangeText={setBusqueda}
          autoCorrect={false}
        />
        <BotonCarrito cantidad={carrito.length} onPress={() => router.push("/Carrito")} />
      </View>

      <FlatList
        data={filtrados}
        keyExtractor={(item, index) => String(item.id ?? index + 1)}
        numColumns={columnas}
        columnWrapperStyle={columnas > 1 ? styles.filaProductos : undefined}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={
          <View style={styles.encabezadoLista}>
            <Text style={styles.tituloLista}>Nuestra colección</Text>
            <Text style={styles.contador}>{filtrados.length} prendas</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <ProductoInfo
            Info={item}
            onPress={() => router.push(`/detalle/${item.id ?? index + 1}`)}
            addToCart={() => handleAddToCart(item)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.texto}>
            {error
              ? `No se pudo cargar el catálogo: ${error}`
              : cargando
                ? "Cargando productos..."
                : "No se encontraron prendas"}
          </Text>
        }
      />
    </SafeAreaView>
  );
}
