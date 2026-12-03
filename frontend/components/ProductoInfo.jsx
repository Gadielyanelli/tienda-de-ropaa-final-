import { Text, View, Pressable, Image } from "react-native";
import { productoStyles as styles } from "../styles";

export default function ProductoInfo({ Info, onPress, addToCart }) {
  return (
    <View style={styles.card}>
      {Info.imagen?.trim() ? (
        <Image source={{ uri: Info.imagen }} style={styles.imagen} resizeMode="cover" />
      ) : (
        <View style={styles.imagenVacia}>
          <Text style={styles.imagenIcono}>✦</Text>
          <Text style={styles.imagenTexto}>NUEVA COLECCIÓN</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.categoria}>{Info.categoria || "NUEVA TEMPORADA"}</Text>
        <Text style={styles.nombre}>{Info.nombre}</Text>
        <Text style={styles.detalle} numberOfLines={2}>{Info.descripcion}</Text>
        {!!Info.color && <Text style={styles.color}>Color: {Info.color}</Text>}
        {!!Info.tallas?.length && <Text style={styles.tallas}>Talles: {Info.tallas.join(" · ")}</Text>}
        <Text style={styles.precio}>${Number(Info.precio).toLocaleString("es-AR")}</Text>
        <View style={styles.botones}>
          <Pressable style={styles.botonSecundario} onPress={onPress}>
            <Text style={styles.textoSecundario}>Ver prenda</Text>
          </Pressable>
          <Pressable onPress={addToCart} style={styles.boton}>
            <Text style={styles.botonTexto}>Agregar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
