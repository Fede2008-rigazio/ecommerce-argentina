from contextlib import asynccontextmanager
import os
from pathlib import Path

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session

from core.config import settings
from core.database import Base, engine
from dependencies import get_db
import models  # noqa: F401 - Registra todos los modelos en Base.metadata
from routers.pedidos import arrepentimiento_router, router as pedidos_router
from routers.productos import router as productos_router
from routers.usuarios import auth_router, router as usuarios_router

BASE_DIR = Path(__file__).resolve().parent
UPLOADS_DIR = BASE_DIR / "uploads"
DEMO_DIR = BASE_DIR / "static" / "demo"

Path(UPLOADS_DIR / "productos").mkdir(parents=True, exist_ok=True)
DEMO_DIR.mkdir(parents=True, exist_ok=True)


class StaticConCache(StaticFiles):
    """StaticFiles con encabezado Cache-Control inmutable para respuestas 200."""

    async def get_response(self, path: str, scope):
        respuesta = await super().get_response(path, scope)
        if respuesta.status_code == 200:
            respuesta.headers["Cache-Control"] = "public, max-age=2592000, immutable"
        return respuesta


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if os.environ.get("TESTING") != "1":
        Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="API de e-commerce para tienda de perfumes árabes (Ley 24.240 / Res. 424/2020 / Ley 25.326).",
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticConCache(directory=str(UPLOADS_DIR)), name="static")
app.mount("/demo", StaticConCache(directory=str(DEMO_DIR)), name="demo")


@app.get("/salud", tags=["Salud"])
def verificar_salud(db: Session = Depends(get_db)) -> dict[str, str]:
    db.execute(text("SELECT 1"))
    return {"estado": "ok", "base": "ok"}


app.include_router(productos_router)
app.include_router(usuarios_router)
app.include_router(auth_router)
app.include_router(pedidos_router)
app.include_router(arrepentimiento_router)
