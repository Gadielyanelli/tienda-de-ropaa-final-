import { View, Text, Pressable } from "react-native";
import { carritoItemStyles as styles } from "../styles";

export default function CarritoItem({ producto, onRemove }) {
  return (
    <View style={styles.item}>
      <View>
        <Text style={styles.nombre}>{producto.nombre}</Text>
        <Text>${Number(producto.precio).toLocaleString("es-AR")}</Text>
      </View>
      <Pressable onPress={onRemove}>
        <Text style={styles.quitar}>Quitar del carrito</Text>
      </Pressable>
    </View>
  );
}
