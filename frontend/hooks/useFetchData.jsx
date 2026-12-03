import { useState, useEffect } from "react";

const URLAPI = "https://api-tienda-de-ropa-api-tienda-de-ro.vercel.app/api-tienda-de-ropa.json";

function agregarIds(productos) {
  return productos.map((producto, indice) => ({
    ...producto,
    id: producto.id ?? indice + 1,
  }));
}

function procesarRespuesta(respuesta) {
  return respuesta.json().then((res) => {
    if (!respuesta.ok) {
      throw new Error(
        typeof res.detail === "string"
          ? res.detail
          : `El servidor respondiÃ³ con estado ${respuesta.status}`,
      );
    }
    return res;
  });
}

export function obtenerProducto(id) {
  return fetch(URLAPI)
    .then(procesarRespuesta)
    .then((productos) => {
      if (!Array.isArray(productos)) {
        throw new Error("El catÃ¡logo no tiene el formato esperado.");
      }

      const productosConId = agregarIds(productos);
      const idRuta = Array.isArray(id) ? id[0] : id;
      const idBuscado = String(idRuta ?? "").trim();
      const producto = productosConId.find(
        (item) => String(item.id).trim() === idBuscado,
      );

      if (producto) return producto;

      // Algunos JSON no traen IDs; en ese caso la ruta puede usar la posiciÃ³n.
      const indice = Number(idBuscado) - 1;
      if (Number.isInteger(indice) && indice >= 0 && indice < productosConId.length) {
        return productosConId[indice];
      }

      throw new Error(`No se encontrÃ³ la prenda con id ${idBuscado}.`);
    });
}

export default function useFetchData() {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [carga, setCarga] = useState(true);

  useEffect(() => {
    let cancelado = false;

    fetch(URLAPI)
      .then(procesarRespuesta)
      .then((res) => {
        if (!Array.isArray(res)) {
          throw new Error("La respuesta del catÃ¡logo no tiene el formato esperado.");
        }
        if (!cancelado) {
          setData(agregarIds(res));
        }
      })
      .catch((errorFetch) => {
        if (!cancelado) {
          setError(errorFetch.message);
        }
      })
      .finally(() => {
        if (!cancelado) {
          setCarga(false);
        }
      });

    return () => {
      cancelado = true;
    };
  }, []);

  return { data, error, carga };
}

