# Módulo WhatsApp da API: tratamento de dados

**Estado: não está em produção.** Este documento descreve o que o código em `apps/api/src/whatsapp/` faz
(versão por commitar, dezembro de 2026). A Política de Privacidade do site **não** cobre este módulo; antes de o
pôr em produção, a política tem de ser atualizada com base neste documento e revista juridicamente.

Este documento só descreve o comportamento do código. Não define bases legais nem prazos.

## O que faz

Recebe, através da WhatsApp Cloud API (Meta), as mensagens enviadas para o número da Naus Digital e guarda-as
numa base de dados, para a equipa as consultar num painel interno. Opcionalmente, responde de forma automática
com inteligência artificial (desligado por defeito).

## Dados guardados

Na mesma base de dados PostgreSQL usada pelas conversas do chat do site (`DATABASE_URL`), em três tabelas:

| Tabela | Dados | Origem |
|---|---|---|
| `whatsapp_contactos` | Número de WhatsApp do contacto (`wa_id`), nome do perfil do WhatsApp (até 200 caracteres), datas de criação e última atualização | Enviados pela Meta em cada evento |
| `whatsapp_mensagens` | Identificador da mensagem na Meta, direção (recebida/enviada), tipo, **texto da mensagem** (até 4096 caracteres), estado de entrega (enviada, entregue, lida, falhada), data | Mensagens recebidas e respostas enviadas |
| `whatsapp_eventos` | Identificadores dos eventos já processados e data de receção | Usada para não processar o mesmo evento duas vezes |

Notas:

- Só o **texto** das mensagens é guardado. Imagens, áudios, documentos e outros tipos ficam registados apenas
  com o tipo, sem conteúdo nem ficheiro.
- Nos registos (logs) da API, o número aparece mascarado (só os últimos 4 dígitos) e o conteúdo não aparece.
- São ignorados os eventos de outros números ligados à mesma app da Meta (`WHATSAPP_PHONE_NUMBER_ID`).

## Quem acede

- Rotas `GET /admin/whatsapp/contactos` e `GET /admin/whatsapp/contactos/:waId`: lista de contactos e
  histórico de mensagens, protegidas pelo mesmo `ADMIN_TOKEN` do painel de conversas (com o bloqueio após
  tentativas erradas do `AdminGuard`).
- Este controlador ainda **não** tem o limite geral de pedidos por minuto que foi acrescentado a
  `/admin/conversas`.

## Eliminação

- `DELETE /admin/whatsapp/contactos/:waId` apaga o contacto e todo o seu histórico de mensagens. Permite
  responder a um pedido de eliminação.
- **Não existe eliminação automática** (nem prazo de retenção) para os dados do WhatsApp. A retenção preparada
  para o chat (`CHAT_RETENCAO_DIAS`) aplica-se só às tabelas `conversas` e `mensagens`.
- A tabela `whatsapp_eventos` também não é limpa e não é apagada quando se elimina um contacto.

## Envio a terceiros

| Destino | Quando | O que é enviado |
|---|---|---|
| Meta (WhatsApp Cloud API, `graph.facebook.com`) | Sempre que a API envia uma mensagem | Número do destinatário e texto |
| Fornecedor de IA configurado em `AI_BASE_URL` (o mesmo do chat do site) | **Só com `WHATSAPP_RESPOSTA_AUTOMATICA=true`** | Instruções do assistente e até às 20 últimas mensagens com texto desse contacto. O número não é incluído no pedido. |

Com a resposta automática ligada, as respostas geradas são enviadas ao contacto e guardadas como mensagens
"enviadas".

## Variáveis de ambiente

`WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`,
`WHATSAPP_GRAPH_VERSION`, `WHATSAPP_RESPOSTA_AUTOMATICA` (ver `apps/api/.env.example`).

## Por decidir antes de pôr em produção

1. Prazo de retenção das mensagens e contactos do WhatsApp, e se deve haver eliminação automática.
2. Se a resposta automática por IA vai ser ligada. Se sim, é preciso informar os contactos.
3. Como e onde se informa quem escreve para o WhatsApp sobre este tratamento (por exemplo, link para a política).
4. Atualizar a Política de Privacidade e fazer a revisão jurídica.
5. Acrescentar o limite geral de pedidos ao `AdminWhatsAppController`, como em `/admin/conversas`.
