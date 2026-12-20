<script lang="ts">
  import type { Snippet } from 'svelte';
  import { onMount, tick } from 'svelte';

  let {
    texto,
    posicao = 'direita',
    crianças
  }: {
    texto: string;
    posicao?: 'direita' | 'esquerda' | 'abaixo';
    crianças: Snippet;
  } = $props();

  let tooltip: HTMLDivElement;
  let conteúdo: HTMLSpanElement;
  let ajusteX = $state(0);
  let ajusteY = $state(0);
  let ajusteAcima = $state(false);

  async function ajustarPosição() {
    if (!tooltip || !conteúdo) return;

    ajusteX = 0;
    ajusteY = 0;
    ajusteAcima = false;
    await tick();
    if (!tooltip || !conteúdo) return;

    let retângulo = conteúdo.getBoundingClientRect();
    if (!retângulo.width || !retângulo.height) return;

    if (posicao === 'abaixo' && retângulo.bottom > window.innerHeight - 8) {
      ajusteAcima = true;
      await tick();
      if (!conteúdo) return;
      retângulo = conteúdo.getBoundingClientRect();
    }

    let deslocamentoX = 0;
    if (retângulo.left < 8) deslocamentoX = 8 - retângulo.left;
    if (retângulo.right + deslocamentoX > window.innerWidth - 8) {
      deslocamentoX -= retângulo.right + deslocamentoX - (window.innerWidth - 8);
    }

    let deslocamentoY = 0;
    if (retângulo.top < 8) deslocamentoY = 8 - retângulo.top;
    if (retângulo.bottom + deslocamentoY > window.innerHeight - 8) {
      deslocamentoY -= retângulo.bottom + deslocamentoY - (window.innerHeight - 8);
    }

    ajusteX = Math.round(deslocamentoX);
    ajusteY = Math.round(deslocamentoY);
  }

  onMount(() => {
    window.addEventListener('resize', ajustarPosição);
    window.addEventListener('scroll', ajustarPosição, true);
    ajustarPosição();

    return () => {
      window.removeEventListener('resize', ajustarPosição);
      window.removeEventListener('scroll', ajustarPosição, true);
    };
  });
</script>

<div
  bind:this={tooltip}
  class="tooltip"
  class:posicao-esquerda={posicao === 'esquerda'}
  class:posicao-abaixo={posicao === 'abaixo'}
  class:ajuste-acima={ajusteAcima}
  style={`--ajuste-x: ${ajusteX}px; --ajuste-y: ${ajusteY}px`}
>
  {@render crianças()}
  <span bind:this={conteúdo} class="conteúdo" role="tooltip">{texto}</span>
</div>

<style>
  .tooltip {
    position: relative;
    display: inline-flex;
  }

  .conteúdo {
    position: absolute;
    left: calc(100% + 8px);
    top: 50%;
    z-index: 40;
    transform: translate(-4px, -50%);
    width: max-content;
    max-width: 12rem;
    padding: 0.375rem 0.5rem;
    border-radius: 6px;
    background-color: var(--cor-superficie-elevada);
    color: var(--cor-texto);
    font-size: 0.75rem;
    line-height: 1rem;
    opacity: 0;
    pointer-events: none;
    margin-left: var(--ajuste-x, 0);
    margin-top: var(--ajuste-y, 0);
    transition:
      opacity 140ms ease,
      transform 140ms ease;
  }

  .posicao-esquerda .conteúdo {
    left: auto;
    right: calc(100% + 8px);
    transform: translate(4px, -50%);
  }

  .posicao-abaixo .conteúdo {
    left: 50%;
    right: auto;
    top: calc(100% + 8px);
    transform: translate(-50%, -4px);
  }

  .ajuste-acima.posicao-abaixo .conteúdo {
    top: auto;
    bottom: calc(100% + 8px);
    transform: translate(-50%, 4px);
  }

  .tooltip:hover .conteúdo,
  .tooltip:focus-within .conteúdo {
    opacity: 1;
    transform: translate(0, -50%);
  }

  .tooltip.posicao-abaixo:hover .conteúdo,
  .tooltip.posicao-abaixo:focus-within .conteúdo {
    transform: translate(-50%, 0);
  }

  .tooltip.ajuste-acima.posicao-abaixo:hover .conteúdo,
  .tooltip.ajuste-acima.posicao-abaixo:focus-within .conteúdo {
    transform: translate(-50%, 0);
  }

  @media (max-width: 700px) {
    .conteúdo {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .conteúdo {
      transition: none;
    }
  }
</style>
