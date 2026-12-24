use axum::{extract::Request, http::StatusCode, middleware::Next, response::Response};

pub async fn log_security_events(request: Request, next: Next) -> Response {
    let method = request.method().clone();
    let path = request.uri().path().to_owned();

    let response = next.run(request).await;

    if response.status() == StatusCode::UNAUTHORIZED && is_protected_route(&path) {
        tracing::warn!(
            event = "unauthorized_access",
            method = %method,
            path = %path,
            status = StatusCode::UNAUTHORIZED.as_u16(),
            "Unauthorized access attempt"
        );
    }

    response
}

fn is_protected_route(path: &str) -> bool {
    let Some(path) = path.strip_prefix("/api/v1/") else {
        return false;
    };

    let (route, _) = path.split_once('/').unwrap_or((path, ""));

    matches!(
        route,
        "clients"
            | "document-approvals"
            | "documents"
            | "document-versions"
            | "invitations"
            | "message-attachments"
            | "payments"
            | "photos"
            | "projects"
            | "users"
    )
}
