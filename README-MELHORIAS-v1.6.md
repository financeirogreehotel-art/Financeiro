# Gree Hotel Finance — melhorias de interface e tarefas (v1.6)

## Arquivos
- `index.html`: menu lateral ampliado, organização visual, modo claro/noturno e aba Tarefas e anotações.
- `supabase-tarefas-migration.sql`: cria a tabela privada de tarefas com políticas RLS por usuário.
- `lib/gmail.js`: preservado do pacote de correção Gmail anterior.
- `api/`: endpoints Gmail preservados.
- `config.js`: configuração pública do Supabase preservada.

## Antes de publicar
1. Faça backup da pasta atual do projeto.
2. Execute `supabase-tarefas-migration.sql` no Supabase SQL Editor.
3. Substitua o `index.html` na raiz do projeto.
4. Não substitua `config.js` nem altere variáveis secretas da Vercel.
5. Preserve as pastas `api` e `lib` existentes; o ZIP contém a versão Gmail corrigida para referência.
6. Confira no GitHub Desktop as alterações antes de fazer commit e push.

## Funcionalidades incluídas
- Alternância claro/noturno, com preferência salva no navegador.
- Menu lateral mais largo e agrupado.
- Atalho B2B Reservas abre a página externa em nova aba; não há integração.
- Tarefas/anotações com prazo, prioridade, conclusão e exclusão, salvas no Supabase por usuário.
- Layout com menos espaço vazio e cartões com melhor separação.

## Limites
- A logo e as cores finais da marca não foram aplicadas porque a logo ainda não foi fornecida.
- O tema é salvo no navegador utilizado.
- A aba de tarefas só funcionará após executar a migração SQL.
- Esta alteração não adiciona exclusão de e-mails do Gmail nem altera os escopos OAuth.
- Testes de sintaxe não substituem teste funcional no projeto Vercel/Supabase do usuário.
