# UNRUSH Creative Studio

Ambiente criativo da UNRUSH para organizar projetos, identidade da marca, referências e arquivos.

**SLOW OBSESSION™**

## Stack

- Next.js 16 / React 19 / TypeScript
- Supabase Auth, PostgreSQL e Storage privado
- Tailwind CSS 4 / shadcn/ui / Phosphor Icons
- Deploy alvo na Vercel; a conexão com o repositório deve ser confirmada no painel do projeto

## Configuração do Supabase

1. Crie um projeto no [Supabase](https://supabase.com/dashboard).
2. No SQL Editor do projeto, execute o conteúdo de `supabase/migrations/20261130180000_initial_schema.sql`. A migration cria as tabelas, gatilhos de atualização, políticas RLS e o bucket privado `brand-assets`.
3. Em **Project Settings → API**, copie a Project URL e a publishable key.
4. Crie `.env.local` na raiz (ou copie `.env.example`) e preencha:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sua_publishable_key
   ```

5. Em **Authentication → Users**, crie o usuário proprietário com e-mail e senha. Desative signups públicos nas configurações de Authentication. A interface não oferece cadastro público.
6. Configure as mesmas variáveis nos ambientes Production, Preview e Development em **Project Settings → Environment Variables** da Vercel. Faça um novo deploy depois de salvar.

As tabelas e arquivos são isolados pelo `auth.uid()` e protegidos por RLS. Os arquivos ficam em bucket privado e são abertos por URLs assinadas temporárias. Não adicione uma service-role key às variáveis `NEXT_PUBLIC_*` nem ao código cliente.

## Executar localmente

Requer Node.js 20.9+ e npm.

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Verificações

```bash
npm run lint
npm run build
```

## Módulos

- **Visão geral:** indicadores e projetos recentes do banco.
- **Projetos:** cadastro, listagem e exclusão com categoria e status.
- **Biblioteca de assets:** upload, visualização, busca, categorias e exclusão de arquivos (limite de 50 MB por arquivo).
- **Central da marca:** DNA, logos, tipografia, cores, referências e diretrizes com salvamento no banco.
- **Configurações:** exportação JSON dos dados e metadados. O backup não contém os arquivos binários.

## Observações operacionais

- O primeiro acesso exige variáveis válidas do Supabase e uma conta criada no painel. Sem configuração, o app mostra a página `/setup`.
- Nenhum projeto Supabase, usuário proprietário ou variável de produção é provisionado por este repositório.
- Não há migração automática do `localStorage`; a instalação atual não tem dados locais que precisem ser preservados.
- As famílias tipográficas listadas no briefing podem ser cadastradas na Central da marca; os arquivos/licenças oficiais precisam ser fornecidos pela UNRUSH.
- A referência `#D52B27` permanece marcada como provisória, não como especificação oficial.
- Briefings estruturados, versões/aprovações e geração de imagens ainda não fazem parte deste escopo de integração.
