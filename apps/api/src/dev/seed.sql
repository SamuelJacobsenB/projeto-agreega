INSERT INTO invitations (id, email, invited_by, client_id, role, token_hash, expires_at, accepted_at, created_at)
VALUES
    ('a6600000000000000000000000000301', 'novo.contato@atelierhorizonte.test', (SELECT id FROM users WHERE email = 'admin@gmail.com'), 'a6600000000000000000000000000101', 'client', repeat('a', 64), NOW() + INTERVAL '7 days', NULL, NOW()),
    ('a6600000000000000000000000000302', 'beatriz.tecnica@agreega.test', (SELECT id FROM users WHERE email = 'admin@gmail.com'), NULL, 'technical', repeat('b', 64), NOW() + INTERVAL '7 days', NOW() - INTERVAL '1 day', NOW() - INTERVAL '2 days')
ON CONFLICT DO NOTHING;

INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at, revoked_at, user_agent, ip_address, created_at)
VALUES
    ('a6600000000000000000000000000401', 'a6600000000000000000000000000201', repeat('c', 64), NOW() - INTERVAL '1 day', NOW() - INTERVAL '3 days', 'Agreega Dev Fixture', '192.0.2.10', NOW() - INTERVAL '4 days'),
    ('a6600000000000000000000000000402', 'a6600000000000000000000000000204', repeat('d', 64), NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', 'Agreega Dev Fixture', '192.0.2.11', NOW() - INTERVAL '2 days')
ON CONFLICT DO NOTHING;

INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, used_at, created_at)
VALUES ('a6600000000000000000000000000403', 'a6600000000000000000000000000205', repeat('e', 64), NOW() - INTERVAL '1 day', NOW() - INTERVAL '2 days', NOW() - INTERVAL '3 days')
ON CONFLICT DO NOTHING;

