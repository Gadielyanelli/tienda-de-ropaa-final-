import { Pressable, Text } from "react-native";
import { botonCarritoStyles as styles } from "../styles";

export default function BotonCarrito({ cantidad, onPress }) {
  return (
    <Pressable style={styles.boton} onPress={onPress}>
      <Text style={styles.texto}> Ver carrito ({cantidad})</Text>
    </Pressable>
  );
}

