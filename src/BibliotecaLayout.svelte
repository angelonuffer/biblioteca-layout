<script lang="ts">
  import '@fontsource-variable/inter';
  import './tema-claro.scss';
  import './tema-escuro.scss';
  import { onMount } from 'svelte';
  import type { Component } from 'svelte';
  import ArrowLeftIcon from 'phosphor-svelte/lib/ArrowLeftIcon';
  import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
  import BarraNavegação from './BarraNavegação.svelte';
  import Lista from './Lista.svelte';
  import Item from './Item.svelte';
  import Botão from './Botão.svelte';
  import type { Campo } from './Campo.svelte';

  type ItemColeção = {
    título?: string;
    [key: string]: unknown;
  };

  type Seção = {
    título: string;
    rota?: string;
    ícone: Component;
    campos?: Campo[];
    itens?: ItemColeção[];
  };

  type Usuário = {
    nome: string;
    foto?: string;
  };

  type Opção = {
    rótulo: string;
    ação: (aplicativo: unknown) => unknown | Promise<unknown>;
  };

  type Login = {
    rota?: string;
    usuário?: Usuário | null;
    apresentação?: Component;
    opções?: Opção[];
    editarPerfil?: (aplicativo: unknown) => unknown | Promise<unknown>;
  };

  let {
    título = $bindable(''),
    seções = $bindable([]),
    corPrimária = $bindable('#6366f1'),
    login = $bindable(null),
    logout = $bindable(undefined),
    editarPerfil = $bindable(undefined)
  }: {
    título: string;
    seções?: Seção[];
    corPrimária?: string;
    login?: Login | null;
    logout?: (aplicativo: unknown) => Promise<unknown>;
    editarPerfil?: (aplicativo: unknown) => unknown | Promise<unknown>;
  } = $props();

  let seçãoSelecionada = $state('');
  let configuraçãoLogin = $derived(login);
  let usuário = $state<Usuário | null>(null);
  let opções = $derived(configuraçãoLogin?.opções ?? []);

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
    if (usuário && configuraçãoLogin?.rota && normalizarRota(configuraçãoLogin.rota) === rotaAtual) {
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
    usuário = configuraçãoLogin?.usuário ?? null;
    seçãoSelecionada = seções[0]?.título ?? '';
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
    if (configuraçãoLogin?.rota) {
      const rota = `/${configuraçãoLogin.rota.replace(/^\/+|\/+$/g, '')}`;
      if (normalizarRota(window.location.pathname) !== normalizarRota(rota)) {
        window.history.pushState({ perfil: true }, '', rota);
      }
    }
  }

  async function deslogar() {
    if (logout) {
      const novaConfiguração = await logout({
        título,
        seções,
        corPrimária,
        login: configuraçãoLogin,
        logout,
      });
      if (novaConfiguração && typeof novaConfiguração === 'object') {
        const configurado = novaConfiguração as {
          título?: string;
          seções?: Seção[];
          corPrimária?: string;
          login?: Login | null;
          logout?: (aplicativo: unknown) => Promise<unknown>;
        };
        if ('título' in configurado) título = configurado.título ?? '';
        if ('seções' in configurado) seções = configurado.seções ?? [];
        if ('corPrimária' in configurado) corPrimária = configurado.corPrimária ?? '#6366f1';
        if ('login' in configurado) login = configurado.login ?? null;
        if ('logout' in configurado) logout = configurado.logout;
      }

    } else {
      login = configuraçãoLogin
        ? { ...configuraçãoLogin, usuário: null }
        : null;
    }

    usuário = configuraçãoLogin?.usuário ?? null;
    perfilAtivo = false;

    if (!usuário) {
      seçãoSelecionada = seções[0]?.título ?? '';
      índiceItemSelecionado = null;
      atualizarPelaUrl();
    } else {
      atualizarPelaUrl();
    }
  }

  async function editarPerfilDoUsuário(perfilEditado?: { nome: string; foto?: string }) {
    const ação = editarPerfil ?? configuraçãoLogin?.editarPerfil;

    if (perfilEditado) {
      login = configuraçãoLogin
        ? {
            ...configuraçãoLogin,
            usuário: {
              nome: perfilEditado.nome,
              ...(perfilEditado.foto ? { foto: perfilEditado.foto } : {}),
            },
          }
        : null;
      configuraçãoLogin = login;
    }

    if (ação) {
      const loginEditado = perfilEditado && configuraçãoLogin
        ? {
            ...configuraçãoLogin,
            usuário: {
              nome: perfilEditado.nome,
              ...(perfilEditado.foto ? { foto: perfilEditado.foto } : {}),
            },
          }
        : configuraçãoLogin;
      const novaConfiguração = await ação({
        título,
        seções,
        seçãoSelecionada,
        corPrimária,
        login: loginEditado,
        logout,
        editarPerfil: ação,
      });

      if (novaConfiguração && typeof novaConfiguração === 'object') {
        const configurado = novaConfiguração as {
          título?: string;
          seções?: Seção[];
          corPrimária?: string;
          login?: Login | null;
          logout?: (aplicativo: unknown) => Promise<unknown>;
          editarPerfil?: (aplicativo: unknown) => unknown | Promise<unknown>;
        };
        if ('título' in configurado) título = configurado.título ?? '';
        if ('seções' in configurado) seções = configurado.seções ?? [];
        if ('corPrimária' in configurado) corPrimária = configurado.corPrimária ?? '#6366f1';
        if ('login' in configurado) login = configurado.login ?? null;
        if ('logout' in configurado) logout = configurado.logout;
        if ('editarPerfil' in configurado) editarPerfil = configurado.editarPerfil;
      }
    }

    usuário = configuraçãoLogin?.usuário ?? null;
  }

  async function executarOpção(opção: Opção) {
    const resultado = await opção.ação({
      título,
      seções,
      seçãoSelecionada,
      corPrimária,
      login: configuraçãoLogin,
    });

    if (resultado && typeof resultado === 'object' && 'login' in resultado) {
      const novoLogin = (resultado as { login?: unknown }).login;
      if (novoLogin && typeof novoLogin === 'object') {
        const configurado = novoLogin as {
          usuário?: Usuário | null;
        };
        usuário = configurado.usuário ?? null;
      }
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
  {#if usuário}
    <header class="barra-titulo" class:detalhe-ativo={índiceItemSelecionado !== null}>
      {#if índiceItemSelecionado !== null}
        <button type="button" class="botao-voltar" onclick={voltarParaLista} aria-label="Voltar">
          <ArrowLeftIcon size={22} weight="bold" />
        </button>
      {/if}
      {#if título}
        <h1>{título}</h1>
      {/if}
      <button type="button" class="login-mobile" aria-label={`Login: ${usuário.nome}`} onclick={selecionarPerfil}>
        {#if usuário.foto}
          <img src={usuário.foto} alt="" />
        {/if}
        <span>{usuário.nome}</span>
      </button>
    </header>

    <div class="conteudo">
      <BarraNavegação
        {seções}
        bind:seçãoSelecionada
        {corPrimária}
        login={usuário}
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
          perfil={perfilAtivo ? usuário : null}
          aoDeslogar={deslogar}
          aoEditarPerfil={editarPerfilDoUsuário}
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
  {:else}
    <div class="apresentacao-layout">
      <div class="apresentacao-conteudo">
        {#if configuraçãoLogin?.apresentação}
          {@const Apresentação = configuraçãoLogin.apresentação}
          <Apresentação />
        {:else}
          <div class="apresentação-padrão" aria-label="Apresentação"></div>
        {/if}
      </div>
      {#if opções.length > 0}
        <aside class="menu-login" aria-label="Opções">
          {#each opções as opção}
            <Botão variante="secundário" onclick={() => executarOpção(opção)}>
              {#snippet crianças()} {opção.rótulo} {/snippet}
            </Botão>
          {/each}
        </aside>
      {/if}
    </div>
  {/if}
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
    background-color: var(--cor-fundo);
  }

  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark;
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

  .apresentacao-layout {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 30rem;
    gap: 8px;
  }

  .apresentacao-conteudo {
    min-width: 0;
    min-height: 0;
    overflow: auto;
  }

  .menu-login {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: 8px;
    background: var(--cor-superficie);
    min-width: 0;
    box-sizing: border-box;
  }

  .menu-login :global(.botao) {
    width: 100%;
    box-sizing: border-box;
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

    main:has(.apresentacao-layout) {
      padding-bottom: env(safe-area-inset-bottom);
    }

    .apresentacao-layout {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr) auto;
      gap: 0;
    }

    .apresentacao-conteudo {
      margin: 8px;
      overflow-x: hidden;
      overflow-y: auto;
    }

    .menu-login {
      border-radius: 0;
      border-left: 0;
      border-top: 1px solid var(--cor-borda);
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
      background: var(--cor-fundo);
      border-top: 1px solid var(--cor-borda-fraca);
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
      background-color: var(--cor-superficie-fraca);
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

  }
</style>
