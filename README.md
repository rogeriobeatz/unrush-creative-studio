# UNRUSH Creative Studio

Ambiente criativo da UNRUSH para organizar a identidade da marca, referências visuais, projetos e materiais de desenvolvimento de estampas.

**SLOW OBSESSION™**

## Tecnologias

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui
- Radix UI
- Phosphor Icons

## Requisitos

- Node.js compatível com a versão do Next.js instalada
- npm

## Executar localmente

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

- **Visão geral:** resumo dos projetos e acesso aos módulos.\n- **AI Studio:** geração de imagens pela KIE Market API (GPT Image 2, FLUX.2 Pro e Qwen 3).
- **Projetos:** cadastro e organização de coleções, campanhas e estampas.
- **Biblioteca de assets:** catálogo de arquivos e referências.
- **Central da marca:** DNA, logotipos, tipografia, cores, referências e diretrizes criativas.
- **Configurações:** exportação de dados e gerenciamento do armazenamento local.

## Estado atual e limitações

Esta versão é um protótipo funcional com armazenamento local no navegador (localStorage). Os dados ficam restritos ao navegador e dispositivo utilizados; não há autenticação, sincronização entre usuários ou banco de dados remoto.

A biblioteca registra metadados dos arquivos selecionados (nome, tipo e tamanho), mas **não envia nem armazena os arquivos originais**. Para uso real em equipe, será necessário integrar banco de dados e armazenamento de arquivos, por exemplo Supabase Database e Supabase Storage.

Os valores de cor e as descrições iniciais são referências de trabalho e precisam ser confirmados pela equipe da UNRUSH antes de serem tratados como especificações oficiais.

## Próximos passos técnicos

1. Configurar Supabase e autenticação.
2. Persistir projetos e identidade da marca no banco de dados.
3. Armazenar os arquivos originais em storage.
4. Implementar briefing e fluxo de direção de arte.
5. Expandir os modelos KIE e integrar edição com imagens de referência.\n6. Conectar o histórico de gerações e a biblioteca ao banco de dados.
6. Adicionar versões, aprovação e preparação de artes finais.
\n\n## Integração KIE\n\nO AI Studio usa rotas server-side para enviar tarefas à KIE e consultar o processamento. A chave da KIE nunca deve ser colocada no código do navegador ou no repositório.\n\nConfigure estas variáveis no ambiente local e na Vercel (Production/Preview, conforme necessário):\n\n- `KIE_API_KEY`: chave privada criada no painel da KIE.\n- `KIE_STUDIO_ACCESS_CODE`: código privado para restringir o uso do gerador enquanto o Studio ainda não possui autenticação.\n\nNo ambiente local, coloque-as em `.env.local` (não faça commit desse arquivo). Na Vercel, adicione-as em Project Settings → Environment Variables e faça um novo deploy. O usuário precisa informar o `KIE_STUDIO_ACCESS_CODE` na tela do AI Studio.\n\nA integração inicial oferece geração text-to-image e consulta assíncrona de tarefas. Edição com imagem de referência, armazenamento permanente, histórico e autenticação ficam para etapas posteriores. A KIE informa que os arquivos gerados ficam disponíveis por 14 dias; baixe e preserve os resultados importantes quando a persistência estiver disponível.\n