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

- **Visão geral:** resumo dos projetos e acesso aos módulos.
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
5. Integrar provedores de geração de imagens.
6. Adicionar versões, aprovação e preparação de artes finais.
