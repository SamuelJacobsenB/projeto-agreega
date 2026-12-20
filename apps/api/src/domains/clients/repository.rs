use std::collections::HashMap;

use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    domains::audit::repository::Repository as AuditRepository,
    domains::clients::{
        dtos::{CreateClientRequestDto, UpdateClientRequestDto},
        models::Client,
    },
    domains::users::dtos::UserResponseDto,
    response::{AppError, AppResult},
};

pub struct Repository;

impl Repository {
    pub async fn exists_by_cnpj(
        pool: &PgPool,
        cnpj: &str,
        except_id: Option<Uuid>,
    ) -> AppResult<bool> {
        let result = sqlx::query_scalar::<_, bool>(
            r#"
            SELECT EXISTS(
                SELECT 1
                FROM clients
                WHERE cnpj = $1
                    AND ($2::uuid IS NULL OR id <> $2)
            )
            "#,
        )
        .bind(cnpj)
        .bind(except_id)
        .fetch_one(pool)
        .await
        .map_err(|_| {
            AppError::Database("Falha ao verificar existência de cliente nos dados.".to_string())
        })?;

        Ok(result)
    }

    pub async fn exists_by_email(
        pool: &PgPool,
        email: &str,
        except_id: Option<Uuid>,
    ) -> AppResult<bool> {
        let result = sqlx::query_scalar::<_, bool>(
            r#"
            SELECT EXISTS(
                SELECT 1
                FROM clients
                WHERE email = $1
                    AND ($2::uuid IS NULL OR id <> $2)
            )
            "#,
        )
        .bind(email)
        .bind(except_id)
        .fetch_one(pool)
        .await
        .map_err(|_| {
            AppError::Database("Falha ao verificar existência de cliente nos dados.".to_string())
        })?;

        Ok(result)
    }

