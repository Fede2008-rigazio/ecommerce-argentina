# Oud Al Sur — E-Commerce de Perfumes Árabes (Argentina)

Tienda web full stack construida con **FastAPI + SQLAlchemy + Alembic + PostgreSQL** (backend) y **React 19 + Vite + TailwindCSS + PWA offline** (frontend), cumpliendo con el marco legal argentino de comercio electrónico (**Ley 24.240**, **Res. 424/2020** y **Ley 25.326**).

## Base de datos y despliegue en producción

- **Motor**: PostgreSQL (`psycopg2-binary` + SQLAlchemy 2.0 + Alembic).
- **Servicio recomendado en producción**: **Neon** (PostgreSQL serverless gestionado) conectado desde **Render** (Backend FastAPI) y **Vercel** (Frontend React + Vite).
  - *Condiciones del plan gratuito*: Neon suspende la instancia tras inactividad y Render hiberna el servicio web gratuito tras ~15 min sin tráfico (la primera solicitud puede tardar hasta ~60 s). Para tolerarlo sin caídas, `backend/core/database.py` configura `pool_pre_ping=True` y `pool_recycle=300`, y el catálogo del frontend muestra un aviso amigable a los 5 segundos mientras despierta el servidor.
- **Variables de entorno** (nunca versionar `.env` reales):
  - Backend (`backend/.env.example`): `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS`, y opcionalmente `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` para correr `python seed.py` de forma idempotente.
  - Frontend (`frontend/.env.example`): `VITE_API_URL` apuntando a la URL pública del backend en Render.

## Tests

### Cómo ejecutarlos

- **Frontend (Vitest + Testing Library + jsdom)**:
  ```bash
  cd frontend
  npm run test:run
  ```
- **Backend (Pytest + SQLite en memoria)**:
  ```bash
  cd backend
  pytest -v
  ```

### Reglas protegidas por cada test

| Suite | Archivo | Test | Regla de negocio / legal que protege |
|---|---|---|---|
| Frontend | `src/hooks/useConectado.test.js` | `arranca conectado (true) y reacciona a los eventos offline y online` | Detecta pérdida y recuperación de conexión para modo PWA offline. |
| Frontend | `src/pages/Registro.test.jsx` | `casilla de consentimiento arranca sin marcar...` | **Ley 25.326**: exige consentimiento expreso antes de habilitar el registro. |
| Frontend | `src/pages/Arrepentimiento.test.jsx` | `funciona sin AuthProvider, no envía Authorization, manda pedido_id numérico y muestra el código` | **Res. 424/2020**: el Botón de Arrepentimiento no requiere login ni token y muestra el código de trámite. |
| Frontend | `src/context/CarritoContext.test.jsx` | `agregar dos veces el mismo producto suma cantidad sin duplicar filas` | Evita ítems duplicados en el carrito. |
| Frontend | `src/context/CarritoContext.test.jsx` | `calcula correctamente el total con dos productos distintos` | Garantiza exactitud del total final mostrado al consumidor (**Ley 24.240**). |
| Frontend | `src/context/CarritoContext.test.jsx` | `sobrevive a desmontar y volver a montar usando localStorage` | Conserva el carrito al recargar la página. |
| Backend | `tests/test_salud.py` | `test_salud_responde_con_la_base` | Confirma disponibilidad de la API y conectividad SQL (`SELECT 1`) en `GET /salud`. |
| Backend | `tests/test_registro.py` | `test_registro_sin_consentimiento_se_rechaza` | **Ley 25.326**: rechaza con `422` el registro sin consentimiento expreso. |
| Backend | `tests/test_registro.py` | `test_registro_con_consentimiento_y_login` | Crea usuario (`201`) sin exponer contraseña ni hash y valida login posterior (`200`). |
| Backend | `tests/test_registro.py` | `test_login_con_clave_incorrecta` | Rechaza contraseñas inválidas con `401`. |
| Backend | `tests/test_pedidos.py` | `test_compra_descuenta_stock` | Descuenta stock real de forma atómica al confirmar una compra (`201`). |
| Backend | `tests/test_pedidos.py` | `test_sin_stock_da_409_y_no_toca_nada` | Devuelve `409 Conflict` y hace rollback completo si algún ítem no tiene stock. |
| Backend | `tests/test_pedidos.py` | `test_precio_congelado` | **Ley 24.240**: congela el precio histórico del pedido aunque el producto cambie de precio después. |
| Backend | `tests/test_pedidos.py` | `test_comprar_sin_sesion_da_401` | Impide crear pedidos sin autenticación (`401`). |
| Backend | `tests/test_arrepentimiento.py` | `test_arrepentimiento_sin_sesion` | **Res. 424/2020**: permite revocar compra sin login (`201` con código) y repone stock. |
| Backend | `tests/test_arrepentimiento.py` | `test_arrepentimiento_no_revela` | Evita enumeración de pedidos inexistentes devolviendo `201` con código genérico. |
| Backend | `tests/test_imagen.py` | `test_archivo_trampa_da_415` | Valida firma binaria (magic bytes) y rechaza archivos falsos con `415`. |
| Backend | `tests/test_imagen.py` | `test_cliente_no_puede_subir_imagen` | Impide que usuarios `customer` suban imágenes (`403`). |
| Backend | `tests/test_imagen.py` | `test_sin_sesion_no_puede_subir_imagen` | Impide subir imágenes sin autenticación (`401`). |
