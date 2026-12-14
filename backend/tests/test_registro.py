from tests.ayudantes import registrar, token_de


def test_registro_sin_consentimiento_se_rechaza(client):
    respuesta = registrar(
        client,
        nombre="Sin Consentimiento",
        email="sin.consentimiento@correo.com.ar",
        password="Password123!",
        acepta_datos_personales=False,
    )
    assert respuesta.status_code == 422


def test_registro_con_consentimiento_y_login(client):
    registro = registrar(
        client,
        nombre="Lucía Fernández",
        email="lucia@correo.com.ar",
        password="Password123!",
        acepta_datos_personales=True,
    )
    assert registro.status_code == 201
    datos = registro.json()
    assert "password" not in datos["usuario"]
    assert "password_hash" not in datos["usuario"]
    assert datos["usuario"]["email"] == "lucia@correo.com.ar"

    login = token_de(client, "lucia@correo.com.ar", "Password123!")
    assert login.status_code == 200
    assert "access_token" in login.json()


def test_login_con_clave_incorrecta(client, cliente):
    login = token_de(client, cliente["email"], "ClaveEquivocada999")
    assert login.status_code == 401