    pub async fn find_all(pool: &PgPool) -> AppResult<Vec<Client>> {
        sqlx::query_as::<_, Client>(
            r#"
            SELECT *
            FROM clients
            "#,
        )
        .fetch_all(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar clientes nos dados.".to_string()))
    }

    pub async fn find_oldest_users_by_client_ids(
        pool: &PgPool,
        client_ids: &[Uuid],
    ) -> AppResult<HashMap<Uuid, UserResponseDto>> {
        let users = sqlx::query_as::<_, UserResponseDto>(
            r#"
            SELECT DISTINCT ON (u.client_id)
                u.id,
                u.name,
                u.email,
                u.phone,
                u.cpf,
                u.role,
                u.client_id,
                u.avatar_file_id,
                u.created_at,
                u.updated_at
            FROM users u
            JOIN clients c ON c.id = u.client_id
            WHERE u.client_id = ANY($1)
                AND u.role = 'client'
                AND c.client_type = 'individual'
            ORDER BY u.client_id, u.created_at ASC, u.id ASC
            "#,
        )
        .bind(client_ids)
        .fetch_all(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar usuários dos clientes.".to_string()))?;

        users
            .into_iter()
            .try_fold(HashMap::new(), |mut users, user| {
                let client_id = user.client_id.ok_or_else(|| {
                    AppError::Database("Usuário encontrado sem cliente vinculado.".to_string())
                })?;
                users.insert(client_id, user);
                Ok(users)
            })
    }

    pub async fn find_by_id(pool: &PgPool, id: Uuid) -> AppResult<Option<Client>> {
        sqlx::query_as::<_, Client>(
            r#"
            SELECT *
            FROM clients
            WHERE id = $1
            "#,
        )
        .bind(id)
        .fetch_optional(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar cliente nos dados.".to_string()))
    }

    pub async fn find_client_by_user_id(pool: &PgPool, user_id: Uuid) -> AppResult<Option<Client>> {
        sqlx::query_as::<_, Client>(
            r#"
            SELECT c.*
            FROM users u
            JOIN clients c ON c.id = u.client_id
            WHERE u.id = $1
            "#,
        )
        .bind(user_id)
        .fetch_optional(pool)
        .await
        .map_err(|_| AppError::Database("Falha ao buscar cliente do usuário.".to_string()))
    }

    pub async fn create(
        pool: &PgPool,
        dto: &CreateClientRequestDto,
        created_by: Uuid,
    ) -> AppResult<Client> {
        let mut transaction = pool
            .begin()
            .await
            .map_err(|_| AppError::Database("Falha ao iniciar criação do cliente.".to_string()))?;

        let client = sqlx::query_as::<_, Client>(
            r#"
            INSERT INTO clients (
                id,
                client_type,
                company_name,
                cnpj,
                phone,
                email,
                address,
                city,
                state
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
            "#,
        )
        .bind(Uuid::new_v4())
        .bind(dto.client_type)
        .bind(&dto.company_name)
        .bind(&dto.cnpj)
        .bind(&dto.phone)
        .bind(&dto.email)
        .bind(&dto.address)
        .bind(&dto.city)
        .bind(&dto.state)
        .fetch_one(&mut *transaction)
        .await
        .map_err(|_| AppError::Database("Falha ao criar cliente nos dados.".to_string()))?;

        AuditRepository::create_in_transaction(
            &mut transaction,
            created_by,
            "client.created",
            "client",
            client.id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao confirmar criação do cliente.".to_string())
        })?;

        Ok(client)
    }

    pub async fn update(
        pool: &PgPool,
        id: Uuid,
        dto: &UpdateClientRequestDto,
        updated_by: Uuid,
    ) -> AppResult<Client> {
        let mut transaction = pool.begin().await.map_err(|_| {
            AppError::Database("Falha ao iniciar atualização do cliente.".to_string())
        })?;

        let client = sqlx::query_as::<_, Client>(
            r#"
            UPDATE clients
            SET company_name = COALESCE($1, company_name),
                cnpj = COALESCE($2, cnpj),
                phone = COALESCE($3, phone),
                email = COALESCE($4, email),
                address = COALESCE($5, address),
                city = COALESCE($6, city),
                state = COALESCE($7, state),
                updated_at = NOW()
            WHERE id = $8
            RETURNING *
            "#,
        )
        .bind(&dto.company_name)
        .bind(&dto.cnpj)
        .bind(&dto.phone)
        .bind(&dto.email)
        .bind(&dto.address)
        .bind(&dto.city)
        .bind(&dto.state)
        .bind(id)
        .fetch_optional(&mut *transaction)
        .await
        .map_err(|_| AppError::Database("Falha ao atualizar cliente nos dados.".to_string()))?
        .ok_or_else(|| AppError::NotFound("Cliente não encontrado.".to_string()))?;

        AuditRepository::create_in_transaction(
            &mut transaction,
            updated_by,
            "client.updated",
            "client",
            client.id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao confirmar atualização do cliente.".to_string())
        })?;

        Ok(client)
    }

    pub async fn delete(pool: &PgPool, id: Uuid, deleted_by: Uuid) -> AppResult<()> {
        let mut transaction = pool
            .begin()
            .await
            .map_err(|_| AppError::Database("Falha ao iniciar exclusão do cliente.".to_string()))?;

        let result = sqlx::query(
            r#"
            DELETE FROM clients
            WHERE id = $1
            "#,
        )
        .bind(id)
        .execute(&mut *transaction)
        .await
        .map_err(|_| AppError::Database("Falha ao deletar cliente dos dados.".to_string()))?;

        if result.rows_affected() == 0 {
            return Err(AppError::NotFound("Cliente não encontrado.".to_string()));
        }

        AuditRepository::create_in_transaction(
            &mut transaction,
            deleted_by,
            "client.deleted",
            "client",
            id,
            None,
        )
        .await?;

        transaction.commit().await.map_err(|_| {
            AppError::Database("Falha ao confirmar exclusão do cliente.".to_string())
        })?;

        Ok(())
    }
}
