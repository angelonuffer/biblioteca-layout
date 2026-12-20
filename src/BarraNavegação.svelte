<script lang="ts">
  import type { Component } from 'svelte';
  import Tooltip from './Tooltip.svelte';

  let {
    seções = [],
    seçãoSelecionada = $bindable(''),
    corPrimária = '#6366f1',
    login = null,
    perfilAtivo = false,
    aoSelecionar = () => {},
    aoSelecionarPerfil = () => {}
  }: {
    seções?: {
      título: string;
      ícone: Component;
    }[];
    seçãoSelecionada?: string;
    corPrimária?: string;
    login?: {
      nome: string;
      foto?: string;
      rota?: string;
    } | null;
    perfilAtivo?: boolean;
    aoSelecionar?: (título: string, índice: number) => void;
    aoSelecionarPerfil?: () => void;
  } = $props();

  let navegação: HTMLElement | null = $state(null);
  let posiçãoIndicadorMobile = $state(0);
  let indicadorSemTransição = $state(false);

  function atualizarPosiçãoIndicador() {
    if (!navegação) return;

    const botãoSelecionado = navegação.querySelector<HTMLButtonElement>(
      '.botao-secao.selecionada'
    );
    if (!botãoSelecionado) return;

    const posiçãoNavegação = navegação.getBoundingClientRect();
    const posiçãoBotão = botãoSelecionado.getBoundingClientRect();
    posiçãoIndicadorMobile =
      posiçãoBotão.left - posiçãoNavegação.left + posiçãoBotão.width / 2;
  }

  $effect(() => {
    seçãoSelecionada;
    perfilAtivo;

    requestAnimationFrame(atualizarPosiçãoIndicador);

    const observador = new ResizeObserver(atualizarPosiçãoIndicador);
    if (navegação) observador.observe(navegação);
    window.addEventListener('resize', atualizarPosiçãoIndicador);

    return () => {
      observador.disconnect();
      window.removeEventListener('resize', atualizarPosiçãoIndicador);
    };
  });

  function selecionarSeção(título: string) {
    const índice = seções.findIndex((seção) => seção.título === título);

    if (perfilAtivo) {
      indicadorSemTransição = true;
      aoSelecionar(título, índice);
      seçãoSelecionada = título;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          indicadorSemTransição = false;
        });
      });
      return;
    }

    aoSelecionar(título, índice);
    seçãoSelecionada = título;
  }
</script>

<nav
  class="navegacao"
  bind:this={navegação}
  style={`--cor-primaria: ${corPrimária}`}
