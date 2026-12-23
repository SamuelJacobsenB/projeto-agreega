use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    domains::audit::repository::Repository as AuditRepository,
    domains::stages::{
        dtos::{CreateStageRequestDto, ReorderStagesRequestDto, UpdateStageRequestDto},
        models::Stage,
    },
    infrastructure::db::ordering::{self, OrderingTable},
    response::{AppError, AppResult},
};

pub struct Repository;

impl Repository {
    pub async fn find_by_project_id(pool: &PgPool, project_id: Uuid) -> AppResult<Vec<Stage>> {
        sqlx::query_as::<_, Stage>(
            r#"
                SELECT *
                FROM stages
                WHERE project_id = $1
            "#,
        )
        .bind(project_id)
        .fetch_all(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar estágios nos dados.".to_string()))
    }

    pub async fn find_by_id(pool: &PgPool, id: Uuid) -> AppResult<Option<Stage>> {
        sqlx::query_as::<_, Stage>(
            r#"
                SELECT *
                FROM stages
                WHERE id = $1
            "#,
        )
        .bind(id)
        .fetch_optional(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar estágio nos dados.".to_string()))
    }

    pub async fn create(
        pool: &PgPool,
        dto: &CreateStageRequestDto,
        created_by: Uuid,
    ) -> AppResult<Stage> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar criação de imagem do projeto".to_string())
        })?;

        let order =
            ordering::next_order(&mut transaction, OrderingTable::Stages, dto.project_id).await?;

        let stage = sqlx::query_as::<_, Stage>(
            r#"
            INSERT INTO stages (
                id,
                project_id,
                name,
                description,
                weight,
                "order",
                status,
                start_date,
                end_date
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
            "#,
        )
        .bind(Uuid::new_v4())
        .bind(dto.project_id)
        .bind(&dto.name)
        .bind(&dto.description)
        .bind(dto.weight)
        .bind(order)
        .bind(dto.status)
        .bind(dto.start_date)
        .bind(dto.end_date)
        .fetch_one(&mut *transaction)
        .await
        .map_err(|_| AppError::Database("Falha ao criar estágio nos dados.".to_string()))?;

        AuditRepository::create_in_transaction(
            &mut transaction,
            created_by,
            "stage.created",
            "stage",
            stage.id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao concluir criação do estágio do projeto.".to_string())
        })?;

        Ok(stage)
    }

    pub async fn reorder(
        pool: &PgPool,
        project_id: Uuid,
        dto: &ReorderStagesRequestDto,
    ) -> AppResult<()> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar reordenação das imagens do projeto".to_string())
        })?;

        ordering::reorder(
            &mut transaction,
            OrderingTable::Stages,
            project_id,
            &dto.stages,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao concluir reordenação das imagens".to_string())
        })
    }

    pub async fn update(
        pool: &PgPool,
        id: Uuid,
        dto: &UpdateStageRequestDto,
        updated_by: Uuid,
    ) -> AppResult<Stage> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar atualização do estágio.".to_string())
        })?;

        let stage = sqlx::query_as::<_, Stage>(
            r#"
                UPDATE stages
                SET name = COALESCE($2, name),
                    description = COALESCE($3, description),
                    weight = COALESCE($4, weight),
                    status = COALESCE($5, status),
                    start_date = COALESCE($6, start_date),
                    end_date = COALESCE($7, end_date),
                    updated_at = NOW()
                WHERE id = $1
                RETURNING *
            "#,
        )
        .bind(id)
        .bind(&dto.name)
        .bind(&dto.description)
        .bind(dto.weight)
        .bind(dto.status)
        .bind(dto.start_date)
        .bind(dto.end_date)
        .fetch_optional(&mut *transaction)
        .await
        .map_err(|_| AppError::Database("Falha ao atualizar estágio.".to_string()))?
        .ok_or_else(|| AppError::NotFound("Estágio não encontrado.".to_string()))?;

        AuditRepository::create_in_transaction(
            &mut transaction,
            updated_by,
            "stage.updated",
            "stage",
            stage.id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao concluir atualização do estágio.".to_string())
        })?;

        Ok(stage)
    }

    pub async fn delete(
        pool: &PgPool,
        id: Uuid,
        project_id: Uuid,
        order: i16,
        deleted_by: Uuid,
    ) -> AppResult<()> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar deleção de estágio do projeto.".to_string())
        })?;

        let result = sqlx::query(
            r#"
                DELETE FROM stages
                WHERE id = $1
                  AND project_id = $2
            "#,
        )
        .bind(id)
        .bind(project_id)
        .execute(&mut *transaction)
        .await
        .map_err(|_| {
            AppError::Database("Falha ao excluir estágio do projeto dos dados.".to_string())
        })?;

        if result.rows_affected() == 0 {
            return Err(AppError::NotFound(
                "Estágio do projeto não encontrado.".to_string(),
            ));
        }

        AuditRepository::create_in_transaction(
            &mut transaction,
            deleted_by,
            "stage.deleted",
            "stage",
            id,
            None,
        )
        .await?;

        ordering::shift_after_delete(&mut transaction, OrderingTable::Stages, project_id, order)
            .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao concluir deleção de estágio do projeto.".to_string())
        })?;

        Ok(())
    }
}
