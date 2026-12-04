import json
import os
import threading
from pathlib import Path
from typing import Any
from urllib.parse import quote

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pydantic import BaseModel, Field
ROOT_DIR = Path(__file__).resolve().parents[1]
load_dotenv(ROOT_DIR / ".env")
password = os.getenv("contraseña")
DATA_FILE = Path(__file__).resolve().parents[1] / "tiendaDeRopa.json"

urlDB = (f"postgresql://postgres.jcwfazxotcbpkogfzmpn:{password}@aws-2-us-east-1.pooler.supabase.com:5432/postgres")
data_lock = threading.RLock()


class Comprador(BaseModel):
    nombre: str = Field(min_length=1)
    direccion: str = Field(min_length=1)
    metodoPago: str = Field(default="Simulado", min_length=1)


class ItemCarrito(BaseModel):
    id: int
    cantidad: int = Field(gt=0)
    talla: str | None = None
    nombre: str = Field(min_length=1)
    precio: float = Field(gt=0)


class CheckoutRequest(BaseModel):
    comprador: Comprador
    items: list[ItemCarrito] = Field(min_length=1)
    total: float | None = Field(default=None, ge=0)


class ProductoCrear(BaseModel):
    nombre: str = Field(min_length=1)
    descripcion: str = Field(min_length=1)
    precio: float = Field(gt=0)
    imagen: str = ""
    categoria: str = Field(min_length=1)
    tallas: list[str] = Field(default_factory=list)
    color: str = ""
    stock: int = Field(default=0, ge=0)


class ProductoActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=1)
    descripcion: str | None = Field(default=None, min_length=1)
    precio: float | None = Field(default=None, gt=0)
    imagen: str | None = None
    categoria: str | None = Field(default=None, min_length=1)
    tallas: list[str] | None = None
    color: str | None = None
    stock: int | None = Field(default=None, ge=0)


def leer_datos() -> dict[str, Any]:
    with DATA_FILE.open("r", encoding="utf-8") as archivo:
        datos = json.load(archivo)
    if not isinstance(datos, dict) or not isinstance(datos.get("productos"), list):
        raise ValueError("El archivo de datos debe contener una lista 'productos'.")
    datos.setdefault("ordenes", [])
    return datos


def guardar_datos(datos: dict[str, Any]) -> None:
    archivo_temporal = DATA_FILE.with_suffix(DATA_FILE.suffix + ".tmp")
    with archivo_temporal.open("w", encoding="utf-8") as archivo:
        json.dump(datos, archivo, ensure_ascii=False, indent=2)
        archivo.write("\n")
    archivo_temporal.replace(DATA_FILE)


app = FastAPI(
    title="API Tienda de Ropa",
    description="API REST para catálogo, inventario y órdenes de una tienda de ropa.",
    version="1.0.0",
    redirect_slashes=False,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Se importa al final porque routes.py usa los modelos y funciones definidos aquí.
from backend.routes import router  # noqa: E402

app.include_router(router)
