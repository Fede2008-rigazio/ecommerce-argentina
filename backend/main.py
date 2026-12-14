from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from routers.productos import router as productos_router

app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    description="API de e-commerce para tienda de perfumes árabes en Argentina (Ley 24.240 / Res. 424/2020 / Ley 25.326).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(productos_router)
