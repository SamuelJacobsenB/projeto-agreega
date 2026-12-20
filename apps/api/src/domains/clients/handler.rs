use axum::{
    extract::{Path, State},
    http::StatusCode,
};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    app::AppState,
    domains::clients::{
        dtos::{ClientResponseDto, CreateClientRequestDto, UpdateClientRequestDto},
        service::Service,
    },
    response::{ApiResponse, ApiResult, ValidatedJson},
    security::auth_user::AuthUser,
};

pub struct Handler;

impl Handler {
    pub async fn list_clients(State(state): State<AppState>) -> ApiResult<Vec<ClientResponseDto>> {
        let clients = Service::list_clients(&state.pool).await?;
        let mut users = Service::get_oldest_client_users(&state.pool, &clients).await?;

        let client_dtos = clients
            .into_iter()
            .map(|client| {
                let user = users.remove(&client.id);
                ClientResponseDto::from((client, user))
            })
            .collect();

        Ok((
            StatusCode::OK,
            ApiResponse::success("Clientes encontrados.", Some(client_dtos)),
        ))
    }

    pub async fn get_client_by_id(
        State(state): State<AppState>,
        Path(id): Path<Uuid>,
    ) -> ApiResult<ClientResponseDto> {
        let client = Service::get_client_by_id(&state.pool, id).await?;
        let client = Self::client_response(&state.pool, client).await?;

        Ok((
            StatusCode::OK,
            ApiResponse::success("Cliente encontrado.", Some(client)),
        ))
    }

    pub async fn get_my_client(
        State(state): State<AppState>,
        AuthUser { id: user_id, .. }: AuthUser,
    ) -> ApiResult<ClientResponseDto> {
        let client = Service::get_my_client(&state.pool, user_id).await?;
        let client = Self::client_response(&state.pool, client).await?;

        Ok((
            StatusCode::OK,
            ApiResponse::success("Cliente encontrado.", Some(client)),
        ))
    }

    pub async fn create_client(
        State(state): State<AppState>,
        AuthUser { id: created_by, .. }: AuthUser,
        ValidatedJson(dto): ValidatedJson<CreateClientRequestDto>,
    ) -> ApiResult<ClientResponseDto> {
        let client = Service::create_client(&state.pool, &dto, created_by).await?;
        let client = Self::client_response(&state.pool, client).await?;

        Ok((
            StatusCode::CREATED,
            ApiResponse::success("Cliente criado com sucesso.", Some(client)),
        ))
    }

    pub async fn update_client(
        State(state): State<AppState>,
        AuthUser { id: updated_by, .. }: AuthUser,
        Path(id): Path<Uuid>,
        ValidatedJson(dto): ValidatedJson<UpdateClientRequestDto>,
    ) -> ApiResult<ClientResponseDto> {
        let client = Service::update_client(&state.pool, id, &dto, updated_by).await?;
        let client = Self::client_response(&state.pool, client).await?;

        Ok((
            StatusCode::OK,
            ApiResponse::success("Cliente atualizado com sucesso.", Some(client)),
        ))
    }

    pub async fn delete_client(
        State(state): State<AppState>,
        AuthUser { id: deleted_by, .. }: AuthUser,
        Path(id): Path<Uuid>,
    ) -> ApiResult<()> {
        Service::delete_client(&state.pool, id, deleted_by).await?;

        Ok((
            StatusCode::OK,
            ApiResponse::success("Cliente excluído com sucesso.", None),
        ))
    }

    async fn client_response(
        pool: &PgPool,
        client: crate::domains::clients::models::Client,
    ) -> crate::response::AppResult<ClientResponseDto> {
        let mut users =
            Service::get_oldest_client_users(pool, std::slice::from_ref(&client)).await?;
        let user = users.remove(&client.id);
        Ok(ClientResponseDto::from((client, user)))
    }
}
