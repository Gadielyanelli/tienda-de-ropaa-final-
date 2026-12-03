import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, HTTPException, Response

from backend.main import (
    CheckoutRequest,
    ProductoActualizar,
    ProductoCrear,
    data_lock,
    guardar_datos,
    leer_datos,
)

router = APIRouter()

@router.get("/")
def inicio() -> dict[str, str]:
    return {"status": "ok", "mensaje": "API de tienda de ropa funcionando"}


@router.get("/health")
def salud() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/productos/")
def listar_productos(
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
            if talla.casefold() in [valor.casefold() for valor in producto["tallas"]]
        ]
    return productos


@router.get("/productos/{producto_id}")
def obtener_producto(producto_id: int) -> dict[str, Any]:
    with data_lock:
        producto = next(
            (p for p in leer_datos()["productos"] if p["id"] == producto_id),
            None,
        )
    if producto is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return producto


@router.post("/productos/", status_code=201)
def crear_producto(producto: ProductoCrear) -> dict[str, Any]:
    with data_lock:
        datos = leer_datos()
        nuevo = producto.model_dump()
        nuevo["id"] = max((p["id"] for p in datos["productos"]), default=0) + 1
        datos["productos"].append(nuevo)
        guardar_datos(datos)
    return nuevo


@router.patch("/productos/{producto_id}")
def actualizar_producto(
    producto_id: int,
    cambios: ProductoActualizar,
) -> dict[str, Any]:
    with data_lock:
        datos = leer_datos()
        producto = next(
            (p for p in datos["productos"] if p["id"] == producto_id),
            None,
        )
        if producto is None:
            raise HTTPException(status_code=404, detail="Producto no encontrado")
        producto.update(cambios.model_dump(exclude_unset=True, exclude_none=True))
        guardar_datos(datos)
    return producto


@router.delete("/productos/{producto_id}", status_code=204)
def eliminar_producto(producto_id: int) -> Response:
    with data_lock:
        datos = leer_datos()
        indice = next(
            (i for i, producto in enumerate(datos["productos"]) if producto["id"] == producto_id),
            None,
        )
        if indice is None:
            raise HTTPException(status_code=404, detail="Producto no encontrado")
        datos["productos"].pop(indice)
        guardar_datos(datos)
    return Response(status_code=204)


@router.get("/categorias/")
def listar_categorias() -> list[str]:
    with data_lock:
        categorias = {
            producto["categoria"] for producto in leer_datos()["productos"]
        }
    return sorted(categorias, key=str.casefold)


@router.post("/checkout")
def checkout(pedido: CheckoutRequest) -> dict[str, Any]:
    with data_lock:
        datos = leer_datos()
        productos_por_id = {p["id"]: p for p in datos["productos"]}
        cantidades: dict[int, int] = {}
        for item in pedido.items:
            cantidades[item.id] = cantidades.get(item.id, 0) + item.cantidad

        for producto_id, cantidad in cantidades.items():
            producto = productos_por_id.get(producto_id)
            if producto is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Producto {producto_id} no encontrado",
                )
            if producto["stock"] < cantidad:
                raise HTTPException(
                    status_code=409,
                    detail=f"Stock insuficiente para {producto['nombre']}",
                )

        items_orden = []
        total_calculado = 0.0
        for item in pedido.items:
            producto = productos_por_id[item.id]
            subtotal = round(producto["precio"] * item.cantidad, 2)
            total_calculado += subtotal
            producto["stock"] -= item.cantidad
            items_orden.append(
                {
                    "id": producto["id"],
                    "nombre": producto["nombre"],
                    "cantidad": item.cantidad,
                    "talla": item.talla,
                    "precio": producto["precio"],
                    "subtotal": subtotal,
                }
            )

        numero_orden = f"ORD-{uuid.uuid4().hex[:12].upper()}"
        orden = {
            "numero_orden": numero_orden,
            "comprador": pedido.comprador.model_dump(),
            "items": items_orden,
            "total": round(total_calculado, 2),
            "fecha": datetime.now(timezone.utc).isoformat(),
            "estado": "pendiente",
        }
        datos["ordenes"].append(orden)
        guardar_datos(datos)

    return {
        "success": True,
        "numeroOrden": numero_orden,
        "total": orden["total"],
        "mensaje": "Orden creada. El pago es simulado.",
    }


@router.get("/ordenes/{numero_orden}")
def obtener_orden(numero_orden: str) -> dict[str, Any]:
    with data_lock:
        orden = next(
            (o for o in leer_datos()["ordenes"] if o["numero_orden"] == numero_orden),
            None,
        )
    if orden is None:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    return orden
