use std::{io, io::Write};

use sqlx::{PgPool, Postgres, Transaction, raw_sql};
use uuid::Uuid;

use crate::{domains::users::models::UserRole, security::password::PasswordService};

const CLIENT_ARCHITECTURE: Uuid = Uuid::from_u128(0xa6600000000000000000000000000101);
const CLIENT_ENGINEERING: Uuid = Uuid::from_u128(0xa6600000000000000000000000000102);
const CLIENT_RESIDENTIAL: Uuid = Uuid::from_u128(0xa6600000000000000000000000000103);

const USER_ENGINEER: Uuid = Uuid::from_u128(0xa6600000000000000000000000000201);
const USER_ARCHITECT: Uuid = Uuid::from_u128(0xa6600000000000000000000000000202);
const USER_TECHNICAL: Uuid = Uuid::from_u128(0xa6600000000000000000000000000203);
const USER_CLIENT_ARCHITECTURE: Uuid = Uuid::from_u128(0xa6600000000000000000000000000204);
const USER_CLIENT_ENGINEERING: Uuid = Uuid::from_u128(0xa6600000000000000000000000000205);
const USER_CLIENT_RESIDENTIAL: Uuid = Uuid::from_u128(0xa6600000000000000000000000000206);

pub async fn seed_demo_data(pool: &PgPool) -> Result<(), Box<dyn std::error::Error>> {
    prepare_storage_fixtures().await?;

    let password_hash = PasswordService::hash_password("Password#123")
        .map_err(|_| io::Error::other("Falha ao proteger a senha das contas de demonstração"))?;

    let mut transaction = pool.begin().await?;

    seed_clients(&mut transaction).await?;
    seed_user(
        &mut transaction,
        USER_ENGINEER,
        "Marina Oliveira",
        "marina.engenharia@agreega.test",
        "27999999001",
        UserRole::Engineer,
        None,
        &password_hash,
    )
    .await?;
    seed_user(
        &mut transaction,
        USER_ARCHITECT,
        "Rafael Costa",
        "rafael.arquitetura@agreega.test",
        "27999999002",
        UserRole::Architect,
        None,
        &password_hash,
    )
    .await?;
    seed_user(
        &mut transaction,
        USER_TECHNICAL,
        "Beatriz Lima",
        "beatriz.tecnica@agreega.test",
        "27999999003",
        UserRole::Technical,
        None,
        &password_hash,
    )
    .await?;
    seed_user(
        &mut transaction,
        USER_CLIENT_ARCHITECTURE,
        "Camila Mendes",
        "camila@atelierhorizonte.test",
        "27999999004",
        UserRole::Client,
        Some(CLIENT_ARCHITECTURE),
        &password_hash,
    )
    .await?;
    seed_user(
        &mut transaction,
        USER_CLIENT_ENGINEERING,
        "Eduardo Ribeiro",
        "eduardo@construtoravale.test",
        "27999999005",
        UserRole::Client,
        Some(CLIENT_ENGINEERING),
        &password_hash,
    )
    .await?;
    seed_user(
        &mut transaction,
        USER_CLIENT_RESIDENTIAL,
        "Fernanda Alves",
        "fernanda@exemplo.test",
        "27999999006",
        UserRole::Client,
        Some(CLIENT_RESIDENTIAL),
        &password_hash,
    )
    .await?;

    raw_sql(include_str!("seed.sql"))
        .execute(&mut *transaction)
        .await?;
    update_storage_fixture_sizes(&mut transaction).await?;

    transaction.commit().await?;
    Ok(())
}

async fn seed_clients(transaction: &mut Transaction<'_, Postgres>) -> Result<(), sqlx::Error> {
    raw_sql(
        r#"
        INSERT INTO clients (id, client_type, company_name, cnpj, phone, email, address, city, state)
        VALUES
            ('a6600000000000000000000000000101', 'company', 'Ateliê Horizonte Arquitetura', '12345678000190', '2733334400', 'contato@atelierhorizonte.test', 'Rua das Palmeiras, 120', 'Vitória', 'ES'),
            ('a6600000000000000000000000000102', 'company', 'Construtora Vale Verde', '98765432000110', '2733335500', 'obras@construtoravale.test', 'Avenida Central, 850', 'Vila Velha', 'ES'),
            ('a6600000000000000000000000000103', 'individual', NULL, NULL, '27988887777', 'fernanda@exemplo.test', 'Rua do Ipê, 45', 'Serra', 'ES')
        ON CONFLICT DO NOTHING
        "#,
    )
    .execute(&mut **transaction)
    .await?;
    Ok(())
}

