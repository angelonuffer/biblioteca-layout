<script lang="ts">
  import type { Component } from 'svelte';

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
    <button
      type="button"
      class="botao-secao"
      class:selecionada={!perfilAtivo && seção.título === seçãoSelecionada}
      onclick={() => selecionarSeção(seção.título)}
      aria-label={seção.título}
      aria-current={!perfilAtivo && seção.título === seçãoSelecionada ? 'page' : undefined}
      data-título={seção.título}
    >
      {#if Ícone}
        <Ícone
          size={20}
          weight={!perfilAtivo && seção.título === seçãoSelecionada ? 'fill' : 'regular'}
        />
      {/if}
      <span class="rótulo-secao">{seção.título}</span>
    </button>
  {/each}
  {#if login}
    <button type="button" class="login-desktop" class:selecionada={perfilAtivo} aria-label={`Login: ${login.nome}`} data-nome={login.nome} onclick={aoSelecionarPerfil}>
      {#if login.foto}
        <img src={login.foto} alt="" />
      {/if}
      <span>{login.nome}</span>
    </button>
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

  .login-desktop::after {
    content: attr(data-nome);
    position: absolute;
    left: calc(100% + 8px);
    top: 50%;
    z-index: 40;
    transform: translate(-4px, -50%);
    width: max-content;
    max-width: 12rem;
    padding: 0.375rem 0.5rem;
    border-radius: 6px;
    background-color: #bbb;
    color: inherit;
    font-size: 0.75rem;
    line-height: 1rem;
    opacity: 0;
    pointer-events: none;
    transition:
      opacity 140ms ease,
      transform 140ms ease;
  }

  .login-desktop:hover::after,
  .login-desktop:focus-visible::after {
    opacity: 1;
    transform: translate(0, -50%);
  }

  .login-desktop:focus-visible {
    outline: 2px solid var(--cor-primaria);
    outline-offset: 2px;
  }

  .login-desktop.selecionada {
    color: var(--cor-primaria);
    background-color: rgb(99 102 241 / 12%);
  }

  .login-desktop:hover,
  .login-desktop:focus-visible {
    background-color: #ddd;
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
    transform: translateY(-2px);
    box-shadow: 0 4px 10px rgb(0 0 0 / 12%);
  }

  .botao-secao:hover :global(svg),
  .botao-secao:focus-visible :global(svg) {
    transform: scale(1.08);
  }

  .botao-secao::after {
    content: attr(data-título);
    position: absolute;
    left: calc(100% + 8px);
    top: 50%;
    z-index: 10;
    transform: translate(-4px, -50%);
    width: max-content;
    max-width: 12rem;
    padding: 0.375rem 0.5rem;
    border-radius: 6px;
    font-size: 0.75rem;
    line-height: 1rem;
    background-color: #bbb;
    opacity: 0;
    pointer-events: none;
    transition:
      opacity 140ms ease,
      transform 140ms ease;
  }

  .botao-secao:hover::after,
  .botao-secao:focus-visible::after {
    opacity: 1;
    transform: translate(0, -50%);
  }

  .botao-secao:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }

  .botao-secao.selecionada,
  .botao-secao:hover {
    background-color: #ddd;
  }

  @media (prefers-color-scheme: dark) {
    .botao-secao.selecionada,
    .botao-secao:hover {
      background-color: #222;
    }

    .botao-secao::after {
      background-color: #444;
    }

    .login-desktop::after {
      background-color: #444;
    }

    .login-desktop:hover,
    .login-desktop:focus-visible {
      background-color: #222;
    }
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
      background: #eee;
      border-top: 1px solid rgb(0 0 0 / 8%);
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
    }

    .botao-secao::after {
      display: none;
    }

    .rótulo-secao {
      display: block;
      font-size: 0.6875rem;
      line-height: 1rem;
    }

    @media (prefers-color-scheme: dark) {
      .navegacao {
        background: #111;
        border-top-color: rgb(255 255 255 / 8%);
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .indicador-secao,
    .botao-secao,
    .botao-secao :global(svg),
    .botao-secao::after {
      transition: none;
      animation: none;
    }
  }
</style>
