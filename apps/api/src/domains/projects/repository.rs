use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    domains::audit::repository::Repository as AuditRepository,
    domains::projects::{
        dtos::{CreateProjectRequestDto, UpdateProjectRequestDto},
        models::Project,
    },
    response::{AppError, AppResult},
};

pub struct Repository;

impl Repository {
    pub async fn find_all(pool: &PgPool) -> AppResult<Vec<Project>> {
        sqlx::query_as::<_, Project>("SELECT * FROM projects ORDER BY created_at DESC")
            .fetch_all(pool)
            .await
            .map_err(|_| AppError::Database("Falha ao buscar projetos nos dados.".to_string()))
    }

    pub async fn find_by_client_id(pool: &PgPool, client_id: Uuid) -> AppResult<Vec<Project>> {
        sqlx::query_as::<_, Project>(
            "SELECT * FROM projects WHERE client_id = $1 ORDER BY created_at DESC",
        )
        .bind(client_id)
        .fetch_all(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar projetos nos dados.".to_string()))
    }

    pub async fn find_by_id(pool: &PgPool, id: Uuid) -> AppResult<Option<Project>> {
        sqlx::query_as::<_, Project>(
            r#"
                SELECT *
                FROM projects
                WHERE id = $1
            "#,
        )
        .bind(id)
        .fetch_optional(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar projeto nos dados.".to_string()))
    }

    pub async fn create(
        pool: &PgPool,
        dto: &CreateProjectRequestDto,
        created_by: Uuid,
    ) -> AppResult<Project> {
        let mut transaction = pool
            .begin()
            .await
            .map_err(|_| AppError::Database("Falha ao iniciar criação do projeto.".to_string()))?;

        let project = sqlx::query_as::<_, Project>(
            r#"
            INSERT INTO projects (
                id,
                client_id,
                name,
                description,
                project_type,
                status,
                address,
                city,
                state,
                start_date,
                estimated_end_date,
                cover_file_id
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
            "#,
        )
        .bind(Uuid::new_v4())
        .bind(dto.client_id)
        .bind(&dto.name)
        .bind(&dto.description)
        .bind(dto.project_type)
        .bind(dto.status)
        .bind(&dto.address)
        .bind(&dto.city)
        .bind(&dto.state)
        .bind(dto.start_date)
        .bind(dto.estimated_end_date)
        .bind(dto.cover_file_id)
        .fetch_one(&mut *transaction)
        .await
        .map_err(|_| AppError::Database("Falha ao criar projeto nos dados.".to_string()))?;

        AuditRepository::create_in_transaction(
            &mut transaction,
            created_by,
            "project.created",
            "project",
            project.id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao confirmar criação do projeto.".to_string())
        })?;

        Ok(project)
    }

    pub async fn update(
        pool: &PgPool,
        id: Uuid,
        dto: &UpdateProjectRequestDto,
        updated_by: Uuid,
    ) -> AppResult<Project> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar atualização do projeto.".to_string())
        })?;

        let project = sqlx::query_as::<_, Project>(
            r#"
            UPDATE projects
            SET name = COALESCE($1, name),
                description = CASE WHEN $2 THEN $3 ELSE description END,
                project_type = COALESCE($4, project_type),
                status = COALESCE($5, status),
                address = CASE WHEN $6 THEN $7 ELSE address END,
                city = COALESCE($8, city),
                state = COALESCE($9, state),
                start_date = CASE WHEN $10 THEN $11 ELSE start_date END,
                estimated_end_date = CASE WHEN $12 THEN $13 ELSE estimated_end_date END,
                cover_file_id = CASE WHEN $14 THEN $15 ELSE cover_file_id END,
                updated_at = NOW()
            WHERE id = $16
            RETURNING *
        "#,
        )
        .bind(&dto.name)
        .bind(dto.description.is_some())
        .bind(
            dto.description
                .as_ref()
                .and_then(|value| value.as_ref().map(String::as_str)),
        )
        .bind(dto.project_type)
        .bind(dto.status)
        .bind(dto.address.is_some())
        .bind(
            dto.address
                .as_ref()
                .and_then(|value| value.as_ref().map(String::as_str)),
        )
        .bind(&dto.city)
        .bind(&dto.state)
        .bind(dto.start_date.is_some())
        .bind(
            dto.start_date
                .as_ref()
                .and_then(|value| value.as_ref().copied()),
        )
        .bind(dto.estimated_end_date.is_some())
        .bind(
            dto.estimated_end_date
                .as_ref()
                .and_then(|value| value.as_ref().copied()),
        )
        .bind(dto.cover_file_id.is_some())
        .bind(
            dto.cover_file_id
                .as_ref()
                .and_then(|value| value.as_ref().copied()),
        )
        .bind(id)
        .fetch_optional(&mut *transaction)
        .await
        .map_err(|_| AppError::Database("Falha ao atualizar projeto nos dados.".to_string()))?
        .ok_or_else(|| AppError::NotFound("Projeto não encontrado.".to_string()))?;

        AuditRepository::create_in_transaction(
            &mut transaction,
            updated_by,
            "project.updated",
            "project",
            project.id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao confirmar atualização do projeto.".to_string())
        })?;

        Ok(project)
    }

    pub async fn delete(pool: &PgPool, id: Uuid, deleted_by: Uuid) -> AppResult<()> {
        let mut transaction = pool
            .begin()
            .await
            .map_err(|_| AppError::Database("Falha ao iniciar exclusão do projeto.".to_string()))?;

        let result = sqlx::query("DELETE FROM projects WHERE id = $1")
            .bind(id)
            .execute(&mut *transaction)
            .await
            .map_err(|_| AppError::Database("Falha ao excluir projeto dos dados.".to_string()))?;

        if result.rows_affected() == 0 {
            return Err(AppError::NotFound("Projeto não encontrado.".to_string()));
        }

        AuditRepository::create_in_transaction(
            &mut transaction,
            deleted_by,
            "project.deleted",
            "project",
            id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao confirmar exclusão do projeto.".to_string())
        })?;

        Ok(())
    }
}
