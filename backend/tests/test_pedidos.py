from decimal import Decimal

from models.producto import Producto
from tests.ayudantes import cuerpo_pedido


def test_compra_descuenta_stock(client, cliente, producto):
    respuesta = client.post(
        "/pedidos",
        json=cuerpo_pedido(producto.id, cantidad=2),
        headers=cliente["headers"],
    )
    assert respuesta.status_code == 201
    assert respuesta.json()["total"] == 169800.0

    prod_actualizado = client.get(f"/productos/{producto.id}").json()
    assert prod_actualizado["stock"] == 3


def test_sin_stock_da_409_y_no_toca_nada(client, db_session, cliente, producto):
    segundo = Producto(
        nombre="Lattafa Asad EDP 100ml",
        precio_final=Decimal("69000.00"),
        cuotas_cantidad=6,
        cuotas_valor=Decimal("11500.00"),
        garantia_meses=6,
        stock=1,
    )
    db_session.add(segundo)
    db_session.commit()
    db_session.refresh(segundo)

    respuesta = client.post(
        "/pedidos",
        json={
            "items": [
                {"producto_id": producto.id, "cantidad": 2},
                {"producto_id": segundo.id, "cantidad": 5},
            ],
            "direccion_entrega": "Av. Cabildo 500, CABA",
        },
        headers=cliente["headers"],
    )
    assert respuesta.status_code == 409

    # El rollback debe dejar ambos stocks intactos y ningún pedido creado
    assert client.get(f"/productos/{producto.id}").json()["stock"] == 5
    assert client.get(f"/productos/{segundo.id}").json()["stock"] == 1
    assert client.get("/pedidos/mios", headers=cliente["headers"]).json() == []


def test_precio_congelado(client, cliente, admin, producto):
    compra = client.post(
        "/pedidos",
        json=cuerpo_pedido(producto.id, cantidad=1),
        headers=cliente["headers"],
    )
    assert compra.status_code == 201
    precio_original = compra.json()["items"][0]["precio_unitario"]

    # El admin sube el precio del producto después de la compra
    edicion = client.put(
        f"/productos/{producto.id}",
        json={"precio_final": 150000.0, "cuotas_valor": 25000.0},
        headers=admin["headers"],
    )
    assert edicion.status_code == 200

    mis_pedidos = client.get("/pedidos/mios", headers=cliente["headers"]).json()
    assert len(mis_pedidos) == 1
    assert mis_pedidos[0]["items"][0]["precio_unitario"] == precio_original
    assert mis_pedidos[0]["total"] == precio_original


def test_comprar_sin_sesion_da_401(client, producto):
    respuesta = client.post(
        "/pedidos",
        json=cuerpo_pedido(producto.id, cantidad=1),
    )
    assert respuesta.status_code == 401
