def test_archivo_trampa_da_415(client, admin, producto):
    archivo_falso = ("trampa.png", b"esto es texto plano, no una imagen", "image/png")
    resp = client.post(
        f"/productos/{producto.id}/imagen",
        files={"archivo": archivo_falso},
        headers=admin["headers"],
    )
    assert resp.status_code == 415


def test_cliente_no_puede_subir_imagen(client, cliente, producto):
    png_minimo = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    resp = client.post(
        f"/productos/{producto.id}/imagen",
        files={"archivo": ("valido.png", png_minimo, "image/png")},
        headers=cliente["headers"],
    )
    assert resp.status_code == 403


def test_sin_sesion_no_puede_subir_imagen(client, producto):
    png_minimo = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    resp = client.post(
        f"/productos/{producto.id}/imagen",
        files={"archivo": ("valido.png", png_minimo, "image/png")},
    )
    assert resp.status_code == 401
