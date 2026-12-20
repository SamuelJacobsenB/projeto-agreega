use super::{dtos::ClientResponseDto, models::Client};
use crate::domains::users::dtos::UserResponseDto;

impl From<Client> for ClientResponseDto {
    fn from(client: Client) -> Self {
        ClientResponseDto {
            id: client.id,
            client_type: client.client_type,
            company_name: client.company_name,
            cnpj: client.cnpj,
            phone: client.phone,
            email: client.email,
            address: client.address,
            city: client.city,
            state: client.state,
            created_at: client.created_at,
            updated_at: client.updated_at,
            user: None,
        }
    }
}

impl From<(Client, Option<UserResponseDto>)> for ClientResponseDto {
    fn from((client, user): (Client, Option<UserResponseDto>)) -> Self {
        let mut response = Self::from(client);
        response.user = user;
        response
    }
}