#[allow(clippy::too_many_arguments)]
async fn seed_user(
    transaction: &mut Transaction<'_, Postgres>,
    id: Uuid,
    name: &str,
    email: &str,
    phone: &str,
    role: UserRole,
    client_id: Option<Uuid>,
    password_hash: &str,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        r#"
        INSERT INTO users (id, name, email, phone, password_hash, role, client_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT DO NOTHING
        "#,
    )
    .bind(id)
    .bind(name)
    .bind(email)
    .bind(phone)
    .bind(password_hash)
    .bind(role)
    .bind(client_id)
    .execute(&mut **transaction)
    .await?;
    Ok(())
}

async fn update_storage_fixture_sizes(
    transaction: &mut Transaction<'_, Postgres>,
) -> Result<(), Box<dyn std::error::Error>> {
    for storage_key in [
        "dev/fixtures/atelier-horizonte.svg",
        "dev/fixtures/vale-verde.svg",
        "dev/fixtures/residencia-ipê.svg",
        "dev/fixtures/levantamento-obra.svg",
        "dev/fixtures/fachada-concluida.svg",
        "dev/fixtures/contrato-atelier.pdf",
        "dev/fixtures/projeto-executivo.pdf",
        "dev/fixtures/projeto-executivo-anterior.pdf",
        "dev/fixtures/relatorio-tecnico.pdf",
        "dev/fixtures/medicao-obra.pdf",
    ] {
        let path = std::path::Path::new("storage").join(storage_key);
        let size_bytes = tokio::fs::metadata(path).await?.len() as i64;
        sqlx::query("UPDATE files SET size_bytes = $1 WHERE storage_key = $2")
            .bind(size_bytes)
            .bind(storage_key)
            .execute(&mut **transaction)
            .await?;
    }

    Ok(())
}

async fn prepare_storage_fixtures() -> io::Result<()> {
    const SVG: &str = r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
<rect width="960" height="540" fill="#e8eef0"/><path d="M0 400 320 180l220 150 180-210 240 180v240H0z" fill="#b9c9c4"/>
<path d="M180 420V270l170-125 170 125v150M550 420V220l140-95 140 95v200" fill="#526f68" stroke="#fff" stroke-width="12"/>
<path d="M0 430h960" stroke="#fff" stroke-width="8"/></svg>"##;

    let fixtures = [
        ("dev/fixtures/atelier-horizonte.svg", SVG),
        ("dev/fixtures/vale-verde.svg", SVG),
        ("dev/fixtures/residencia-ipê.svg", SVG),
        ("dev/fixtures/levantamento-obra.svg", SVG),
        ("dev/fixtures/fachada-concluida.svg", SVG),
    ];

    for (storage_key, content) in fixtures {
        let path = std::path::Path::new("storage").join(storage_key);
        if let Some(parent) = path.parent() {
            tokio::fs::create_dir_all(parent).await?;
        }
        tokio::fs::write(path, content).await?;
    }

    for (storage_key, title) in [
        (
            "dev/fixtures/contrato-atelier.pdf",
            "Contrato de prestacao de servicos",
        ),
        (
            "dev/fixtures/projeto-executivo.pdf",
            "Projeto executivo - Residencia Ipe",
        ),
        (
            "dev/fixtures/projeto-executivo-anterior.pdf",
            "Projeto executivo - Residencia Ipe - revisao anterior",
        ),
        (
            "dev/fixtures/relatorio-tecnico.pdf",
            "Relatorio tecnico de acompanhamento",
        ),
        ("dev/fixtures/medicao-obra.pdf", "Medicao mensal da obra"),
    ] {
        let path = std::path::Path::new("storage").join(storage_key);
        if let Some(parent) = path.parent() {
            tokio::fs::create_dir_all(parent).await?;
        }
        tokio::fs::write(path, placeholder_pdf(title)?).await?;
    }

    Ok(())
}

fn placeholder_pdf(title: &str) -> io::Result<Vec<u8>> {
    let content = format!("BT /F1 18 Tf 50 740 Td ({title}) Tj ET");
    let objects = [
        "<< /Type /Catalog /Pages 2 0 R >>".to_owned(),
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>".to_owned(),
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>".to_owned(),
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>".to_owned(),
        format!("<< /Length {} >>\nstream\n{content}\nendstream", content.len()),
    ];
    let mut pdf = b"%PDF-1.4\n".to_vec();
    let mut offsets = vec![0_usize];

    for (index, object) in objects.iter().enumerate() {
        offsets.push(pdf.len());
        write!(pdf, "{} 0 obj\n{}\nendobj\n", index + 1, object)?;
    }

    let xref_offset = pdf.len();
    write!(pdf, "xref\n0 {}\n0000000000 65535 f \n", offsets.len())?;
    for offset in offsets.iter().skip(1) {
        writeln!(pdf, "{offset:010} 00000 n ")?;
    }
    write!(
        pdf,
        "trailer\n<< /Size {} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n",
        offsets.len()
    )?;
    Ok(pdf)
}
