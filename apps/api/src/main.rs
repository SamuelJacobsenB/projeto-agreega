use std::env;
use std::net::SocketAddr;

use agreega_api::{
    app::{AppState, router::create_router},
    commands::create_admin_user_interactive,
    config::Config,
    infrastructure::{db::connection::create_pool, email::EmailService},
    middlewares::no_index::prevent_indexing,
};
use axum::middleware;
use tracing::Level;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();

    if env::var("APP_ENV").as_deref() == Ok("dev") {
        dotenvy::from_filename_override(".env.dev").ok();
    }

    let (log_writer, _log_guard) = tracing_appender::non_blocking(std::io::stderr());

    tracing_subscriber::fmt()
        .with_writer(log_writer)
        .with_ansi(false)
        .with_max_level(Level::INFO)
        .try_init()
        .map_err(|error| std::io::Error::other(error.to_string()))?;

    let config = Config::from_env()?;
    let port = config.port;

    let pool = create_pool(&config.database_url).await?;

    create_admin_user_interactive(&pool).await?;

    let email_service = EmailService::new(config.email_api_key.clone(), config.email_from.clone());

    let state = AppState {
        pool,
        config,
        email_service,
    };

    let app = create_router(state).layer(middleware::from_fn(prevent_indexing));

    let address = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = tokio::net::TcpListener::bind(address).await?;

    tracing::info!(port, "Agreega API initialized");

    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .await?;

    Ok(())
}
