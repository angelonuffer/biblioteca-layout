# Biblioteca Layout

Interface responsiva para navegar, listar e editar coleções de itens. O projeto utiliza Svelte 5, TypeScript, Vite e Sass, com suporte a tema claro/escuro, rotas por seção e gestos de arrasto em telas móveis.

## Recursos

- Navegação por seções com ícones e indicador de seleção.
- Lista de itens e painel de edição no mesmo layout.
- Campos de texto, número, data e lógico.
- Troca de seções por URL no formato `/<rota>`.
- Navegação lateral por arrasto em dispositivos móveis.
- Layout adaptado para telas menores, com barra inferior e navegação entre lista e detalhe.
- Tema claro e escuro seguindo a preferência do sistema.
- Animações reduzidas quando `prefers-reduced-motion` está ativo.

## Pré-requisitos

- Node.js 20 ou superior.
- npm.

## Executando localmente

```bash
npm install
npm run dev
```

O Vite iniciará o servidor de desenvolvimento e exibirá o endereço local no terminal.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Gera a versão de produção em `dist/`. |
| `npm run preview` | Serve localmente a versão gerada pela compilação. |
| `npm run check` | Executa a validação de Svelte e TypeScript. |
| `npm test` | Executa os testes com Vitest. |
| `npm run test:watch` | Executa os testes em modo watch. |

## Configuração

`src/BibliotecaLayout.svelte` recebe a configuração usada pela aplicação. A demonstração fica em `src/demo/`.

```ts
import MúsicaIcon from 'phosphor-svelte/lib/MusicNoteIcon';

export default {
  título: 'Minha biblioteca',
  corPrimária: '#6366f1',
  login: {
    nome: 'Usuário',
    foto: '/favicon.svg',
  },
  seções: [
    {
      título: 'Músicas',
      rota: 'musicas',
      ícone: MúsicaIcon,
      campos: [
        { rótulo: 'Título', campo: 'título', tipo: 'texto' },
        { rótulo: 'Ano', campo: 'ano', tipo: 'número' },
        { rótulo: 'Favorita', campo: 'favorita', tipo: 'lógico' },
      ],
      itens: [
        { título: 'Bohemian Rhapsody', ano: 1975, favorita: true },
      ],
    },
  ],
};
```

No ponto de entrada, a configuração é montada junto ao componente:

```html
<script type="module">
  import { mount } from 'svelte';
  import BibliotecaLayout from './src/BibliotecaLayout.svelte';
  import configuração from './src/demo/index.ts';

  mount(BibliotecaLayout, {
    target: document.getElementById('app'),
    props: configuração,
  });
</script>
```

### Opções

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `título` | `string` | `''` | Título exibido no cabeçalho. |
| `seções` | `Seção[]` | `[]` | Coleções exibidas na navegação e na lista. |
| `corPrimária` | `string` | `'#6366f1'` | Cor usada para seleção, indicador e controles ativos. |
| `login` | `{ nome: string; foto?: string } \| null` | `null` | Informações do login exibidas no rodapé da navegação no desktop e no canto direito do título no mobile. |

### Estrutura de uma seção

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `título` | `string` | Sim | Nome exibido na seção e usado como identificador interno. |
| `rota` | `string` | Não | Caminho usado na URL, por exemplo `filmes`. |
| `ícone` | `Component` | Sim | Componente de ícone Svelte, como os exportados por `phosphor-svelte`. |
| `campos` | `Campo[]` | Não | Definição dos campos exibidos no painel de detalhes. |
| `itens` | `Item[]` | Não | Objetos exibidos na lista da seção. |

Cada campo aceita `rótulo`, `campo`, `tipo` e `editável`. Os tipos reconhecidos são `texto`, `número`, `data` e `lógico` (também aceitos como `text`, `number`, `date` e `boolean`). A propriedade `editável` é opcional e padrão `true`; use `editável: false` para impedir a alteração de um campo.

## Demonstração

A configuração de demonstração inclui músicas, filmes, séries e jogos. Ela pode ser usada como base para adaptar títulos, ícones, rotas, campos e dados da sua biblioteca.

## Tecnologias

- [Svelte 5](https://svelte.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Sass](https://sass-lang.com/)
- [Phosphor Svelte](https://phosphoricons.com/)
- [Inter Variable](https://fontsource.org/fonts/inter)
