<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    variante = 'primário',
    ícone = false,
    tipo = 'button',
    forma,
    desabilitado = false,
    'aria-label': rótuloAcessível,
    onclick,
    crianças
  }: {
    variante?: 'primário' | 'secundário' | 'erro';
    ícone?: boolean;
    tipo?: 'button' | 'submit' | 'reset';
    forma?: string;
    desabilitado?: boolean;
    'aria-label'?: string;
    onclick?: (evento: MouseEvent) => void;
    crianças: Snippet;
  } = $props();
</script>

<button
  type={tipo}
  form={forma}
  class:ícone
  class={`botao ${variante}`}
  disabled={desabilitado}
  aria-label={rótuloAcessível}
  {onclick}
>
  {@render crianças()}
</button>

<style lang="scss">
  .botao {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 42px;
    border: 0;
    border-radius: 8px;
    padding: 8px 14px;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .botao.ícone {
    width: 42px;
    padding: 0;
  }

  .primário {
    background: var(--cor-primaria);
    color: var(--cor-texto-contraste);
  }

  .secundário {
    background: var(--cor-superficie-fraca);
    color: inherit;
  }

  .erro {
    background: var(--cor-erro);
    color: var(--cor-texto-contraste);
  }

  .botao:hover,
  .botao:focus-visible {
    filter: brightness(0.96);
  }

  .botao:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }

  .botao:disabled {
    cursor: default;
    opacity: 0.6;
  }
</style>
