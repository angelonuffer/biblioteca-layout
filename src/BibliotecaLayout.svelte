<script lang="ts">
  import '@fontsource-variable/inter';
  import { onMount } from 'svelte';
  import type { Component } from 'svelte';
  import ArrowLeftIcon from 'phosphor-svelte/lib/ArrowLeftIcon';
  import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
  import BarraNavegação from './BarraNavegação.svelte';
  import Lista from './Lista.svelte';
  import Item from './Item.svelte';

  let {
    título = '',
    seções = [],
    seçãoSelecionada = '',
    corPrimária = '#6366f1',
    login = $bindable(null)
  }: {
    título?: string;
    seções?: {
      título: string;
      rota?: string;
      ícone: Component;
      campos?: {
        rótulo: string;
        campo: string;
        tipo?: string;
      }[];
      itens?: {
        título?: string;
        [key: string]: unknown;
      }[];
    }[];
    seçãoSelecionada?: string;
    corPrimária?: string;
    login?: {
      nome: string;
      foto?: string;
      rota?: string;
    } | null;
  } = $props();

  let índiceSelecionado = $derived(
    Math.max(seções.findIndex((seção) => seção.título === seçãoSelecionada), 0)
  );
  let direçãoSeção = $state<'próxima' | 'anterior'>('próxima');
  let índiceItemSelecionado = $state<number | null>(null);
  let termoBusca = $state('');
  let perfilAtivo = $state(false);

  let itemSelecionado = $derived(
    índiceItemSelecionado === null
      ? null
      : seções[índiceSelecionado]?.itens?.[índiceItemSelecionado] ?? null
  );

  function normalizarRota(rota: string) {
    try {
      return decodeURIComponent(rota).replace(/^\/+|\/+$/g, '');
    } catch {
      return rota.replace(/^\/+|\/+$/g, '');
    }
  }

  function atualizarPelaUrl() {
    termoBusca = '';
    const rotaAtual = normalizarRota(window.location.pathname);
    if (login?.rota && normalizarRota(login.rota) === rotaAtual) {
      perfilAtivo = true;
      seçãoSelecionada = '';
      índiceItemSelecionado = null;
      return;
    }

    perfilAtivo = false;
    const seção = seções.find((item) =>
      item.rota && normalizarRota(item.rota) === rotaAtual
    );

    if (seção) {
      seçãoSelecionada = seção.título;
      índiceItemSelecionado = null;
      return;
    }

    const seçãoConfigurada =
      seções.find((item) => item.título === seçãoSelecionada) ??
      seções[0];
    if (seçãoConfigurada) {
      seçãoSelecionada = seçãoConfigurada.título;
      índiceItemSelecionado = null;
      if (seçãoConfigurada.rota) {
        window.history.replaceState(
          null,
          '',
          `/${seçãoConfigurada.rota.replace(/^\/+|\/+$/g, '')}`
        );
      }
    }
  }

  onMount(() => {
    atualizarPelaUrl();
    window.addEventListener('popstate', atualizarPelaUrl);

    return () => window.removeEventListener('popstate', atualizarPelaUrl);
  });

  function selecionarSeção(títuloSeção: string, novoÍndice: number) {
    perfilAtivo = false;
    termoBusca = '';
    const índiceAnterior = Math.max(
      seções.findIndex((seção) => seção.título === seçãoSelecionada),
      0
    );
    direçãoSeção = novoÍndice >= índiceAnterior ? 'próxima' : 'anterior';
    seçãoSelecionada = títuloSeção;
    índiceItemSelecionado = null;

    const seção = seções[novoÍndice];
    if (seção?.rota) {
      const rota = `/${seção.rota.replace(/^\/+|\/+$/g, '')}`;
      if (normalizarRota(window.location.pathname) !== normalizarRota(rota)) {
        window.history.pushState({ seção: seção.rota }, '', rota);
      }
    }
  }

  function selecionarPerfil() {
    perfilAtivo = true;
    seçãoSelecionada = '';
    índiceItemSelecionado = null;
    termoBusca = '';
    if (login?.rota) {
      const rota = `/${login.rota.replace(/^\/+|\/+$/g, '')}`;
      if (normalizarRota(window.location.pathname) !== normalizarRota(rota)) {
        window.history.pushState({ perfil: true }, '', rota);
      }
    }
  }

  function deslogar() {
    login = null;
    perfilAtivo = false;
    const seção = seções.find((item) => item.título === seçãoSelecionada) ?? seções[0];
    if (seção?.rota) {
      window.history.pushState({ seção: seção.rota }, '', `/${seção.rota.replace(/^\/+|\/+$/g, '')}`);
    }
  }

  function voltarParaLista() {
    índiceItemSelecionado = null;
  }

  function navegarPorArrasto(direção: 'próxima' | 'anterior') {
    const novoÍndice =
      direção === 'próxima'
        ? Math.min(índiceSelecionado + 1, seções.length - 1)
        : Math.max(índiceSelecionado - 1, 0);

    if (novoÍndice === índiceSelecionado) return false;

    const seção = seções[novoÍndice];
    if (!seção) return false;

    selecionarSeção(seção.título, novoÍndice);
    return true;
  }

</script>

