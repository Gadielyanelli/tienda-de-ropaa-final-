import logging
import uuid
from datetime import datetime, timezone
from typing import Any

import psycopg
from fastapi import HTTPException, status
from psycopg.rows import dict_row

from backend.main import (
    CheckoutRequest,
    ProductoActualizar,
    ProductoCrear,
    data_lock,
    guardar_datos,
    leer_datos,
    urlDB,
)

logger = logging.getLogger(__name__)


class ServicioTienda:
    def listar_productos(
        self,
        buscar: str | None = None,
        categoria: str | None = None,
        talla: str | None = None,
    ) -> list[dict[str, Any]]:
        with data_lock:
            productos = leer_datos()["productos"]

        if buscar:
            termino = buscar.casefold()
            productos = [
                producto
                for producto in productos
                if termino in producto["nombre"].casefold()
                or termino in producto["descripcion"].casefold()
            ]
        if categoria:
            productos = [
                producto
                for producto in productos
                if producto["categoria"].casefold() == categoria.casefold()
            ]
        if talla:
            productos = [
                producto
                for producto in productos
                if talla.casefold()
                in [valor.casefold() for valor in producto["tallas"]]
            ]
        return productos

    def obtener_producto(self, producto_id: int) -> dict[str, Any]:
        with data_lock:
            return self._exigir_producto(leer_datos()["productos"], producto_id)

    def crear_producto(self, producto: ProductoCrear) -> dict[str, Any]:
        with data_lock:
            datos = leer_datos()
            nuevo = producto.model_dump()
            nuevo["id"] = max(
                (item["id"] for item in datos["productos"]), default=0
            ) + 1
            datos["productos"].append(nuevo)
            guardar_datos(datos)
        return nuevo

    def actualizar_producto(
        self,
        producto_id: int,
        cambios: ProductoActualizar,
    ) -> dict[str, Any]:
        with data_lock:
            datos = leer_datos()
            producto = self._exigir_producto(datos["productos"], producto_id)
            producto.update(cambios.model_dump(exclude_unset=True, exclude_none=True))
            guardar_datos(datos)
        return producto

    def eliminar_producto(self, producto_id: int) -> None:
        with data_lock:
            datos = leer_datos()
            for indice, producto in enumerate(datos["productos"]):
                if producto["id"] == producto_id:
                    datos["productos"].pop(indice)
                    guardar_datos(datos)
                    return
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Producto no encontrado",
        )

    def listar_categorias(self) -> list[str]:
        with data_lock:
            categorias = {
                producto["categoria"] for producto in leer_datos()["productos"]
            }
        return sorted(categorias, key=str.casefold)

    def checkout(self, pedido: CheckoutRequest) -> dict[str, Any]:
        items = [
            {
                "id": item.id,
                "nombre": item.nombre,
                "cantidad": item.cantidad,
                "talla": item.talla,
                "precio": item.precio,
                "subtotal": round(item.precio * item.cantidad, 2),
            }
            for item in pedido.items
        ]
        total = round(sum(item["subtotal"] for item in items), 2)
        numero_orden = f"ORD-{uuid.uuid4().hex[:12].upper()}"
        fecha = datetime.now(timezone.utc)

        try:
            with self._conectar_postgres() as conexion:
                conexion.execute(
                    """
                    INSERT INTO public.ordenes
                        (numero_orden, comprador_nombre, comprador_direccion,
                         metodo_pago, total, fecha, estado)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        numero_orden,
                        pedido.comprador.nombre,
                        pedido.comprador.direccion,
                        pedido.comprador.metodoPago,
                        total,
                        fecha,
                        "simulado",
                    ),
                )
                with conexion.cursor() as cursor:
                    cursor.executemany(
                        """
                        INSERT INTO public.detalle_orden
                            (numero_orden, numero_linea, producto_id, nombre,
                             cantidad, talla, precio, subtotal)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                        """,
                        [
                            (
                                numero_orden,
                                numero_linea,
                                item["id"],
                                item["nombre"],
                                item["cantidad"],
                                item["talla"],
                                item["precio"],
                                item["subtotal"],
                            )
                            for numero_linea, item in enumerate(items, start=1)
                        ],
                    )
        except HTTPException:
            raise
        except Exception as error:
            mensaje_db = getattr(
                getattr(error, "diag", None), "message_primary", None
            )
            logger.error(
                "Checkout fallido: tipo=%s sqlstate=%s causa=%s",
                type(error).__name__,
                getattr(error, "sqlstate", None),
                mensaje_db or "sin detalle de PostgreSQL",
            )
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="No se pudo guardar la orden. El carrito sigue intacto.",
            ) from error

        return {
            "success": True,
            "numeroOrden": numero_orden,
            "total": total,
            "mensaje": "Orden guardada en Supabase. El pago es simulado; no se realizó ningún cobro.",
        }

    def obtener_orden(self, numero_orden: str) -> dict[str, Any]:
        try:
            with self._conectar_postgres() as conexion:
                orden = conexion.execute(
                    """
                    SELECT
                        numero_orden,
                        comprador_nombre,
                        comprador_direccion,
                        metodo_pago,
                        total,
                        fecha,
                        estado
                    FROM public.ordenes
                    WHERE numero_orden = %s
                    LIMIT 1
                    """,
                    (numero_orden,),
                ).fetchone()
                if orden:
                    items = conexion.execute(
                        """
                        SELECT
                            producto_id AS id,
                            nombre,
                            cantidad,
                            talla,
                            precio,
                            subtotal
                        FROM public.detalle_orden
                        WHERE numero_orden = %s
                        ORDER BY numero_linea
                        """,
                        (numero_orden,),
                    ).fetchall()
                else:
                    items = []
        except HTTPException:
            raise
        except Exception as error:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="No se pudo consultar la orden en Supabase.",
            ) from error

        if not orden:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Orden no encontrada",
            )

        orden["total"] = float(orden["total"])
        orden["fecha"] = orden["fecha"].isoformat()
        orden["comprador"] = {
            "nombre": orden.pop("comprador_nombre"),
            "direccion": orden.pop("comprador_direccion"),
            "metodoPago": orden.pop("metodo_pago"),
        }
        orden["items"] = [
            {
                **item,
                "precio": float(item["precio"]),
                "subtotal": float(item["subtotal"]),
            }
            for item in items
        ]
        return orden

    @staticmethod
    def _exigir_producto(
        productos: list[dict[str, Any]], producto_id: int
    ) -> dict[str, Any]:
        producto = next(
            (item for item in productos if item["id"] == producto_id),
            None,
        )
        if producto is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Producto no encontrado",
            )
        return producto

    @staticmethod
    def _conectar_postgres() -> psycopg.Connection:
        if not urlDB:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Configurá la contraseña en el archivo .env del backend.",
            )
        return psycopg.connect(urlDB, connect_timeout=10, row_factory=dict_row)
