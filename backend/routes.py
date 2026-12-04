from typing import Any

from fastapi import APIRouter, Response, status

from backend.main import CheckoutRequest, ProductoActualizar, ProductoCrear
from backend.tienda import ServicioTienda

router = APIRouter()
tienda = ServicioTienda()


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
    return tienda.listar_productos(buscar, categoria, talla)


@router.get("/productos/{producto_id}")
def obtener_producto(producto_id: int) -> dict[str, Any]:
    return tienda.obtener_producto(producto_id)


@router.post("/productos/", status_code=status.HTTP_201_CREATED)
def crear_producto(producto: ProductoCrear) -> dict[str, Any]:
    return tienda.crear_producto(producto)


@router.patch("/productos/{producto_id}")
def actualizar_producto(
    producto_id: int,
    cambios: ProductoActualizar,
) -> dict[str, Any]:
    return tienda.actualizar_producto(producto_id, cambios)


@router.delete("/productos/{producto_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_producto(producto_id: int) -> Response:
    tienda.eliminar_producto(producto_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/categorias/")
def listar_categorias() -> list[str]:
    return tienda.listar_categorias()


@router.post("/checkout")
def checkout(pedido: CheckoutRequest) -> dict[str, Any]:
    return tienda.checkout(pedido)


@router.get("/ordenes/{numero_orden}")
def obtener_orden(numero_orden: str) -> dict[str, Any]:
    return tienda.obtener_orden(numero_orden)
