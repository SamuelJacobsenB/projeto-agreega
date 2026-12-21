use super::{dtos::MessageResponseDto, models::MessageWithSender};

impl From<MessageWithSender> for MessageResponseDto {
    fn from(message: MessageWithSender) -> Self {
        MessageResponseDto {
            id: message.id,
            project_id: message.project_id,
            sender_id: message.sender_id,
            sender_name: message.sender_name,
            content: message.content,
            created_at: message.created_at,
            edited_at: message.edited_at,
        }
    }
}
