from fastapi.testclient import TestClient


def registrar(
    client: TestClient,
    nombre: str,
    email: str,
    password: str,
    acepta_datos_personales: bool = True,
):
    return client.post(
        "/usuarios/registro",
        json={
            "nombre": nombre,
            "email": email,
            "password": password,
            "acepta_datos_personales": acepta_datos_personales,
        },
    )


def token_de(client: TestClient, email: str, password: str):
    return client.post(
        "/auth/login",
        data={"username": email, "password": password},
    )


def cuerpo_pedido(
    producto_id: int,
    cantidad: int = 1,
    direccion_entrega: str = "Av. Corrientes 1234, CABA",
) -> dict:
    return {
        "items": [{"producto_id": producto_id, "cantidad": cantidad}],
        "direccion_entrega": direccion_entrega,
    }
