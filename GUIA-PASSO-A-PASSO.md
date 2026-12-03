# GUIA COMPLETO — publicar o Gree Hotel Finance

Leia na ordem. Não coloque senhas ou chaves secretas em arquivos do projeto nem envie esses dados por conversa.

## PARTE A — colocar os arquivos no GitHub

### A1. Baixar e extrair o pacote
1. Baixe o ZIP que acompanha este guia.
2. No Windows, abra a pasta Downloads.
3. Clique com o botão direito no ZIP e escolha **Extrair tudo...**.
4. Clique em **Extrair**.
5. Abra a pasta extraída. Você deve enxergar `index.html`, `config.js`, `api`, `lib`, `supabase-schema.sql`, `supabase-gmail-schema.sql`, `vercel.json` e os arquivos de instrução.
6. Não abra nem altere o código. Não crie arquivo chamado `.env`.

### A2. Instalar GitHub Desktop
1. Abra https://desktop.github.com/.
2. Clique em Download for Windows.
3. Abra o instalador baixado e aguarde a instalação.
4. Abra GitHub Desktop.
5. Escolha **Sign in to GitHub.com** e entre na mesma conta onde criou o repositório.

### A3. Clonar o repositório que você já criou
1. No GitHub Desktop, abra **File > Clone repository...**.
2. Na aba **GitHub.com**, localize o repositório que você criou.
3. Clique nele uma vez.
4. Em **Local path**, escolha uma pasta fácil, por exemplo `C:\Users\User\Documents\GitHub\gree-hotel-finance`.
5. Clique em **Clone**.
6. Se aparecer uma tela de repositório vazio ou com README, tudo bem.

### A4. Copiar os arquivos do pacote para o repositório
1. No GitHub Desktop, clique em **Repository > Show in Explorer**. Deixe essa janela aberta: ela é a pasta local ligada ao GitHub.
2. Em outra janela do Explorador de Arquivos, abra a pasta extraída do ZIP.
3. Selecione **todo o conteúdo de dentro** da pasta extraída (Ctrl+A), não a pasta externa que contém tudo.
4. Copie (Ctrl+C).
5. Volte à pasta local do repositório e cole (Ctrl+V).
6. Se o Windows perguntar se deseja substituir arquivos, escolha substituir. Se perguntar sobre `README.md`, preserve os dois guias se possível; não substitua o `index.html` do pacote por um arquivo antigo.
7. Confira que `index.html` está diretamente na raiz do repositório, junto com `config.js`, `api`, `lib` e `vercel.json`. Não pode ficar dentro de uma segunda pasta `gree_hotel_finance_deploy`.
8. Volte ao GitHub Desktop. À esquerda, devem aparecer arquivos alterados/adicionados.
9. No campo **Summary**, escreva `Adicionar Gree Hotel Finance`.
10. Clique em **Commit to main** (ou no nome da branch principal que aparecer).
11. Clique em **Push origin** na parte superior.
12. Abra o repositório no site do GitHub e confira se os arquivos aparecem na página inicial.

**Privacidade:** no GitHub, abra o repositório > Settings > General > Danger Zone > Change repository visibility e confirme que está **Private**. Não publique chaves secretas. O `config.js` só tem a chave pública do Supabase.

## PARTE B — publicar na Vercel

1. Abra https://vercel.com/ e entre com **Continue with GitHub**.
2. Autorize a Vercel a acessar o repositório. Se perguntar quais repositórios, permita acesso ao repositório Gree Hotel Finance.
3. No painel, clique em **Add New... > Project**.
4. Encontre o repositório que acabou de atualizar e clique em **Import**.
5. Em **Project Name**, use `gree-hotel-finance` (ou outro nome sem espaços).
6. Em **Framework Preset**, escolha **Other**.
7. Em **Root Directory**, mantenha `./` (raiz).
8. Não informe comando de build nem pasta de saída. Este projeto é HTML estático com funções de servidor; não precisa de compilação.
9. Clique em **Deploy**.
10. Aguarde terminar. A Vercel mostrará um endereço parecido com `https://gree-hotel-finance-xxxxx.vercel.app`.
11. Copie esse endereço. Chamaremos de **DOMÍNIO VERCEL**. Não inclua barra no final.
12. Abra o endereço. A tela de login deve aparecer. Ainda pode não entrar até configurar as variáveis abaixo.

## PARTE C — configurar o Supabase

### C1. Executar o SQL das tabelas
1. Abra https://supabase.com/dashboard/ e entre no projeto já usado pelo Gree Hotel Finance.
2. No menu esquerdo, abra **SQL Editor**.
3. Clique em **New query**.
4. No computador, abra `supabase-schema.sql` com o Bloco de Notas.
5. Copie todo o conteúdo e cole na consulta nova do SQL Editor.
6. Clique em **Run**. O resultado deve indicar sucesso. Se disser que a tabela já existe ou que uma política já existe, copie o erro antes de tentar corrigir; não apague tabelas.
7. Crie outra consulta em **New query**.
8. Abra `supabase-gmail-schema.sql`, copie tudo e cole.
9. Clique em **Run**. Esse segundo arquivo cria as tabelas privadas de conexão/cache do Gmail.

