from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UsuarioRegistro(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    acepta_datos_personales: bool

    @field_validator("acepta_datos_personales")
    @classmethod
    def validar_consentimiento(cls, valor: bool) -> bool:
        if valor is not True:
            raise ValueError(
                "Debés aceptar el tratamiento de datos personales (Ley 25.326)."
            )
        return valor


class UsuarioLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UsuarioRolUpdate(BaseModel):
    rol: str = Field(..., pattern="^(admin|customer)$")


class UsuarioOut(BaseModel):
    id: int
    nombre: str
    email: str
    rol: str
    ultimo_acceso: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioOut
