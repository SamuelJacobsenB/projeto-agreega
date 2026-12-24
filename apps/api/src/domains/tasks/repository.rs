use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    domains::audit::repository::Repository as AuditRepository,
    domains::tasks::{
        dtos::{CreateTaskRequestDto, ReorderTasksRequestDto, UpdateTaskRequestDto},
        models::Task,
    },
    infrastructure::db::ordering::{self, OrderingTable},
    response::{AppError, AppResult},
};

pub struct Repository;

impl Repository {
    pub async fn find_by_stage_id(pool: &PgPool, stage_id: Uuid) -> AppResult<Vec<Task>> {
        sqlx::query_as::<_, Task>(
            r#"
                SELECT *
                FROM tasks
                WHERE stage_id = $1
            "#,
        )
        .bind(stage_id)
        .fetch_all(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar tarefas nos dados.".to_string()))
    }

    pub async fn find_by_id(pool: &PgPool, id: Uuid) -> AppResult<Option<Task>> {
        sqlx::query_as::<_, Task>(
            r#"
                SELECT *
                FROM tasks
                WHERE id = $1
            "#,
        )
        .bind(id)
        .fetch_optional(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar tarefa nos dados.".to_string()))
    }

    pub async fn create(
        pool: &PgPool,
        dto: &CreateTaskRequestDto,
        created_by: Uuid,
    ) -> AppResult<Task> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar criação de tarefa do projeto".to_string())
        })?;

        let order =
            ordering::next_order(&mut transaction, OrderingTable::Tasks, dto.stage_id).await?;

        let stage = sqlx::query_as::<_, Task>(
            r#"
            INSERT INTO tasks (
                id,
                stage_id,
                title,
                description,
                weight,
                progress,
                "order",
                status,
                assigned_to,
                due_date
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
            "#,
        )
        .bind(Uuid::new_v4())
        .bind(dto.stage_id)
        .bind(&dto.title)
        .bind(&dto.description)
        .bind(dto.weight)
        .bind(dto.progress)
        .bind(order)
        .bind(dto.status)
        .bind(dto.assigned_to)
        .bind(dto.due_date)
        .fetch_one(&mut *transaction)
        .await
        .map_err(|_| AppError::Database("Falha ao criar tarefa nos dados.".to_string()))?;

        AuditRepository::create_in_transaction(
            &mut transaction,
            created_by,
            "task.created",
            "task",
            stage.id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao concluir criação da tarefa do estágio.".to_string())
        })?;

        Ok(stage)
    }

    pub async fn reorder(
        pool: &PgPool,
        stage_id: Uuid,
        dto: &ReorderTasksRequestDto,
    ) -> AppResult<()> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar reordenação das taredas do estágio".to_string())
        })?;

        ordering::reorder(&mut transaction, OrderingTable::Tasks, stage_id, &dto.tasks).await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao concluir reordenação das tarefas".to_string())
        })
    }

    pub async fn update(
        pool: &PgPool,
        id: Uuid,
        dto: &UpdateTaskRequestDto,
        updated_by: Uuid,
    ) -> AppResult<Task> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar atualização da tarefa.".to_string())
        })?;

        let task = sqlx::query_as::<_, Task>(
            r#"
                UPDATE tasks
                SET title = COALESCE($2, title),
                    description = CASE WHEN $3 THEN $4 ELSE description END,
                    weight = COALESCE($5, weight),
                    progress = COALESCE($6, progress),
                    status = COALESCE($7, status),
                    assigned_to = CASE WHEN $8 THEN $9 ELSE assigned_to END,
                    due_date = CASE WHEN $10 THEN $11 ELSE due_date END,
                    updated_at = NOW()
                WHERE id = $1
                RETURNING *
            "#,
        )
        .bind(id)
        .bind(&dto.title)
        .bind(dto.description.is_some())
        .bind(
            dto.description
                .as_ref()
                .and_then(|value| value.as_ref().map(String::as_str)),
        )
        .bind(dto.weight)
        .bind(dto.progress)
        .bind(dto.status)
        .bind(dto.assigned_to.is_some())
        .bind(
            dto.assigned_to
                .as_ref()
                .and_then(|value| value.as_ref().copied()),
        )
        .bind(dto.due_date.is_some())
        .bind(
            dto.due_date
                .as_ref()
                .and_then(|value| value.as_ref().copied()),
        )
        .fetch_optional(&mut *transaction)
        .await
        .map_err(|_| AppError::Database("Falha ao atualizar tarefa.".to_string()))?
        .ok_or_else(|| AppError::NotFound("Tarefa não encontrada.".to_string()))?;

        AuditRepository::create_in_transaction(
            &mut transaction,
            updated_by,
            "task.updated",
            "task",
            task.id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao concluir atualização da tarefa.".to_string())
        })?;

        Ok(task)
    }

    pub async fn delete(
        pool: &PgPool,
        id: Uuid,
        stage_id: Uuid,
        order: i16,
        deleted_by: Uuid,
    ) -> AppResult<()> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar deleção de tarefas do estágio.".to_string())
        })?;

        let result = sqlx::query(
            r#"
                DELETE FROM tasks
                WHERE id = $1
                  AND stage_id = $2
            "#,
        )
        .bind(id)
        .bind(stage_id)
        .execute(&mut *transaction)
        .await
        .map_err(|_| {
            AppError::Database("Falha ao excluir tarefa do estágio dos dados.".to_string())
        })?;

        if result.rows_affected() == 0 {
            return Err(AppError::NotFound(
                "Tarefa do estágio não encontrado.".to_string(),
            ));
        }

        AuditRepository::create_in_transaction(
            &mut transaction,
            deleted_by,
            "task.deleted",
            "task",
            id,
            None,
        )
        .await?;

        ordering::shift_after_delete(&mut transaction, OrderingTable::Tasks, stage_id, order)
            .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao concluir deleção de tarefa do estágio.".to_string())
        })?;

        Ok(())
    }
}
