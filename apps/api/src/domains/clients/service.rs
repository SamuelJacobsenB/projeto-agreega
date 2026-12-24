use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    domains::clients::{
        dtos::{CreateClientRequestDto, UpdateClientRequestDto},
        models::{Client, ClientType},
        repository::Repository,
    },
    domains::users::dtos::UserResponseDto,
    response::{AppError, AppResult},
};
use std::collections::HashMap;

pub struct Service;

impl Service {
    pub async fn list_clients(pool: &PgPool) -> AppResult<Vec<Client>> {
        Repository::find_all(pool).await
    }

    pub async fn get_oldest_client_users(
        pool: &PgPool,
        clients: &[Client],
    ) -> AppResult<HashMap<Uuid, UserResponseDto>> {
        let client_ids: Vec<Uuid> = clients
            .iter()
            .filter(|client| client.client_type == ClientType::Individual)
            .map(|client| client.id)
            .collect();

        if client_ids.is_empty() {
            return Ok(HashMap::new());
        }

        Repository::find_oldest_users_by_client_ids(pool, &client_ids).await
    }

    pub async fn get_client_by_id(pool: &PgPool, id: Uuid) -> AppResult<Client> {
        Repository::find_by_id(pool, id)
            .await?
            .ok_or_else(|| AppError::NotFound("Cliente não encontrado.".to_string()))
    }

    pub async fn get_my_client(pool: &PgPool, user_id: Uuid) -> AppResult<Client> {
        Repository::find_client_by_user_id(pool, user_id)
            .await?
            .ok_or_else(|| AppError::NotFound("Cliente não encontrado.".to_string()))
    }

    pub async fn create_client(
        pool: &PgPool,
        dto: &CreateClientRequestDto,
        created_by: Uuid,
    ) -> AppResult<Client> {
        if let Some(cnpj) = &dto.cnpj {
            if Repository::exists_by_cnpj(pool, cnpj, None).await? {
                return Err(AppError::Conflict(
                    "Este CNPJ já foi cadastrado.".to_string(),
                ));
            }
        }

        if let Some(email) = &dto.email {
            if Repository::exists_by_email(pool, email, None).await? {
                return Err(AppError::Conflict(
                    "Este e-mail já foi cadastrado.".to_string(),
                ));
            }
        }

        Repository::create(pool, dto, created_by).await
    }

    pub async fn update_client(
        pool: &PgPool,
        id: Uuid,
        dto: &UpdateClientRequestDto,
        updated_by: Uuid,
    ) -> AppResult<Client> {
        if let Some(cnpj) = dto
            .cnpj
            .as_ref()
            .and_then(|value| value.as_ref().map(String::as_str))
        {
            if Repository::exists_by_cnpj(pool, cnpj, Some(id)).await? {
                return Err(AppError::Conflict(
                    "Este CNPJ já foi cadastrado.".to_string(),
                ));
            }
        }

        if let Some(email) = dto
            .email
            .as_ref()
            .and_then(|value| value.as_ref().map(String::as_str))
        {
            if Repository::exists_by_email(pool, email, Some(id)).await? {
                return Err(AppError::Conflict(
                    "Este e-mail já foi cadastrado.".to_string(),
                ));
            }
        }

        Repository::update(pool, id, dto, updated_by).await
    }

    pub async fn delete_client(pool: &PgPool, id: Uuid, deleted_by: Uuid) -> AppResult<()> {
        Repository::delete(pool, id, deleted_by).await
    }
}
