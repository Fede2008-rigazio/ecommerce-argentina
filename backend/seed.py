"""Script de carga inicial de perfumes árabes reales en PostgreSQL."""

from decimal import Decimal
import hashlib
import secrets
from sqlalchemy import select

from core.database import SessionLocal
from models.producto import Producto
from models.usuario import Usuario


def generar_password_hash(password: str) -> str:
    """Genera un hash criptográfico PBKDF2-HMAC-SHA256 con sal aleatoria."""
    salt = secrets.token_hex(16)
    iterations = 600_000
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), iterations)
    return f"pbkdf2:sha256:{iterations}${salt}${dk.hex()}"


USUARIOS_INICIALES = [
    {
        "nombre": "Administrador Oud Al Sur",
        "email": "admin@oudalsur.com.ar",
        "password_plain": "Admin1234!",
        "rol": "admin",
    },
    {
        "nombre": "Sofía Martínez",
        "email": "sofia.martinez@correo.com.ar",
        "password_plain": "Cliente1234!",
        "rol": "customer",
    },
    {
        "nombre": "Mateo Gómez",
        "email": "mateo.gomez@correo.com.ar",
        "password_plain": "Cliente1234!",
        "rol": "customer",
    },
]

PERFUMES_INICIALES = [
    {
        "nombre": "Lattafa Khamrah EDP 100ml",
        "precio_final": Decimal("84900.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("14150.00"),
        "garantia_meses": 6,
        "stock": 18,
        "imagen_url": "/perfumes/lattafa-khamrah.png",
    },
    {
        "nombre": "Armaf Club de Nuit Intense Man EDT 105ml",
        "precio_final": Decimal("92400.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("15400.00"),
        "garantia_meses": 6,
        "stock": 24,
        "imagen_url": "/perfumes/armaf-cdnim.webp",
    },
    {
        "nombre": "Lattafa Asad EDP 100ml",
        "precio_final": Decimal("69000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("11500.00"),
        "garantia_meses": 6,
        "stock": 15,
        "imagen_url": "/perfumes/lattafa-asad.png",
    },
    {
        "nombre": "Afnan 9PM EDP 100ml",
        "precio_final": Decimal("78600.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("13100.00"),
        "garantia_meses": 6,
        "stock": 20,
        "imagen_url": "/perfumes/afnan-9pm.jpg",
    },
    {
        "nombre": "Lattafa Bade'e Al Oud (Oud for Glory) EDP 100ml",
        "precio_final": Decimal("89400.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("14900.00"),
        "garantia_meses": 6,
        "stock": 12,
        "imagen_url": "/perfumes/lattafa-oud-for-glory.jpg",
    },
    {
        "nombre": "Al Haramain Amber Oud Gold Edition EDP 120ml",
        "precio_final": Decimal("138000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("23000.00"),
        "garantia_meses": 12,
        "stock": 9,
        "imagen_url": "/perfumes/al-haramain-amber-oud-gold.jpg",
    },
    {
        "nombre": "Rasasi Hawas for Him EDP 100ml",
        "precio_final": Decimal("108000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("18000.00"),
        "garantia_meses": 6,
        "stock": 14,
        "imagen_url": "/perfumes/rasasi-hawas.png",
    },
    {
        "nombre": "Lattafa Yara EDP 100ml",
        "precio_final": Decimal("74400.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("12400.00"),
        "garantia_meses": 6,
        "stock": 22,
        "imagen_url": "/perfumes/lattafa-yara.jpg",
    },
    {
        "nombre": "Swiss Arabian Shaghaf Oud EDP 75ml",
        "precio_final": Decimal("114000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("19000.00"),
        "garantia_meses": 12,
        "stock": 7,
        "imagen_url": "/perfumes/swiss-arabian-shaghaf-oud.webp",
    },
    {
        "nombre": "Afnan Supremacy Not Only Intense Extrait 100ml",
        "precio_final": Decimal("126000.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("21000.00"),
        "garantia_meses": 12,
        "stock": 11,
        "imagen_url": "/perfumes/afnan-supremacy-noi.jpg",
    },
    {
        "nombre": "Lattafa Fakhar Black EDP 100ml",
        "precio_final": Decimal("64800.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("10800.00"),
        "garantia_meses": 6,
        "stock": 16,
        "imagen_url": "/perfumes/lattafa-fakhar-black.png",
    },
    {
        "nombre": "Armaf Tres Nuit Pour Homme EDT 100ml",
        "precio_final": Decimal("67200.00"),
        "cuotas_cantidad": 6,
        "cuotas_valor": Decimal("11200.00"),
        "garantia_meses": 6,
        "stock": 10,
        "imagen_url": "/perfumes/armaf-tres-nuit.jpg",
    },
]


def run_seed() -> None:
    db = SessionLocal()
    try:
        existentes = {
            p.nombre: p for p in db.execute(select(Producto)).scalars().all()
        }

        if not existentes:
            productos = [Producto(**item) for item in PERFUMES_INICIALES]
            db.add_all(productos)
            db.commit()
            print(f"Se insertaron {len(productos)} perfumes árabes en PostgreSQL.")
            return

        actualizados = 0
        for item in PERFUMES_INICIALES:
            producto = existentes.get(item["nombre"])
            if producto and producto.imagen_url != item["imagen_url"]:
                producto.imagen_url = item["imagen_url"]
                actualizados += 1

        if actualizados:
            db.commit()
            print(f"Se actualizaron las imágenes de {actualizados} perfumes en PostgreSQL.")
        else:
            print(f"La tabla productos ya tiene {len(existentes)} registros completos. Seed omitido.")

        usuarios_existentes = {
            u.email: u for u in db.execute(select(Usuario)).scalars().all()
        }
        nuevos_usuarios = []
        for u in USUARIOS_INICIALES:
            if u["email"] not in usuarios_existentes:
                nuevos_usuarios.append(
                    Usuario(
                        nombre=u["nombre"],
                        email=u["email"],
                        password_hash=generar_password_hash(u["password_plain"]),
                        rol=u["rol"],
                    )
                )

        if nuevos_usuarios:
            db.add_all(nuevos_usuarios)
            db.commit()
            print(f"Se crearon {len(nuevos_usuarios)} usuarios iniciales en PostgreSQL.")
        else:
            print(f"La tabla usuarios ya tiene {len(usuarios_existentes)} registros. Seed de usuarios omitido.")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
