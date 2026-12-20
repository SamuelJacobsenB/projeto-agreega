use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    domains::clients::service::Service as ClientService,
    domains::projects::{
        dtos::{CreateProjectRequestDto, UpdateProjectRequestDto},
        models::Project,
        repository::Repository,
    },
    domains::users::models::UserRole,
    response::{AppError, AppResult},
};

pub struct Service;

impl Service {
    pub async fn list_projects(pool: &PgPool) -> AppResult<Vec<Project>> {
        Repository::find_all(pool).await
    }

    pub async fn list_accessible_projects(
        pool: &PgPool,
        user_id: Uuid,
        role: UserRole,
    ) -> AppResult<Vec<Project>> {
        if role != UserRole::Client {
            return Repository::find_all(pool).await;
        }

        let client_id =
            sqlx::query_scalar::<_, Option<Uuid>>("SELECT client_id FROM users WHERE id = $1")
                .bind(user_id)
                .fetch_optional(pool)
                .await
                .map_err(|_| AppError::Database("Falha ao buscar projetos nos dados.".to_string()))?
                .flatten()
                .ok_or_else(|| AppError::Forbidden("Acesso restrito.".to_string()))?;

        Repository::find_by_client_id(pool, client_id).await
    }

    pub async fn get_accessible_project_by_id(
        pool: &PgPool,
        id: Uuid,
        user_id: Uuid,
        role: UserRole,
    ) -> AppResult<Project> {
        let project = Self::get_project_by_id(pool, id).await?;
        if role == UserRole::Client {
            let client_id =
                sqlx::query_scalar::<_, Option<Uuid>>("SELECT client_id FROM users WHERE id = $1")
                    .bind(user_id)
                    .fetch_optional(pool)
                    .await
                    .map_err(|_| {
                        AppError::Database("Falha ao validar acesso ao projeto.".to_string())
                    })?
                    .flatten();

            if client_id != Some(project.client_id) {
                return Err(AppError::Forbidden("Acesso restrito.".to_string()));
            }
        }
        Ok(project)
    }

    pub async fn get_project_by_id(pool: &PgPool, id: Uuid) -> AppResult<Project> {
        Repository::find_by_id(pool, id)
            .await?
            .ok_or_else(|| AppError::NotFound("Projeto não encontrado.".to_string()))
    }

    pub async fn create_project(
        pool: &PgPool,
        dto: &CreateProjectRequestDto,
        user_id: Uuid,
    ) -> AppResult<Project> {
        ClientService::get_client_by_id(pool, dto.client_id).await?;

        Repository::create(pool, dto, user_id).await
    }

    pub async fn update_project(
        pool: &PgPool,
        id: Uuid,
        dto: &UpdateProjectRequestDto,
        user_id: Uuid,
    ) -> AppResult<Project> {
        Repository::update(pool, id, dto, user_id).await
    }

    pub async fn delete_project(pool: &PgPool, id: Uuid, user_id: Uuid) -> AppResult<()> {
        Repository::delete(pool, id, user_id).await
    }
}