<main style={`--cor-primaria: ${corPrimária}`}>
  <header class="barra-titulo" class:detalhe-ativo={índiceItemSelecionado !== null}>
    {#if índiceItemSelecionado !== null}
      <button type="button" class="botao-voltar" onclick={voltarParaLista} aria-label="Voltar">
        <ArrowLeftIcon size={22} weight="bold" />
      </button>
    {/if}
    {#if título}
      <h1>{título}</h1>
    {/if}
    {#if login}
      <button type="button" class="login-mobile" aria-label={`Login: ${login.nome}`} onclick={selecionarPerfil}>
        {#if login.foto}
          <img src={login.foto} alt="" />
        {/if}
        <span>{login.nome}</span>
      </button>
    {/if}
  </header>

  <div class="conteudo">
    <BarraNavegação
      {seções}
      bind:seçãoSelecionada
      {corPrimária}
      {login}
      {perfilAtivo}
      aoSelecionar={selecionarSeção}
      aoSelecionarPerfil={selecionarPerfil}
    />
    {#key seçãoSelecionada}
      <Lista
        itens={seções[índiceSelecionado]?.itens ?? []}
        campos={seções[índiceSelecionado]?.campos ?? []}
        bind:índiceSelecionado={índiceItemSelecionado}
        bind:termoBusca
        {direçãoSeção}
        aoNavegarSeção={navegarPorArrasto}
        {corPrimária}
        perfil={perfilAtivo ? login : null}
        aoDeslogar={deslogar}
      />
    {/key}
    <div class="busca-mobile" class:detalhe-ativo={índiceItemSelecionado !== null}>
      <MagnifyingGlassIcon size={18} weight="bold" aria-hidden="true" />
      <input
        type="search"
        placeholder="Buscar"
        aria-label="Buscar na lista"
        bind:value={termoBusca}
      />
    </div>
    <Item
      item={itemSelecionado}
      campos={seções[índiceSelecionado]?.campos ?? []}
      ativo={índiceItemSelecionado !== null}
      {corPrimária}
    />
  </div>
</main>

<style lang="scss">
  :global(html),
  :global(body),
  :global(#app) {
    width: 100%;
    height: 100%;
    margin: 0;
    overflow: hidden;
  }

  :global(body) {
    background-color: #eee;
  }

  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark;
    }

    :global(body) {
      background-color: #111;
    }

  }

  main {
    width: calc(100% - 16px);
    height: calc(100% - 16px);
    margin: 8px;
    display: flex;
    flex-direction: column;
    font-family: "Inter Variable", "Inter", Arial, Helvetica, sans-serif;
    gap: 8px;
  }

  .barra-titulo {
    flex: 0 0 auto;
    position: relative;
  }

  .login-mobile {
    display: none;
  }

  @media (min-width: 701px) {
    .barra-titulo .login-mobile {
      display: none !important;
    }
  }

  h1 {
    margin: 0;
    padding: 0.5rem 0;
    font-family: inherit;
    font-size: 2rem;
    font-weight: 600;
  }

  .conteudo {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: row;
    gap: 8px;
  }

  .botao-voltar {
    display: none;
  }

  .busca-mobile {
    display: none;
  }

  @media (max-width: 700px) {
    main {
      width: 100%;
      height: 100%;
      margin: 0;
      gap: 0;
      padding-bottom: calc(122px + env(safe-area-inset-bottom));
      box-sizing: border-box;
    }

    .barra-titulo {
      padding: 8px 12px 4px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    h1 {
      font-size: 1.25rem;
      flex: 1 1 auto;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .barra-titulo .login-mobile {
      position: static;
      min-width: 40px;
      min-height: 40px;
      margin: 0;
      margin-left: auto;
      padding: 4px;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: inherit;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .barra-titulo .login-mobile img {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      object-fit: cover;
    }

    .barra-titulo .login-mobile span {
      display: none;
    }

    .barra-titulo .botao-voltar {
      display: none;
      width: 40px;
      min-height: 40px;
      flex: 0 0 40px;
      align-items: center;
      justify-content: center;
      margin: 0;
      padding: 0;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }

    .barra-titulo.detalhe-ativo .botao-voltar {
      display: inline-flex;
    }

    .conteudo {
      gap: 0;
      min-height: 0;
    }

    .busca-mobile {
      position: fixed;
      left: 0;
      right: 0;
      bottom: calc(64px + env(safe-area-inset-bottom));
      z-index: 21;
      display: block;
      padding: 8px 12px;
      box-sizing: border-box;
      background: #eee;
      border-top: 1px solid rgb(0 0 0 / 8%);
    }

    .busca-mobile :global(svg) {
      position: absolute;
      z-index: 1;
      top: 50%;
      left: 22px;
      transform: translateY(-50%);
      pointer-events: none;
    }

    .busca-mobile input {
      box-sizing: border-box;
      width: 100%;
      min-height: 42px;
      border: 0;
      border-radius: 8px;
      padding: 8px 10px 8px 36px;
      background-color: rgb(255 255 255 / 55%);
      color: inherit;
      font: inherit;
    }

    .busca-mobile input:focus,
    .busca-mobile input:focus-visible {
      outline: 2px solid var(--cor-primaria);
      outline-offset: 0;
    }

    .busca-mobile.detalhe-ativo {
      display: none;
    }

    @media (prefers-color-scheme: dark) {
      .busca-mobile {
        background: #111;
        border-top-color: rgb(255 255 255 / 8%);
      }

      .busca-mobile input {
        background-color: rgb(255 255 255 / 8%);
      }
    }

  }
</style>
