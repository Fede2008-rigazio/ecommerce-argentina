def test_salud_responde_con_la_base(client):
    respuesta = client.get("/salud")
    assert respuesta.status_code == 200
    assert respuesta.json() == {"estado": "ok", "base": "ok"}
