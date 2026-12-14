"""Script idempotente de carga inicial de perfumes árabes y usuario admin."""

from decimal import Decimal
import os
from sqlalchemy import select

from core.database import Base, SessionLocal, engine
from core.security import generar_password_hash
import models  # noqa: F401
from models.producto import Producto
from models.usuario import Usuario

PERFUMES_INICIALES = [
    {
        "nombre": "Lattafa Khamrah EDP 100ml",
        "precio_final": Decimal("84900.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("14150.00"),
        "garantia_meses": 6,
        "stock": 18,
        "imagen_url": "/demo/lattafa-khamrah.png",
    },
    {
        "nombre": "Armaf Club de Nuit Intense Man EDT 105ml",
        "precio_final": Decimal("92400.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("15400.00"),
        "garantia_meses": 6,
        "stock": 24,
        "imagen_url": "/demo/armaf-cdnim.webp",
    },
    {
        "nombre": "Lattafa Asad EDP 100ml",
        "precio_final": Decimal("69000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("11500.00"),
        "garantia_meses": 6,
        "stock": 15,
        "imagen_url": "/demo/lattafa-asad.png",
    },
    {
        "nombre": "Afnan 9PM EDP 100ml",
        "precio_final": Decimal("78600.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("13100.00"),
        "garantia_meses": 6,
        "stock": 20,
        "imagen_url": "/demo/afnan-9pm.jpg",
    },
    {
        "nombre": "Lattafa Bade'e Al Oud (Oud for Glory) EDP 100ml",
        "precio_final": Decimal("89400.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("14900.00"),
        "garantia_meses": 6,
        "stock": 12,
        "imagen_url": "/demo/lattafa-oud-for-glory.jpg",
    },
    {
        "nombre": "Al Haramain Amber Oud Gold Edition EDP 120ml",
        "precio_final": Decimal("138000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("23000.00"),
        "garantia_meses": 12,
        "stock": 9,
        "imagen_url": "/demo/al-haramain-amber-oud-gold.jpg",
    },
    {
        "nombre": "Rasasi Hawas for Him EDP 100ml",
        "precio_final": Decimal("108000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("18000.00"),
        "garantia_meses": 6,
        "stock": 14,
        "imagen_url": "/demo/rasasi-hawas.png",
    },
    {
        "nombre": "Lattafa Yara EDP 100ml",
        "precio_final": Decimal("74400.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("12400.00"),
        "garantia_meses": 6,
        "stock": 22,
        "imagen_url": "/demo/lattafa-yara.jpg",
    },
    {
        "nombre": "Swiss Arabian Shaghaf Oud EDP 75ml",
        "precio_final": Decimal("114000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("19000.00"),
        "garantia_meses": 12,
        "stock": 7,
        "imagen_url": "/demo/swiss-arabian-shaghaf-oud.webp",
    },
    {
        "nombre": "Afnan Supremacy Not Only Intense Extrait 100ml",
        "precio_final": Decimal("126000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("21000.00"),
        "garantia_meses": 12,
        "stock": 11,
        "imagen_url": "/demo/afnan-supremacy-noi.jpg",
    },
    {
        "nombre": "Lattafa Fakhar Black EDP 100ml",
        "precio_final": Decimal("64800.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("10800.00"),
        "garantia_meses": 6,
        "stock": 16,
        "imagen_url": "/demo/lattafa-fakhar-black.png",
    },
    {
        "nombre": "Armaf Tres Nuit Pour Homme EDT 100ml",
        "precio_final": Decimal("67200.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("11200.00"),
        "garantia_meses": 6,
        "stock": 10,
        "imagen_url": "/demo/armaf-tres-nuit.jpg",
    },
]


def run_seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        existentes = {
            p.nombre: p for p in db.execute(select(Producto)).scalars().all()
        }

        for item in PERFUMES_INICIALES:
            producto = existentes.get(item["nombre"])
            if producto is None:
                db.add(Producto(**item))
            elif producto.imagen_url != item["imagen_url"]:
                producto.imagen_url = item["imagen_url"]

        admin_email = os.environ.get("SEED_ADMIN_EMAIL", "").strip().lower()
        admin_password = os.environ.get("SEED_ADMIN_PASSWORD", "").strip()
        if admin_email and admin_password:
            admin_existente = db.execute(
                select(Usuario).where(Usuario.email == admin_email)
            ).scalar_one_or_none()
            if admin_existente is None:
                db.add(
                    Usuario(
                        nombre="Administrador",
                        email=admin_email,
                        password_hash=generar_password_hash(admin_password),
                        rol="admin",
                    )
                )

        db.commit()
        print("Seed listo.")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