>
  <span
    class="indicador-secao"
    class:sem-transição={indicadorSemTransição}
    class:oculto={perfilAtivo}
    style={`--posicao-secao-vertical: ${10 + Math.max(seções.findIndex((seção) => seção.título === seçãoSelecionada), 0) * 52}px; --posicao-indicador-mobile: ${posiçãoIndicadorMobile}px`}
    aria-hidden="true"
  ></span>
  {#each seções as seção}
    {@const Ícone = seção.ícone}
    <Tooltip texto={seção.título}>
      {#snippet crianças()}
        <button
          type="button"
          class="botao-secao"
          class:selecionada={!perfilAtivo && seção.título === seçãoSelecionada}
          onclick={() => selecionarSeção(seção.título)}
          aria-label={seção.título}
          aria-current={!perfilAtivo && seção.título === seçãoSelecionada ? 'page' : undefined}
        >
          {#if Ícone}
            <Ícone
              size={20}
              weight={!perfilAtivo && seção.título === seçãoSelecionada ? 'fill' : 'regular'}
            />
          {/if}
          <span class="rótulo-secao">{seção.título}</span>
        </button>
      {/snippet}
    </Tooltip>
  {/each}
  {#if login}
    <Tooltip texto={login.nome}>
      {#snippet crianças()}
        <button type="button" class="login-desktop" class:selecionada={perfilAtivo} aria-label={`Login: ${login.nome}`} aria-pressed={perfilAtivo} onclick={aoSelecionarPerfil}>
          {#if login.foto}
            <img src={login.foto} alt="" />
          {/if}
          <span>{login.nome}</span>
        </button>
      {/snippet}
    </Tooltip>
  {/if}
</nav>

<style lang="scss">
  .navegacao {
    position: relative;
    z-index: 30;
    flex: 0 0 2.75rem;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .navegacao :global(.tooltip) {
    flex: 0 0 2.75rem;
  }

  .navegacao :global(.tooltip:has(.login-desktop)) {
    margin-top: auto;
  }

  .login-desktop {
    position: relative;
    width: 2.75rem;
    min-height: 2.75rem;
    margin-top: auto;
    padding: 4px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .login-desktop img {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
  }

  .login-desktop span {
    display: none;
  }

  .login-desktop:focus-visible {
    outline: 2px solid var(--cor-primaria);
    outline-offset: 2px;
  }

  .login-desktop.selecionada::before {
    content: '';
    position: absolute;
    inset: 2px;
    border: 2px solid var(--cor-primaria);
    border-radius: 50%;
    pointer-events: none;
  }

  .rótulo-secao {
    display: none;
  }

  .indicador-secao.sem-transição {
    transition: none;
  }

  .indicador-secao.oculto {
    visibility: hidden;
    opacity: 0;
  }

  .indicador-secao {
    position: absolute;
    left: -4px;
    top: var(--posicao-secao-vertical);
    z-index: 1;
    width: 3px;
    height: 1.5rem;
    border-radius: 999px;
    background-color: var(--cor-primaria);
    transition: top 220ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .botao-secao {
    position: relative;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      transform 160ms ease,
      box-shadow 160ms ease;
  }

  .botao-secao :global(svg) {
    transition: transform 160ms ease;
  }

  .botao-secao.selecionada {
    color: var(--cor-primaria);
  }

  .botao-secao.selecionada :global(svg) {
    transform: scale(1.12);
  }

  .botao-secao:hover,
  .botao-secao:focus-visible {
    background-color: var(--cor-superficie-secundaria);
  }

  .botao-secao:hover :global(svg),
  .botao-secao:focus-visible :global(svg) {
    transform: scale(1.08);
  }

  .botao-secao:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }

  @media (max-width: 700px) {
    .navegacao {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 20;
      height: calc(64px + env(safe-area-inset-bottom));
      flex: none;
      flex-direction: row;
      align-items: flex-start;
      justify-content: space-around;
      gap: 0;
      padding: 6px 8px env(safe-area-inset-bottom);
      box-sizing: border-box;
      background: var(--cor-fundo);
      border-top: 1px solid var(--cor-borda-fraca);
    }

    .navegacao :global(.tooltip:has(.login-desktop)) {
      display: none;
    }

    .login-desktop {
      display: none;
    }

    .indicador-secao {
      display: block;
      left: var(--posicao-indicador-mobile);
      top: 0;
      width: 24px;
      height: 3px;
      border-radius: 0 0 999px 999px;
      transform: translateX(-50%);
      transition:
        left 260ms cubic-bezier(0.22, 1, 0.36, 1),
        top 160ms ease;
      box-shadow: 0 2px 8px color-mix(in srgb, var(--cor-primaria) 55%, transparent);
    }

    .botao-secao {
      width: 25%;
      height: 52px;
      flex-direction: column;
      gap: 3px;
      border-radius: 10px;
      color: inherit;
      transition:
        background-color 160ms ease,
        color 160ms ease,
        transform 160ms ease;
    }

    .botao-secao.selecionada {
      color: var(--cor-primaria);
    }

    .botao-secao:hover,
    .botao-secao:focus-visible {
      transform: none;
      box-shadow: none;
      background: transparent;
    }

    .rótulo-secao {
      display: block;
      font-size: 0.6875rem;
      line-height: 1rem;
    }

  }

  @media (prefers-reduced-motion: reduce) {
    .indicador-secao,
    .botao-secao,
    .botao-secao :global(svg) {
      transition: none;
      animation: none;
    }
  }
</style>
