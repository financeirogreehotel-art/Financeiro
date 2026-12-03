# Gree Hotel Finance — pacote para publicação

Este pacote usa a interface atual enviada pelo usuário e adiciona endpoints de servidor para iniciar o OAuth do Gmail, guardar o refresh token criptografado e consultar metadados das mensagens. O Gmail recebe somente o escopo `gmail.readonly`.

## O que já existe no pacote
- `index.html`: interface do sistema.
- `config.js`: URL e chave pública do Supabase já existentes no projeto.
- `supabase-schema.sql`: tabela de faturamentos e políticas RLS.
- `supabase-gmail-schema.sql`: tabelas privadas para conexão Gmail e cache da verificação automática.
- `api/gmail/connect.js`: inicia OAuth após validar a sessão Supabase.
- `api/gmail/callback.js`: recebe o retorno Google, troca o código e armazena token criptografado.
- `api/gmail/sync.js`: lê até 30 mensagens dos últimos 30 dias e retorna remetente, assunto, trecho, categoria e nomes/tipos dos anexos.
- `api/gmail/cron.js`: endpoint protegido para verificação agendada e cache das mensagens.
- `lib/gmail.js`: funções comuns do servidor.

## Limitações honestas desta versão
- A integração identifica mensagens e metadados/nome/tipo dos anexos. Ela **ainda não baixa nem interpreta o conteúdo de PDFs/anexos**, nem cria faturamentos automaticamente.
- A tela de revisão ainda é uma prévia informativa; o cadastro final deve continuar manual até implementar e testar a confirmação integrada.
- A verificação automática depende de um serviço externo de agendamento chamando `/api/gmail/cron` a cada 5 minutos. O endpoint já existe, mas o agendador ainda precisa ser configurado.
- O sistema não emite NFS-e automaticamente.
- Antes de usar em produção, faça os testes indicados no guia do usuário e mantenha backup dos dados.

## Segurança
Nunca coloque `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_CLIENT_SECRET`, `GMAIL_STATE_SECRET`, `GMAIL_TOKEN_ENCRYPTION_KEY` ou `CRON_SECRET` em `config.js`, no HTML ou no GitHub. Esses valores devem existir somente nas variáveis de ambiente da Vercel. O `config.js` contém somente a chave pública do Supabase.

## Variáveis de ambiente na Vercel
Configure em Project > Settings > Environment Variables, para Production (e Preview se desejar):
- `SUPABASE_URL`: URL do projeto Supabase.
- `SUPABASE_ANON_KEY`: chave pública anon/publishable correspondente ao projeto.
- `SUPABASE_SERVICE_ROLE_KEY`: chave service_role secreta do Supabase.
- `GOOGLE_CLIENT_ID`: Client ID OAuth do Google já criado.
- `GOOGLE_CLIENT_SECRET`: Client Secret OAuth do Google (não enviar no chat).
- `GOOGLE_REDIRECT_URI`: `https://SEU-DOMINIO-VERCEL/api/gmail/callback`.
- `GMAIL_STATE_SECRET`: segredo aleatório longo.
- `GMAIL_TOKEN_ENCRYPTION_KEY`: exatamente 64 caracteres hexadecimais (32 bytes).
- `CRON_SECRET`: segredo aleatório longo para proteger o endpoint agendado.

Gere os segredos localmente, por exemplo, com um gerador confiável de senhas ou `openssl rand -hex 32`. Não reutilize senha pessoal.

## Comportamento da verificação automática
A interface tenta consultar o Gmail a cada 5 minutos enquanto o usuário está autenticado e mantém a página aberta. Navegadores podem reduzir a frequência de temporizadores em abas em segundo plano; fechar a página interrompe essa verificação. Para verificação em segundo plano com a página fechada, é necessário configurar um agendador externo para chamar `GET https://SEU-DOMINIO/api/gmail/cron` com `Authorization: Bearer SEU_CRON_SECRET`. O endpoint armazena metadados em `gree_gmail_messages`; a tela ainda não carrega automaticamente esse cache.
