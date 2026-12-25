use std::io::{self, Write};

use sqlx::PgPool;
use uuid::Uuid;
use validator::Validate;

use crate::{domains::users::models::UserRole, security::password::PasswordService};

#[derive(Validate)]
struct AdminInput {
    #[validate(custom(function = "crate::validation::validate_not_blank"))]
    #[validate(length(
        min = 2,
        max = 100,
        message = "Nome deve ter entre 2 e 100 caracteres."
    ))]
    name: String,

    #[validate(email(message = "E-mail inválido."))]
    #[validate(length(max = 255, message = "E-mail deve ter no máximo 255 caracteres."))]
    email: String,

    #[validate(custom(function = "crate::validation::validate_brazilian_phone"))]
    phone: Option<String>,

    #[validate(custom(function = "crate::validation::validate_cpf"))]
    cpf: Option<String>,

    #[validate(custom(function = "crate::validation::validate_password"))]
    password: String,
}

fn prompt_input(message: &str) -> Result<String, io::Error> {
    print!("{message}");
    io::stdout().flush()?;

    let mut input = String::new();
    io::stdin().read_line(&mut input)?;

    Ok(input.trim().to_string())
}

fn validate_admin_input(
    name: String,
    email: String,
    phone: Option<String>,
    cpf: Option<String>,
    password: String,
) -> Result<(), io::Error> {
    let input = AdminInput {
        name,
        email,
        phone,
        cpf,
        password,
    };

    input
        .validate()
        .map_err(|error| io::Error::other(error.to_string()))?;

    Ok(())
}

pub async fn create_admin_user_interactive(
    pool: &PgPool,
) -> Result<(), Box<dyn std::error::Error>> {
    let mut transaction = pool.begin().await?;

    sqlx::query("SELECT pg_advisory_xact_lock(741852963)")
        .execute(&mut *transaction)
        .await?;

    let admin_exists: bool =
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM users WHERE role = $1)")
            .bind(UserRole::Admin)
            .fetch_one(&mut *transaction)
            .await?;

    if admin_exists {
        transaction.commit().await?;
        return Ok(());
    }

    println!("\n=== Criação do administrador Agreega ===\n");

    let name = prompt_input("Nome: ")?;
    let email = prompt_input("E-mail: ")?.to_lowercase();
    let phone = prompt_input("Telefone (apenas números): ")?;
    let cpf = prompt_input("CPF (apenas números): ")?;

    let password = rpassword::prompt_password("Senha: ")?;
    let password_confirmation = rpassword::prompt_password("Confirme a senha: ")?;

    if password != password_confirmation {
        return Err(io::Error::other("As senhas não coincidem.").into());
    }

    let phone = if phone.trim().is_empty() {
        None
    } else {
        Some(phone)
    };

    let cpf = if cpf.trim().is_empty() {
        None
    } else {
        Some(cpf)
    };

    validate_admin_input(
        name.clone(),
        email.clone(),
        phone.clone(),
        cpf.clone(),
        password.clone(),
    )?;

    let email_exists: bool =
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM users WHERE email = $1)")
            .bind(&email)
            .fetch_one(&mut *transaction)
            .await?;

    if email_exists {
        return Err(io::Error::other("Já existe um usuário cadastrado com esse e-mail.").into());
    }

    let password_hash = PasswordService::hash_password(&password)
        .map_err(|_| io::Error::other("Falha ao gerar o hash da senha."))?;

    sqlx::query(
        r#"
        INSERT INTO users (
            id,
            name,
            email,
            phone,
            cpf,
            password_hash,
            role
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        "#,
    )
    .bind(Uuid::new_v4())
    .bind(name)
    .bind(email)
    .bind(phone)
    .bind(cpf)
    .bind(password_hash)
    .bind(UserRole::Admin)
    .execute(&mut *transaction)
    .await?;

    transaction.commit().await?;

    println!("\nAdministrador criado com sucesso!");

    Ok(())
}
