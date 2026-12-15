import base64
import hashlib
import hmac
import json
import secrets
import time
from typing import Any

from core.config import settings


def generar_password_hash(password: str) -> str:
    """Genera un hash criptográfico PBKDF2-HMAC-SHA256 con sal aleatoria."""
    salt = secrets.token_hex(16)
    iterations = 600_000
    dk = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        iterations,
    )
    return f"pbkdf2:sha256:{iterations}${salt}${dk.hex()}"


def verificar_password(password: str, password_hash: str) -> bool:
    """Verifica en tiempo constante una contraseña contra su hash almacenado."""
    try:
        header, salt, stored_hex = password_hash.split("$")
        _, algo, iter_str = header.split(":")
        iterations = int(iter_str)
        dk = hashlib.pbkdf2_hmac(
            algo,
            password.encode("utf-8"),
            salt.encode("utf-8"),
            iterations,
        )
        return hmac.compare_digest(dk.hex(), stored_hex)
    except Exception:
        return False


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(segment: str) -> bytes:
    padding = "=" * (-len(segment) % 4)
    return base64.urlsafe_b64decode(segment + padding)


def crear_token_acceso(data: dict[str, Any], expires_minutes: int | None = None) -> str:
    """Genera un token JWT HS256 firmado con SECRET_KEY."""
    minutos = settings.ACCESS_MIN if expires_minutes is None else expires_minutes
    secret = (settings.SECRET_KEY or "dev-fallback-secret-key").encode("utf-8")
    header = _b64url_encode(
        json.dumps({"alg": settings.ALGORITHM, "typ": "JWT"}, separators=(",", ":")).encode("utf-8")
    )
    payload_dict = {
        **data,
        "exp": int(time.time()) + minutos * 60,
    }
    payload = _b64url_encode(
        json.dumps(payload_dict, separators=(",", ":")).encode("utf-8")
    )
    signing_input = f"{header}.{payload}".encode("ascii")
    signature = _b64url_encode(
        hmac.new(secret, signing_input, hashlib.sha256).digest()
    )
    return f"{header}.{payload}.{signature}"


def verificar_token_acceso(token: str) -> dict[str, Any] | None:
    """Valida firma y expiración de un token JWT HS256."""
    try:
        header_b64, payload_b64, sig_b64 = token.split(".")
        secret = (settings.SECRET_KEY or "dev-fallback-secret-key").encode("utf-8")
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        expected_sig = _b64url_encode(
            hmac.new(secret, signing_input, hashlib.sha256).digest()
        )
        if not hmac.compare_digest(sig_b64, expected_sig):
            return None
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None
