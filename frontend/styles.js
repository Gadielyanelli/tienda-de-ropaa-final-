import { StyleSheet } from "react-native";

export const catalogoStyles = StyleSheet.create({
  container: { flex: 1, width: "100%", maxWidth: 1500, alignSelf: "center", backgroundColor: "#f7f5f1", paddingTop: 28, paddingHorizontal: 22 },
  encabezado: { alignItems: "center", marginBottom: 22 },
  etiqueta: { color: "#9b7355", fontSize: 11, fontWeight: "700", letterSpacing: 3, marginBottom: 8 },
  titulo: { color: "#25231f", fontSize: 34, fontWeight: "800", letterSpacing: 6, textAlign: "center" },
  subtitulo: { color: "#81796f", fontSize: 15, textAlign: "center", marginTop: 6 },
  barraAcciones: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 },
  encabezadoLista: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8, paddingHorizontal: 4 },
  tituloLista: { color: "#292722", fontSize: 20, fontWeight: "700" },
  contador: { color: "#81796f", fontSize: 13 },
  lista: { paddingBottom: 32 },
  filaProductos: { gap: 18 },
  texto: { fontSize: 16, padding: 24, color: "#625c54", textAlign: "center" },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 17,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#e8e2d9",
    color: "#292722",
  },
});

export const carritoStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f1eb" },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", padding: 16 },
  texto: { fontSize: 18, color: "#292722", marginBottom: 8 },
  exito: { fontSize: 24, fontWeight: "bold", color: "#292722", marginBottom: 16 },
  orden: { fontSize: 20, fontWeight: "bold", color: "#9a7654", marginBottom: 16 },
  vaciar: { color: "#8c503b", textAlign: "center", padding: 8 },
  total: { fontSize: 20, fontWeight: "bold", padding: 16, color: "#292722" },
  seccion: { color: "#292722", fontSize: 16, marginHorizontal: 12, marginBottom: 6 },
  input: {
    backgroundColor: "white",
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 10,
    borderRadius: 8,
    fontSize: 16,
  },
  mp: {
    backgroundColor: "white",
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 12,
    padding: 12,
  },
  mpLogo: { color: "#292722", fontSize: 18, fontWeight: "bold" },
  mpSub: { color: "#444", fontSize: 13, marginTop: 4 },
  boton: {
    backgroundColor: "#292722",
    margin: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
  },
  botonDeshabilitado: { opacity: 0.6 },
  botonTexto: { color: "#fff", fontWeight: "700", fontSize: 16 },
});

export const detalleStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f1eb" },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f5f1eb" },
  imagen: { width: "100%", height: 340, backgroundColor: "#eee8df" },
  categoria: { color: "#9a7654", fontSize: 12, fontWeight: "700", letterSpacing: 1.5, marginHorizontal: 18, marginTop: 20, textTransform: "uppercase" },
  nombre: { fontSize: 27, fontWeight: "700", color: "#292722", marginHorizontal: 18, marginTop: 6 },
  precio: { fontSize: 23, color: "#292722", fontWeight: "bold", marginHorizontal: 18, marginTop: 10 },
  descripcion: { fontSize: 16, color: "#625c54", marginHorizontal: 18, marginTop: 14, lineHeight: 23 },
  detalle: { color: "#625c54", fontSize: 14, marginHorizontal: 18, marginTop: 9 },
});

export const productoStyles = StyleSheet.create({
  card: { flex: 1, minWidth: 0, backgroundColor: "#fff", borderRadius: 16, marginVertical: 9, overflow: "hidden", borderWidth: 1, borderColor: "#eee9e1" },
  imagen: { width: "100%", height: 230, backgroundColor: "#eee8df" },
  imagenVacia: { width: "100%", height: 230, backgroundColor: "#eee8df", alignItems: "center", justifyContent: "center" },
  imagenIcono: { color: "#a58769", fontSize: 38, marginBottom: 8 },
  imagenTexto: { color: "#8a7968", fontSize: 11, fontWeight: "700", letterSpacing: 3 },
  info: { padding: 17 },
  categoria: { color: "#9a7654", fontSize: 10, fontWeight: "700", letterSpacing: 1.8, textTransform: "uppercase" },
  nombre: { fontSize: 17, fontWeight: "700", color: "#292722", marginTop: 6, minHeight: 42 },
  detalle: { fontSize: 13, color: "#726c63", marginTop: 5, lineHeight: 19, minHeight: 38 },
  color: { color: "#726c63", fontSize: 12, marginTop: 9 },
  tallas: { color: "#726c63", fontSize: 12, marginTop: 4 },
  precio: { fontSize: 20, fontWeight: "700", color: "#292722", marginTop: 13 },
  botones: { flexDirection: "row", gap: 8, marginTop: 14 },
  botonSecundario: { flex: 1, borderWidth: 1, borderColor: "#d8d0c5", paddingVertical: 11, borderRadius: 9, alignItems: "center" },
  textoSecundario: { color: "#292722", fontWeight: "600", fontSize: 12 },
  boton: { flex: 1, backgroundColor: "#292722", paddingVertical: 11, borderRadius: 9, alignItems: "center" },
  botonTexto: { color: "#fff", fontWeight: "600", fontSize: 12 },
});

export const botonCarritoStyles = StyleSheet.create({
  boton: {
    backgroundColor: "#292722",
    paddingHorizontal: 19,
    paddingVertical: 14,
    borderRadius: 12,
  },
  texto: { color: "#fff", fontSize: 14, fontWeight: "600", textAlign: "center" },
});

export const carritoItemStyles = StyleSheet.create({
  item: {
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginVertical: 6,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e9e2d8",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  nombre: { fontSize: 16, fontWeight: "bold", color: "#292722" },
  quitar: { fontSize: 14, color: "#8c503b" },
});