### C2. Copiar as chaves do Supabase
1. No Supabase, abra **Project Settings** (ícone de engrenagem) > **API Keys** ou a seção **Connect**, dependendo da versão do painel.
2. Copie a **Project URL**. Ela deve ser `https://btyetdtnhnfrzxrmvamc.supabase.co` para o projeto atualmente configurado.
3. Copie a chave pública **Publishable** (`sb_publishable_...`) ou a antiga `anon` se for a que o painel oferece.
4. Copie também a chave privada **Secret** (`sb_secret_...`) ou a antiga `service_role`. Ela será usada somente como variável privada da Vercel. **Nunca coloque essa chave no `config.js`, no GitHub ou no navegador.** A chave privada ignora as regras RLS e é altamente sensível. Veja a orientação oficial do Supabase. (https://supabase.com/docs/guides/getting-started/api-keys)
5. Guarde os valores temporariamente em um local privado no seu computador. Não os envie aqui.

### C3. Criar seu usuário de acesso
1. No Supabase, abra **Authentication > Users**.
2. Se já existir o seu usuário e ele estiver confirmado, não crie outro.
3. Se não existir, clique em **Add user** > **Create new user**.
4. Informe seu e-mail e crie uma senha forte (mínimo de 8 caracteres).
5. Se aparecer **Auto Confirm User**, marque para confirmar esse usuário imediatamente.
6. Clique para criar.
7. Guarde a senha em um gerenciador seguro. O login do sistema usará esse e-mail e senha.

## PARTE D — cadastrar variáveis privadas na Vercel

1. Abra o painel da Vercel.
2. Clique no projeto Gree Hotel Finance.
3. Abra **Settings > Environment Variables**.
4. Adicione uma variável por vez. Em cada uma, preencha **Key** e **Value** e marque **Production**. Se quiser que previews também funcionem, marque Preview também.

Cadastre estas variáveis:

| Key | Value |
|---|---|
| `SUPABASE_URL` | URL do projeto Supabase copiada na parte C |
| `SUPABASE_ANON_KEY` | Chave pública publishable/anon copiada na parte C |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave privada secret/service_role copiada na parte C |
| `GOOGLE_CLIENT_ID` | `512326608319-nm7qg4toldv5vaqhai732pveqp642f4g.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Client Secret do OAuth no Google Cloud (parte E) |
| `GOOGLE_REDIRECT_URI` | `DOMÍNIO VERCEL/api/gmail/callback` (sem espaços; exemplo `https://gree-hotel-finance-xxxxx.vercel.app/api/gmail/callback`) |
| `GMAIL_STATE_SECRET` | Segredo aleatório que você vai gerar abaixo |
| `GMAIL_TOKEN_ENCRYPTION_KEY` | Segredo hexadecimal de 64 caracteres que você vai gerar abaixo |
| `CRON_SECRET` | Outro segredo aleatório que você vai gerar abaixo |

### Gerar os três segredos no Windows
1. Clique no menu Iniciar e digite **Windows PowerShell**.
2. Abra o Windows PowerShell.
3. Copie e cole todo este bloco e pressione Enter:

```powershell
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
function New-SecretHex {
  $bytes = New-Object byte[] 32
  $rng.GetBytes($bytes)
  return [BitConverter]::ToString($bytes).Replace('-', '').ToLower()
}
Write-Output "GMAIL_STATE_SECRET=$(New-SecretHex)"
Write-Output "GMAIL_TOKEN_ENCRYPTION_KEY=$(New-SecretHex)"
Write-Output "CRON_SECRET=$(New-SecretHex)"
```

4. Serão mostradas três linhas. Copie o valor de cada linha para a variável de mesmo nome na Vercel. O valor de `GMAIL_TOKEN_ENCRYPTION_KEY` terá 64 caracteres hexadecimais. Não compartilhe esses segredos.
5. Depois de adicionar todas as variáveis, volte a **Deployments**.
6. Na implantação mais recente, abra o menu de três pontos e escolha **Redeploy**. Confirme.
7. Aguarde o novo deploy ficar **Ready**.

## PARTE E — configurar o Google para autorizar o Gmail

O Client ID que já existia no projeto é mantido. Não crie outro OAuth Client se o atual for do tipo **Web application**.

### E1. Ativar a Gmail API
1. Abra https://console.cloud.google.com/apis/library/gmail.googleapis.com.
2. Selecione o projeto Google Cloud onde está o Client ID conhecido.
3. Clique em **Enable** se a API ainda não estiver ativada.

### E2. Obter o Client Secret
1. Abra https://console.cloud.google.com/apis/credentials.
2. Selecione o projeto correto.
3. Em **OAuth 2.0 Client IDs**, clique no cliente cujo ID termina com `apps.googleusercontent.com` e corresponde ao Client ID informado na variável.
4. Confirme que o tipo é **Web application**.
5. Copie o **Client secret** e coloque diretamente na variável `GOOGLE_CLIENT_SECRET` na Vercel. Não envie esse segredo por mensagem.

### E3. Configurar os endereços autorizados
Na mesma tela do cliente OAuth:
1. Em **Authorized JavaScript origins**, adicione `https://DOMÍNIO-VERCEL` (sem barra no final), se o painel oferecer esse campo.
2. Em **Authorized redirect URIs**, adicione exatamente `https://DOMÍNIO-VERCEL/api/gmail/callback`.
3. Clique em **Save**.
4. Confira que a variável `GOOGLE_REDIRECT_URI` na Vercel é idêntica, caractere por caractere, ao URI cadastrado no Google.

### E4. Tela de consentimento / usuários de teste
1. Abra **Google Auth Platform > Audience** (em painéis antigos: OAuth consent screen).
2. Para uma conta Gmail pessoal, o tipo normalmente é **External**.
3. Se o status estiver **Testing**, adicione o endereço Gmail que você vai conectar em **Test users**.
4. Em **Data Access**, confira o escopo `https://www.googleapis.com/auth/gmail.readonly`.
5. Salve as alterações.

**Aviso importante do Google:** `gmail.readonly` é um escopo restrito. Para uso pessoal/teste, o Google oferece exceções, mas se o aplicativo externo ficar em **Testing**, os refresh tokens expiram em 7 dias; será necessário reconectar semanalmente. Para uso contínuo sem essa limitação, o aplicativo pode precisar ser publicado e passar pelo processo de verificação do Google, que pode exigir análise adicional. Não prometa a si mesmo que o teste equivale a uma integração de produção aprovada. Fontes: https://developers.google.com/identity/protocols/oauth2 e https://developers.google.com/workspace/gmail/api/auth/scopes.

## PARTE F — ajustar o endereço de retorno no Supabase

1. Volte ao Supabase > **Authentication > URL Configuration**.
2. Em **Site URL**, informe o DOMÍNIO VERCEL, por exemplo `https://gree-hotel-finance-xxxxx.vercel.app`.
3. Em **Redirect URLs**, adicione o mesmo domínio e, se o painel aceitar curingas, `https://DOMÍNIO-VERCEL/**`.
4. Salve.

## PARTE G — testar antes de usar

1. Abra o DOMÍNIO VERCEL em uma janela normal do navegador.
2. Entre com o e-mail e senha criados no Supabase.
3. Cadastre um faturamento de teste com valor pequeno e nome claramente identificado como TESTE.
4. Atualize a página. O registro deve continuar lá, pois é sincronizado com o Supabase.
5. Edite o registro, salve e atualize novamente.
6. Exclua o registro de teste depois de confirmar a persistência.
7. Abra **Central de e-mails > Conectar Gmail**.
8. Entre na conta Google correta e confira as permissões. O sistema pede leitura somente; não deve pedir para enviar, excluir ou alterar mensagens.
9. Se aparecer aviso de aplicativo não verificado/teste, só continue se reconhecer que é o seu próprio projeto e estiver confortável em autorizar o acesso. Não ignore avisos se o Client ID ou o domínio não forem os seus.
10. Depois do retorno ao sistema, clique em **Verificar agora**. As mensagens da caixa de entrada dos últimos 30 dias (até 30 mensagens por consulta) devem aparecer.
11. Confira se os remetentes, assuntos e anexos listados fazem sentido.

## O que esta versão faz e o que ainda não faz
- Guarda faturamentos por usuário no Supabase.
- Permite login, recuperação de senha e persistência dos registros.
- Conecta o Gmail com permissão de leitura (`gmail.readonly`).
- Lista até 30 mensagens recentes da caixa de entrada, com assunto, remetente, trecho e nomes/tipos dos anexos.
- Enquanto o sistema estiver aberto e autenticado, tenta verificar novamente a cada 5 minutos. O navegador pode atrasar verificações em abas em segundo plano.
- **Ainda não baixa nem interpreta o conteúdo interno dos PDFs/anexos.**
- **Ainda não transforma automaticamente um e-mail em faturamento confirmado.** A inclusão deve ser feita manualmente até que a etapa de extração/revisão seja implementada e testada.
- A verificação em segundo plano com o navegador fechado exige configurar um agendador externo chamando o endpoint protegido `/api/gmail/cron`; isso não está ativado automaticamente neste pacote.
- Não emite nota fiscal em sistemas oficiais.

Faça backup em **Relatórios/Exportar dados** e use o recurso de backup JSON da interface quando disponível. Não use dados financeiros reais até concluir os testes de login, salvamento e autorização do Gmail.
