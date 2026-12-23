use axum::{
    extract::{Path, State},
    http::StatusCode,
};
use uuid::Uuid;

use crate::{
    app::AppState,
    domains::tasks::{
        dtos::{
            CreateTaskRequestDto, ReorderTasksRequestDto, TaskResponseDto, UpdateTaskRequestDto,
        },
        service::Service,
    },
    response::{ApiResponse, ApiResult, ValidatedJson},
    security::auth_user::AuthUser,
};

pub struct Handler;

impl Handler {
    pub async fn list_stage_tasks(
        State(state): State<AppState>,
        AuthUser { id: user_id, role }: AuthUser,
        Path(stage_id): Path<Uuid>,
    ) -> ApiResult<Vec<TaskResponseDto>> {
        let tasks = Service::list_stage_tasks(&state.pool, stage_id, user_id, role).await?;

        let task_dtos = tasks.into_iter().map(TaskResponseDto::from).collect();

        Ok((
            StatusCode::OK,
            ApiResponse::success("Tarefas do estágio encontradas.", Some(task_dtos)),
        ))
    }

    pub async fn get_task_by_id(
        State(state): State<AppState>,
        AuthUser { id: user_id, role }: AuthUser,
        Path(id): Path<Uuid>,
    ) -> ApiResult<TaskResponseDto> {
        let task = Service::get_task_by_id(&state.pool, id, user_id, role).await?;

        Ok((
            StatusCode::OK,
            ApiResponse::success(
                "Tarefa encontrada com sucesso.",
                Some(TaskResponseDto::from(task)),
            ),
        ))
    }

    pub async fn create_task(
        State(state): State<AppState>,
        AuthUser { id: user_id, role }: AuthUser,
        ValidatedJson(dto): ValidatedJson<CreateTaskRequestDto>,
    ) -> ApiResult<TaskResponseDto> {
        let task = Service::create_task(&state.pool, &dto, user_id, role).await?;

        Ok((
            StatusCode::CREATED,
            ApiResponse::success(
                "Tarefa do estágio criada com sucesso.",
                Some(TaskResponseDto::from(task)),
            ),
        ))
    }

    pub async fn reorder_tasks(
        State(state): State<AppState>,
        AuthUser { id: user_id, role }: AuthUser,
        Path(stage_id): Path<Uuid>,
        ValidatedJson(dto): ValidatedJson<ReorderTasksRequestDto>,
    ) -> ApiResult<()> {
        Service::reorder_tasks(&state.pool, stage_id, &dto, user_id, role).await?;

        Ok((
            StatusCode::OK,
            ApiResponse::success("Ordem das tarefas alterada com sucesso.", None),
        ))
    }

    pub async fn update_task(
        State(state): State<AppState>,
        AuthUser { id: updated_by, .. }: AuthUser,
        Path(id): Path<Uuid>,
        ValidatedJson(dto): ValidatedJson<UpdateTaskRequestDto>,
    ) -> ApiResult<TaskResponseDto> {
        let task = Service::update_task(&state.pool, id, &dto, updated_by).await?;

        Ok((
            StatusCode::OK,
            ApiResponse::success(
                "Tarefa atualizada com sucesso.",
                Some(TaskResponseDto::from(task)),
            ),
        ))
    }

    pub async fn delete_task(
        State(state): State<AppState>,
        AuthUser { id: deleted_by, .. }: AuthUser,
        Path(id): Path<Uuid>,
    ) -> ApiResult<()> {
        Service::delete_task(&state.pool, id, deleted_by).await?;

        Ok((
            StatusCode::OK,
            ApiResponse::success("Tarefa do projeto excluída com sucesso.", None),
        ))
    }
}
