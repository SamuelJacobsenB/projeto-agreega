use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use validator::Validate;

use crate::domains::clients::models::ClientType;
use crate::domains::users::dtos::UserResponseDto;

#[derive(Debug, Deserialize, Validate)]
#[validate(schema(function = "crate::validation::validate_client_type"))]
pub struct CreateClientRequestDto {
    pub client_type: ClientType,

    #[validate(length(
        min = 3,
        max = 150,
        message = "Nome da empresa deve ter entre 3 e 150 caracteres."
    ))]
    #[validate(custom(function = "crate::validation::validate_not_blank"))]
    pub company_name: Option<String>,

    #[validate(length(min = 14, max = 14, message = "CNPJ deve ter 14 dígitos."))]
    #[validate(custom(function = "crate::validation::validate_cnpj"))]
    pub cnpj: Option<String>,

    #[validate(custom(function = "crate::validation::validate_brazilian_phone"))]
    pub phone: Option<String>,

    #[validate(email(message = "E-mail inválido."))]
    #[validate(length(max = 255, message = "E-mail deve ter no máximo 255 caracteres."))]
    pub email: Option<String>,

    #[validate(length(max = 255, message = "Endereço deve ter no máximo 255 caracteres."))]
    pub address: Option<String>,

    #[validate(length(
        min = 2,
        max = 100,
        message = "Cidade deve ter entre 2 e 100 caracteres."
    ))]
    #[validate(custom(function = "crate::validation::validate_not_blank"))]
    pub city: Option<String>,

    #[validate(custom(function = "crate::validation::validate_state_code"))]
    pub state: Option<String>,
}

#[derive(Debug, Deserialize, Validate)]
pub struct UpdateClientRequestDto {
    #[validate(length(
        min = 3,
        max = 150,
        message = "Nome da empresa deve ter entre 3 e 150 caracteres."
    ))]
    #[validate(custom(function = "crate::validation::validate_not_blank"))]
    #[serde(default)]
    pub company_name: Option<Option<String>>,

    #[validate(length(min = 14, max = 14, message = "CNPJ deve ter 14 dígitos."))]
    #[validate(custom(function = "crate::validation::validate_cnpj"))]
    #[serde(default)]
    pub cnpj: Option<Option<String>>,

    #[validate(custom(function = "crate::validation::validate_brazilian_phone"))]
    #[serde(default)]
    pub phone: Option<Option<String>>,

    #[validate(email(message = "E-mail inválido."))]
    #[validate(length(max = 255, message = "E-mail deve ter no máximo 255 caracteres."))]
    #[serde(default)]
    pub email: Option<Option<String>>,

    #[validate(length(max = 255))]
    #[serde(default)]
    pub address: Option<Option<String>>,

    #[validate(length(min = 2, max = 100))]
    #[validate(custom(function = "crate::validation::validate_not_blank"))]
    #[serde(default)]
    pub city: Option<Option<String>>,

    #[validate(custom(function = "crate::validation::validate_state_code"))]
    #[serde(default)]
    pub state: Option<Option<String>>,
}

#[derive(Debug, Serialize)]
pub struct ClientResponseDto {
    pub id: Uuid,
    pub client_type: ClientType,
    pub company_name: Option<String>,
    pub cnpj: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub address: Option<String>,
    pub city: Option<String>,
    pub state: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub user: Option<UserResponseDto>,
}