INSERT INTO files (id, storage_key, original_name, mime_type, size_bytes, checksum, uploaded_by)
VALUES
    ('a6600000000000000000000000000501', 'dev/fixtures/atelier-horizonte.svg', 'fachada-atelier.svg', 'image/svg+xml', 0, NULL, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000000502', 'dev/fixtures/vale-verde.svg', 'obra-vale-verde.svg', 'image/svg+xml', 0, NULL, 'a6600000000000000000000000000201'),
    ('a6600000000000000000000000000503', 'dev/fixtures/residencia-ipê.svg', 'residencia-ipe.svg', 'image/svg+xml', 0, NULL, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000000504', 'dev/fixtures/levantamento-obra.svg', 'levantamento-obra.svg', 'image/svg+xml', 0, NULL, 'a6600000000000000000000000000203'),
    ('a6600000000000000000000000000505', 'dev/fixtures/fachada-concluida.svg', 'fachada-concluida.svg', 'image/svg+xml', 0, NULL, 'a6600000000000000000000000000201'),
    ('a6600000000000000000000000000506', 'dev/fixtures/contrato-atelier.pdf', 'contrato-atelier.pdf', 'application/pdf', 0, NULL, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000000507', 'dev/fixtures/projeto-executivo.pdf', 'projeto-executivo.pdf', 'application/pdf', 0, NULL, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000000508', 'dev/fixtures/relatorio-tecnico.pdf', 'relatorio-tecnico.pdf', 'application/pdf', 0, NULL, 'a6600000000000000000000000000201'),
    ('a6600000000000000000000000000509', 'dev/fixtures/medicao-obra.pdf', 'medicao-obra.pdf', 'application/pdf', 0, NULL, 'a6600000000000000000000000000203'),
    ('a6600000000000000000000000000510', 'dev/fixtures/projeto-executivo-anterior.pdf', 'projeto-executivo-anterior.pdf', 'application/pdf', 0, NULL, 'a6600000000000000000000000000202')
ON CONFLICT DO NOTHING;

UPDATE users
SET avatar_file_id = 'a6600000000000000000000000000504'
WHERE id = 'a6600000000000000000000000000203' AND avatar_file_id IS NULL;

INSERT INTO projects (
    id, client_id, name, description, project_type, status, address, city, state,
    start_date, estimated_end_date, completed_at, cover_file_id
)
VALUES
    ('a6600000000000000000000000000601', 'a6600000000000000000000000000101', 'Reforma do Ateliê Horizonte', 'Readequação dos ambientes de atendimento e criação, com atualização de fachada e instalações.', 'architecture_and_engineering', 'in_progress', 'Rua das Palmeiras, 120', 'Vitória', 'ES', CURRENT_DATE - 70, CURRENT_DATE + 45, NULL, 'a6600000000000000000000000000501'),
    ('a6600000000000000000000000000602', 'a6600000000000000000000000000102', 'Centro Logístico Vale Verde', 'Projeto e acompanhamento de um galpão logístico com área administrativa e pátio de manobras.', 'engineering', 'in_progress', 'Avenida Central, 850', 'Vila Velha', 'ES', CURRENT_DATE - 110, CURRENT_DATE + 120, NULL, 'a6600000000000000000000000000502'),
    ('a6600000000000000000000000000603', 'a6600000000000000000000000000103', 'Residência Ipê', 'Projeto arquitetônico residencial com acompanhamento da execução e registro fotográfico.', 'architecture', 'completed', 'Rua do Ipê, 45', 'Serra', 'ES', CURRENT_DATE - 240, CURRENT_DATE - 30, NOW() - INTERVAL '30 days', 'a6600000000000000000000000000503')
ON CONFLICT DO NOTHING;

INSERT INTO stages (id, project_id, name, description, weight, "order", status, start_date, end_date)
VALUES
    ('a6600000000000000000000000000701', 'a6600000000000000000000000000601', 'Levantamento e briefing', 'Visita técnica, medições e definição das necessidades do cliente.', 1, 0, 'completed', CURRENT_DATE - 70, CURRENT_DATE - 55),
    ('a6600000000000000000000000000702', 'a6600000000000000000000000000601', 'Estudo preliminar', 'Desenvolvimento e validação das alternativas de layout.', 2, 1, 'in_progress', CURRENT_DATE - 54, CURRENT_DATE + 5),
    ('a6600000000000000000000000000703', 'a6600000000000000000000000000601', 'Projeto executivo', 'Detalhamento de arquitetura e compatibilização de instalações.', 3, 2, 'pending', CURRENT_DATE + 6, CURRENT_DATE + 45),
    ('a6600000000000000000000000000704', 'a6600000000000000000000000000602', 'Projeto estrutural', 'Dimensionamento e emissão das pranchas estruturais.', 2, 0, 'in_progress', CURRENT_DATE - 70, CURRENT_DATE + 20),
    ('a6600000000000000000000000000705', 'a6600000000000000000000000000602', 'Execução e fiscalização', 'Acompanhamento de obra e registro de conformidade.', 3, 1, 'pending', CURRENT_DATE + 21, CURRENT_DATE + 120),
    ('a6600000000000000000000000000706', 'a6600000000000000000000000000603', 'Projeto e entrega', 'Desenvolvimento, aprovação e entrega do projeto residencial.', 1, 0, 'completed', CURRENT_DATE - 240, CURRENT_DATE - 30)
ON CONFLICT DO NOTHING;

INSERT INTO tasks (id, stage_id, title, description, weight, progress, "order", status, assigned_to, due_date, completed_at)
VALUES
    ('a6600000000000000000000000000801', 'a6600000000000000000000000000701', 'Realizar visita técnica', 'Registrar condições existentes e necessidades do cliente.', 1, 1, 0, 'completed', 'a6600000000000000000000000000201', CURRENT_DATE + 1, NOW() - INTERVAL '60 days'),
    ('a6600000000000000000000000000802', 'a6600000000000000000000000000701', 'Consolidar levantamento', 'Organizar medidas, fotos e informações recebidas.', 1, 1, 1, 'completed', 'a6600000000000000000000000000203', CURRENT_DATE + 1, NOW() - INTERVAL '55 days'),
    ('a6600000000000000000000000000803', 'a6600000000000000000000000000702', 'Apresentar opções de layout', 'Preparar duas alternativas para validação do cliente.', 1, 0.6, 0, 'in_progress', 'a6600000000000000000000000000202', CURRENT_DATE + 5, NULL),
    ('a6600000000000000000000000000804', 'a6600000000000000000000000000702', 'Validar materiais', 'Confirmar paleta de acabamentos com o cliente.', 1, 0, 1, 'pending', 'a6600000000000000000000000000202', CURRENT_DATE + 8, NULL),
    ('a6600000000000000000000000000805', 'a6600000000000000000000000000703', 'Compatibilizar instalações', 'Revisar interferências entre disciplinas.', 1, 0, 0, 'pending', 'a6600000000000000000000000000201', CURRENT_DATE + 25, NULL),
    ('a6600000000000000000000000000806', 'a6600000000000000000000000000704', 'Emitir memória de cálculo', 'Concluir memória de cálculo estrutural.', 1, 0.8, 0, 'in_progress', 'a6600000000000000000000000000201', CURRENT_DATE + 10, NULL),
    ('a6600000000000000000000000000807', 'a6600000000000000000000000000704', 'Revisar pranchas', 'Executar revisão técnica antes da emissão.', 1, 0, 1, 'blocked', 'a6600000000000000000000000000203', CURRENT_DATE + 12, NULL),
    ('a6600000000000000000000000000808', 'a6600000000000000000000000000705', 'Agendar primeira vistoria', 'Alinhar agenda de vistoria com a equipe de obra.', 1, 0, 0, 'pending', 'a6600000000000000000000000000201', CURRENT_DATE + 30, NULL),
    ('a6600000000000000000000000000809', 'a6600000000000000000000000000706', 'Aprovar estudo preliminar', 'Estudo aprovado pela cliente.', 1, 1, 0, 'completed', 'a6600000000000000000000000000202', CURRENT_DATE + 1, NOW() - INTERVAL '180 days'),
    ('a6600000000000000000000000000810', 'a6600000000000000000000000000706', 'Entregar projeto executivo', 'Pranchas e memorial entregues à cliente.', 1, 1, 1, 'completed', 'a6600000000000000000000000000202', CURRENT_DATE + 1, NOW() - INTERVAL '30 days')
ON CONFLICT DO NOTHING;

INSERT INTO project_images (id, project_id, file_id, "order")
VALUES
    ('a6600000000000000000000000000901', 'a6600000000000000000000000000601', 'a6600000000000000000000000000501', 0),
    ('a6600000000000000000000000000902', 'a6600000000000000000000000000601', 'a6600000000000000000000000000504', 1),
    ('a6600000000000000000000000000903', 'a6600000000000000000000000000602', 'a6600000000000000000000000000502', 0),
    ('a6600000000000000000000000000904', 'a6600000000000000000000000000603', 'a6600000000000000000000000000505', 0)
ON CONFLICT DO NOTHING;

INSERT INTO photos (id, project_id, stage_id, task_id, file_id, description, uploaded_by)
VALUES
    ('a6600000000000000000000000001001', 'a6600000000000000000000000000601', 'a6600000000000000000000000000701', 'a6600000000000000000000000000801', 'a6600000000000000000000000000504', 'Levantamento inicial dos ambientes.', 'a6600000000000000000000000000203'),
    ('a6600000000000000000000000001002', 'a6600000000000000000000000000602', 'a6600000000000000000000000000704', 'a6600000000000000000000000000806', 'a6600000000000000000000000000502', 'Registro da área prevista para o galpão.', 'a6600000000000000000000000000201'),
    ('a6600000000000000000000000001003', 'a6600000000000000000000000000603', 'a6600000000000000000000000000706', 'a6600000000000000000000000000810', 'a6600000000000000000000000000505', 'Fachada após a conclusão do projeto.', 'a6600000000000000000000000000202')
ON CONFLICT DO NOTHING;

INSERT INTO documents (id, project_id, stage_id, task_id, name, document_type, status, current_version, created_by)
VALUES
    ('a6600000000000000000000000001101', 'a6600000000000000000000000000601', 'a6600000000000000000000000000701', 'a6600000000000000000000000000801', 'Contrato de prestação de serviços', 'contract', 'approved', 1, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000001102', 'a6600000000000000000000000000601', 'a6600000000000000000000000000702', 'a6600000000000000000000000000803', 'Estudo preliminar - layout', 'project', 'under_review', 2, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000001103', 'a6600000000000000000000000000602', 'a6600000000000000000000000000704', 'a6600000000000000000000000000806', 'Relatório de acompanhamento técnico', 'report', 'draft', 1, 'a6600000000000000000000000000201'),
    ('a6600000000000000000000000001104', 'a6600000000000000000000000000603', 'a6600000000000000000000000000706', 'a6600000000000000000000000000810', 'Projeto executivo residencial', 'technical_drawing', 'approved', 1, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000001105', 'a6600000000000000000000000000602', 'a6600000000000000000000000000704', 'a6600000000000000000000000000806', 'Medição mensal da obra', 'report', 'draft', 1, 'a6600000000000000000000000000203')
ON CONFLICT DO NOTHING;

INSERT INTO document_versions (id, document_id, file_id, version, uploaded_by)
VALUES
    ('a6600000000000000000000000001201', 'a6600000000000000000000000001101', 'a6600000000000000000000000000506', 1, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000001202', 'a6600000000000000000000000001102', 'a6600000000000000000000000000510', 1, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000001203', 'a6600000000000000000000000001102', 'a6600000000000000000000000000507', 2, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000001204', 'a6600000000000000000000000001103', 'a6600000000000000000000000000508', 1, 'a6600000000000000000000000000201'),
    ('a6600000000000000000000000001205', 'a6600000000000000000000000001104', 'a6600000000000000000000000000507', 1, 'a6600000000000000000000000000202'),
    ('a6600000000000000000000000001206', 'a6600000000000000000000000001105', 'a6600000000000000000000000000509', 1, 'a6600000000000000000000000000203')
ON CONFLICT DO NOTHING;

INSERT INTO document_comments (id, document_version_id, user_id, content, page, position_x, position_y)
VALUES
    ('a6600000000000000000000000001301', 'a6600000000000000000000000001202', 'a6600000000000000000000000000204', 'Podemos ampliar a área de espera neste ambiente?', 1, 0.42, 0.38),
    ('a6600000000000000000000000001302', 'a6600000000000000000000000001203', 'a6600000000000000000000000000202', 'Ajuste aplicado na versão atualizada.', 1, 0.42, 0.38),
    ('a6600000000000000000000000001303', 'a6600000000000000000000000001204', 'a6600000000000000000000000000205', 'Solicito incluir a previsão para a próxima vistoria.', 1, 0.55, 0.62)
ON CONFLICT DO NOTHING;

INSERT INTO document_approvals (
    id, document_id, document_version_id, requested_by, reviewed_by, status, comment, created_at, reviewed_at
)
VALUES
    ('a6600000000000000000000000001401', 'a6600000000000000000000000001101', 'a6600000000000000000000000001201', 'a6600000000000000000000000000202', 'a6600000000000000000000000000204', 'approved', 'Contrato conferido e aprovado.', NOW() - INTERVAL '65 days', NOW() - INTERVAL '60 days'),
    ('a6600000000000000000000000001402', 'a6600000000000000000000000001102', 'a6600000000000000000000000001203', 'a6600000000000000000000000000202', NULL, 'pending', NULL, NOW() - INTERVAL '2 days', NULL),
    ('a6600000000000000000000000001403', 'a6600000000000000000000000001103', 'a6600000000000000000000000001204', 'a6600000000000000000000000000201', 'a6600000000000000000000000000205', 'changes_requested', 'Adicionar data estimada da próxima vistoria.', NOW() - INTERVAL '4 days', NOW() - INTERVAL '2 days')
ON CONFLICT DO NOTHING;

INSERT INTO messages (id, project_id, sender_id, content, created_at)
VALUES
    ('a6600000000000000000000000001501', 'a6600000000000000000000000000601', 'a6600000000000000000000000000202', 'Olá, Camila! O levantamento inicial foi concluído. Estamos preparando as opções de layout.', NOW() - INTERVAL '5 days'),
    ('a6600000000000000000000000001502', 'a6600000000000000000000000000601', 'a6600000000000000000000000000204', 'Ótimo! Vou enviar as referências de materiais ainda hoje.', NOW() - INTERVAL '4 days'),
    ('a6600000000000000000000000001503', 'a6600000000000000000000000000602', 'a6600000000000000000000000000201', 'A memória de cálculo está em revisão pela equipe técnica.', NOW() - INTERVAL '2 days'),
    ('a6600000000000000000000000001504', 'a6600000000000000000000000000602', 'a6600000000000000000000000000205', 'Obrigado. Posso confirmar a vistoria para a próxima semana?', NOW() - INTERVAL '1 day'),
    ('a6600000000000000000000000001505', 'a6600000000000000000000000000603', 'a6600000000000000000000000000202', 'Projeto executivo entregue. Obrigado pela parceria!', NOW() - INTERVAL '30 days')
ON CONFLICT DO NOTHING;

INSERT INTO message_attachments (message_id, file_id)
VALUES
    ('a6600000000000000000000000001501', 'a6600000000000000000000000000507'),
    ('a6600000000000000000000000001503', 'a6600000000000000000000000000508')
ON CONFLICT DO NOTHING;

INSERT INTO notifications (id, user_id, title, message, notification_type, read_at, created_at)
VALUES
    ('a6600000000000000000000000001601', 'a6600000000000000000000000000204', 'Projeto atualizado', 'O projeto Reforma do Ateliê Horizonte avançou para Estudo preliminar.', 'project', NULL, NOW() - INTERVAL '1 day'),
    ('a6600000000000000000000000001602', 'a6600000000000000000000000000204', 'Documento para aprovação', 'O estudo preliminar - layout está aguardando sua revisão.', 'approval', NULL, NOW() - INTERVAL '2 days'),
    ('a6600000000000000000000000001603', 'a6600000000000000000000000000205', 'Nova mensagem', 'Marina enviou uma atualização sobre a memória de cálculo.', 'message', NOW() - INTERVAL '1 day', NOW() - INTERVAL '2 days'),
    ('a6600000000000000000000000001604', 'a6600000000000000000000000000205', 'Tarefa bloqueada', 'A revisão das pranchas depende de informações da obra.', 'task', NULL, NOW() - INTERVAL '1 day'),
    ('a6600000000000000000000000001605', 'a6600000000000000000000000000206', 'Projeto concluído', 'O projeto Residência Ipê foi concluído e os documentos estão disponíveis.', 'document', NOW() - INTERVAL '29 days', NOW() - INTERVAL '30 days'),
    ('a6600000000000000000000000001606', 'a6600000000000000000000000000201', 'Pagamento recebido', 'A parcela de acompanhamento do projeto residencial foi registrada como paga.', 'payment', NULL, NOW() - INTERVAL '3 days'),
    ('a6600000000000000000000000001607', 'a6600000000000000000000000000202', 'Bem-vindo ao Agreega', 'Sua conta de demonstração está pronta para uso.', 'system', NULL, NOW() - INTERVAL '1 day'),
    ('a6600000000000000000000000001608', 'a6600000000000000000000000000203', 'Novo registro fotográfico', 'Uma foto foi adicionada ao levantamento do Ateliê Horizonte.', 'general', NOW() - INTERVAL '4 days', NOW() - INTERVAL '5 days')
ON CONFLICT DO NOTHING;

INSERT INTO payments (id, project_id, description, amount, due_date, paid_at, status, created_at)
VALUES
    ('a6600000000000000000000000001701', 'a6600000000000000000000000000601', 'Sinal do projeto', 8500.00, CURRENT_DATE - 45, NOW() - INTERVAL '46 days', 'paid', NOW() - INTERVAL '50 days'),
    ('a6600000000000000000000000001702', 'a6600000000000000000000000000601', 'Parcela do estudo preliminar', 6500.00, CURRENT_DATE + 10, NULL, 'pending', NOW() - INTERVAL '2 days'),
    ('a6600000000000000000000000001703', 'a6600000000000000000000000000602', 'Medição de acompanhamento', 12400.00, CURRENT_DATE - 5, NULL, 'overdue', NOW() - INTERVAL '10 days'),
    ('a6600000000000000000000000001704', 'a6600000000000000000000000000602', 'Parcela de projeto estrutural', 9800.00, CURRENT_DATE + 20, NULL, 'pending', NOW() - INTERVAL '2 days'),
    ('a6600000000000000000000000001705', 'a6600000000000000000000000000603', 'Parcela final do projeto', 7200.00, CURRENT_DATE - 35, NOW() - INTERVAL '36 days', 'paid', NOW() - INTERVAL '40 days'),
    ('a6600000000000000000000000001706', 'a6600000000000000000000000000603', 'Visita técnica adicional', 900.00, NULL, NULL, 'cancelled', NOW() - INTERVAL '10 days')
ON CONFLICT DO NOTHING;

INSERT INTO audit_logs (id, user_id, action, entity, entity_id, metadata, created_at)
VALUES
    ('a6600000000000000000000000001801', (SELECT id FROM users WHERE email = 'admin@gmail.com'), 'created', 'project', 'a6600000000000000000000000000601', '{"source":"dev_seed","name":"Reforma do Ateliê Horizonte"}', NOW() - INTERVAL '70 days'),
    ('a6600000000000000000000000001802', 'a6600000000000000000000000000202', 'updated', 'document', 'a6600000000000000000000000001102', '{"source":"dev_seed","version":2}', NOW() - INTERVAL '2 days'),
    ('a6600000000000000000000000001803', 'a6600000000000000000000000000201', 'created', 'task', 'a6600000000000000000000000000807', '{"source":"dev_seed","status":"blocked"}', NOW() - INTERVAL '1 day'),
    ('a6600000000000000000000000001804', 'a6600000000000000000000000000204', 'approved', 'document', 'a6600000000000000000000000001101', '{"source":"dev_seed"}', NOW() - INTERVAL '60 days'),
    ('a6600000000000000000000000001805', 'a6600000000000000000000000000205', 'created', 'message', 'a6600000000000000000000000001504', '{"source":"dev_seed"}', NOW() - INTERVAL '1 day')
ON CONFLICT DO NOTHING;
