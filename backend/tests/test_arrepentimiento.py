from tests.ayudantes import cuerpo_pedido


def test_arrepentimiento_sin_sesion(client, cliente, producto):
    compra = client.post(
        "/pedidos",
        json=cuerpo_pedido(producto.id, cantidad=2),
        headers=cliente["headers"],
    )
    assert compra.status_code == 201
    pedido_id = compra.json()["id"]
    assert client.get(f"/productos/{producto.id}").json()["stock"] == 3

    # Sin header Authorization (Res. 424/2020)
    resp = client.post(
        "/arrepentimiento",
        json={
            "pedido_id": pedido_id,
            "email": cliente["email"],
            "motivo": "Cambié de opinión",
        },
    )
    assert resp.status_code == 201
    body = resp.json()
    assert "codigo" in body and body["codigo"].startswith("ARR-")

    # El stock debe haberse restaurado y el pedido eliminado de la base de datos
    assert client.get(f"/productos/{producto.id}").json()["stock"] == 5
    assert client.get("/pedidos/mios", headers=cliente["headers"]).json() == []


def test_arrepentimiento_no_revela(client):
    resp = client.post(
        "/arrepentimiento",
        json={
            "pedido_id": 99999,
            "email": "noexiste@correo.com.ar",
        },
    )
    assert resp.status_code == 201
    body = resp.json()
    assert "codigo" in body and body["codigo"].startswith("ARR-")
