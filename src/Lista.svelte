<script lang="ts">
  import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
  import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
  import FloppyDiskIcon from 'phosphor-svelte/lib/FloppyDiskIcon';
  import SignOutIcon from 'phosphor-svelte/lib/SignOutIcon';
  import XIcon from 'phosphor-svelte/lib/XIcon';
  import Tooltip from './Tooltip.svelte';
  import Botão from './Botão.svelte';
  import type { Campo } from './Campo.svelte';

  let {
    itens = [],
    campos = [],
    índiceSelecionado = $bindable<number | null>(null),
    termoBusca = $bindable(''),
    direçãoSeção = 'próxima',
    aoNavegarSeção = () => false,
    corPrimária = '#6366f1',
    perfil = null,
    aoDeslogar = () => {},
    aoEditarPerfil = () => {}
  }: {
    itens?: {
      título?: string;
      [key: string]: unknown;
    }[];
    campos?: Campo[];
    índiceSelecionado?: number | null;
    termoBusca?: string;
    direçãoSeção?: 'próxima' | 'anterior';
    aoNavegarSeção?: (direção: 'próxima' | 'anterior') => boolean;
    corPrimária?: string;
    perfil?: {
      nome: string;
      foto?: string;
    } | null;
    aoDeslogar?: () => void;
    aoEditarPerfil?: (perfil: { nome: string; foto?: string }) => void | Promise<void>;
  } = $props();

  let editandoPerfil = $state(false);
  let nomePerfil = $state('');
  let fotoPerfil = $state<string | undefined>(undefined);

  let deslocamentoArrasto = $state(0);
  let arrastando = $state(false);
  let transicionando = $state(false);
  let impedirClique = $state(false);
  let inícioX = 0;
  let inícioY = 0;
  let últimoX = 0;
  let últimoTempo = 0;
  let velocidadeX = 0;
  let larguraLista = 0;

  function iniciarArrasto(evento: PointerEvent) {
    if (evento.pointerType === 'mouse') return;
    if (!window.matchMedia('(max-width: 700px)').matches) return;

    inícioX = evento.clientX;
    inícioY = evento.clientY;
    últimoX = evento.clientX;
    últimoTempo = performance.now();
    velocidadeX = 0;
    deslocamentoArrasto = 0;
    arrastando = false;
    transicionando = false;
    larguraLista = (evento.currentTarget as HTMLElement).clientWidth;
  }

  function moverArrasto(evento: PointerEvent) {
    if (evento.pointerType === 'mouse') return;

    const deslocamentoX = evento.clientX - inícioX;
    const deslocamentoY = evento.clientY - inícioY;

    if (!arrastando) {
      if (Math.abs(deslocamentoX) < 8) return;
      if (Math.abs(deslocamentoX) <= Math.abs(deslocamentoY)) return;
      arrastando = true;
      try {
        (evento.currentTarget as HTMLElement).setPointerCapture(evento.pointerId);
      } catch {
        // Some browsers do not expose pointer capture for synthetic touch events.
      }
    }

    evento.preventDefault();
    const agora = performance.now();
    const tempoDecorrido = Math.max(agora - últimoTempo, 1);
    velocidadeX = (evento.clientX - últimoX) / tempoDecorrido;
    últimoX = evento.clientX;
    últimoTempo = agora;

    const resistência = 0.72;
    deslocamentoArrasto = deslocamentoX * resistência;
  }

  function finalizarArrasto(evento: PointerEvent) {
    if (evento.pointerType === 'mouse') return;
    if (!arrastando) {
      inícioX = 0;
      inícioY = 0;
      return;
    }

    const limite = Math.min(96, larguraLista * 0.22);
    const deslocamentoReal = evento.clientX - inícioX;
    const gestoParaPróxima =
      deslocamentoReal < -limite || (deslocamentoReal < 0 && velocidadeX < -0.45);
    const gestoParaAnterior =
      deslocamentoReal > limite || (deslocamentoReal > 0 && velocidadeX > 0.45);
    const direção =
      gestoParaPróxima
        ? 'próxima'
        : gestoParaAnterior
          ? 'anterior'
          : null;

    impedirClique = true;
    arrastando = false;
    transicionando = true;

    if (direção === 'próxima') {
      deslocamentoArrasto = -larguraLista;
    } else if (direção === 'anterior') {
      deslocamentoArrasto = larguraLista;
    } else {
      deslocamentoArrasto = 0;
    }

    inícioX = 0;
    inícioY = 0;

    if (direção) {
      window.setTimeout(() => {
        const navegou = aoNavegarSeção(direção);
        if (navegou) {
          transicionando = false;
          deslocamentoArrasto = 0;
        } else {
          deslocamentoArrasto = 0;
          window.setTimeout(() => {
            transicionando = false;
            impedirClique = false;
          }, 260);
        }
      }, 260);
    } else {
      window.setTimeout(() => {
        transicionando = false;
        impedirClique = false;
      }, 260);
    }

    if (direção) window.setTimeout(() => {
      impedirClique = false;
    }, 300);
  }

  function cancelarArrasto() {
    arrastando = false;
    transicionando = true;
    deslocamentoArrasto = 0;
    inícioX = 0;
    inícioY = 0;
    window.setTimeout(() => {
      transicionando = false;
    }, 260);
  }

  function selecionarItem(indice: number) {
    if (impedirClique) return;
    índiceSelecionado = indice;
  }

  function normalizarTexto(valor: unknown) {
    return String(valor ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  function formatarValor(valor: unknown) {
    if (valor === null || valor === undefined || valor === '') return '';
    if (typeof valor === 'boolean') return valor ? 'Sim' : 'Não';
    return String(valor);
  }

  function camposCorrespondentes(item: { [key: string]: unknown }, busca: string) {
    if (!busca) return [];
    if (normalizarTexto(item.título).includes(busca)) return [];

    const camposConfigurados = campos
      .filter((campo) => campo.campo !== 'título')
      .filter((campo) => {
        const valor = formatarValor(item[campo.campo]);
        return normalizarTexto(valor).includes(busca);
      })
      .map((campo) => ({
        rótulo: campo.rótulo,
        valor: formatarValor(item[campo.campo]),
      }));

    if (camposConfigurados.length > 0) return camposConfigurados;

    return Object.entries(item)
      .filter(([chave, valor]) => {
        if (chave === 'título') return false;
        return normalizarTexto(valor).includes(busca);
      })
      .map(([chave, valor]) => ({
        rótulo: chave,
        valor: formatarValor(valor),
      }));
  }

  let itensFiltrados = $derived(
    itens
      .map((item, índice) => ({ item, índice }))
      .filter(({ item }) => {
        const busca = normalizarTexto(termoBusca).trim();
        if (!busca) return true;

        return Object.values(item).some((valor) =>
          normalizarTexto(valor).includes(busca)
        );
      })
  );

  function atualizarBusca(valor: string) {
    termoBusca = valor;
    índiceSelecionado = null;
  }

  function iniciarEdiçãoPerfil() {
    nomePerfil = perfil?.nome ?? '';
    fotoPerfil = perfil?.foto;
    editandoPerfil = true;
  }

  function cancelarEdiçãoPerfil() {
    nomePerfil = perfil?.nome ?? '';
    fotoPerfil = perfil?.foto;
    editandoPerfil = false;
  }

  async function salvarEdiçãoPerfil() {
    const nome = nomePerfil.trim();
    if (!nome) return;

    if (perfil) {
      perfil.nome = nome;
      perfil.foto = fotoPerfil;
    }

    await aoEditarPerfil({ nome, foto: fotoPerfil });
    editandoPerfil = false;
  }

  function selecionarFotoPerfil(evento: Event) {
    const entrada = evento.currentTarget as HTMLInputElement;
    const arquivo = entrada.files?.[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = () => {
      fotoPerfil = typeof leitor.result === 'string' ? leitor.result : undefined;
    };
    leitor.readAsDataURL(arquivo);
  }
</script>

<section
  class="lista"
  aria-label="Lista"
  class:detalhe-ativo={índiceSelecionado !== null}
  class:direção-próxima={direçãoSeção === 'próxima'}
  class:direção-anterior={direçãoSeção === 'anterior'}
  class:perfil-ativo={perfil !== null}
  class:arrastando
  class:transicionando
  style={`--deslocamento-arrasto: ${deslocamentoArrasto}px; --cor-primaria: ${corPrimária}`}
  onpointerdown={iniciarArrasto}
  onpointermove={moverArrasto}
  onpointerup={finalizarArrasto}
  onpointercancel={cancelarArrasto}
>
  {#if perfil}
    <div class="perfil-completo">
      <div class="linha-editar">
        {#if !editandoPerfil}
          <div class="ações-perfil">
            <Tooltip texto="Deslogar" posicao="abaixo">
              {#snippet crianças()}
                <Botão variante="secundário" ícone aria-label="Deslogar" onclick={aoDeslogar}>
                  {#snippet crianças()}
                    <SignOutIcon size={20} weight="bold" aria-hidden="true" />
                  {/snippet}
                </Botão>
              {/snippet}
            </Tooltip>
          </div>
        {/if}
        {#if editandoPerfil}
          <div class="ações-editar">
            <Tooltip texto="Cancelar" posicao="abaixo">
              {#snippet crianças()}
                <Botão variante="secundário" ícone aria-label="Cancelar" onclick={cancelarEdiçãoPerfil}>
                  {#snippet crianças()}
                    <XIcon size={18} weight="bold" aria-hidden="true" />
                  {/snippet}
                </Botão>
              {/snippet}
            </Tooltip>
            <Tooltip texto="Salvar" posicao="abaixo">
              {#snippet crianças()}
                <Botão variante="primário" ícone tipo="submit" forma="form-edição-perfil" aria-label="Salvar">
                  {#snippet crianças()}
                    <FloppyDiskIcon size={18} weight="bold" aria-hidden="true" />
                  {/snippet}
                </Botão>
              {/snippet}
            </Tooltip>
          </div>
        {:else}
          <Tooltip texto="Editar perfil" posicao="abaixo">
            {#snippet crianças()}
              <Botão
                variante="secundário"
                ícone
                aria-label="Editar perfil"
                onclick={iniciarEdiçãoPerfil}
              >
                {#snippet crianças()}
                  <PencilSimpleIcon size={20} weight="bold" aria-hidden="true" />
                {/snippet}
              </Botão>
            {/snippet}
          </Tooltip>
        {/if}
      </div>
      <div class="perfil">
        {#if editandoPerfil}
          <form id="form-edição-perfil" class="edição-perfil" onsubmit={(evento) => {
            evento.preventDefault();
            salvarEdiçãoPerfil();
          }}>
            <label class="foto-perfil">
              {#if fotoPerfil}
                <img src={fotoPerfil} alt={`Foto de ${nomePerfil}`} />
              {:else}
                <span class="foto-vazia" aria-hidden="true"></span>
              {/if}
              <span>Alterar foto</span>
              <input
                type="file"
                accept="image/*"
                aria-label="Foto do perfil"
                onchange={selecionarFotoPerfil}
              />
            </label>
            <label class="nome-perfil">
              <span>Nome</span>
              <input
                type="text"
                aria-label="Nome do perfil"
                bind:value={nomePerfil}
              />
            </label>
          </form>
        {:else}
          {#if perfil.foto}
            <img src={perfil.foto} alt={`Foto de ${perfil.nome}`} />
          {/if}
          <h2>{perfil.nome}</h2>
        {/if}
      </div>
    </div>
  {:else if itensFiltrados.length > 0}
    {#each itensFiltrados as resultado, posição}
      {@const item = resultado.item}
      {@const índice = resultado.índice}
      <button
        type="button"
        class="item-lista"
        class:selecionado={índiceSelecionado === índice}
        onclick={() => selecionarItem(índice)}
        aria-current={índiceSelecionado === índice ? 'true' : undefined}
        style={`--ordem-item: ${posição}`}
      >
        {#if item.título}
          <h2>{item.título}</h2>
        {/if}
        {#each camposCorrespondentes(item, normalizarTexto(termoBusca).trim()) as campoCorrespondente}
          <p class="campo-resultado">{campoCorrespondente.rótulo}: {campoCorrespondente.valor}</p>
        {/each}
      </button>
    {/each}
  {:else}
    <p class="sem-resultados">Nenhum resultado encontrado</p>
  {/if}

  <div class="busca">
    <MagnifyingGlassIcon
      size={18}
      weight="bold"
      aria-hidden="true"
    />
    <input
      type="search"
      placeholder="Buscar"
      aria-label="Buscar na lista"
      value={termoBusca}
      onpointerdown={(evento) => evento.stopPropagation()}
      oninput={(evento) => atualizarBusca(evento.currentTarget.value)}
    />
  </div>
</section>

<style lang="scss">
  .lista {
    flex: 0 0 30rem;
    min-width: 0;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    overflow-y: auto;
    background-color: var(--cor-superficie);
  }

  .lista.perfil-ativo {
    overflow: visible;
  }

  .busca {
    position: relative;
    flex: 0 0 auto;
    order: -1;
  }

  .busca :global(svg) {
    position: absolute;
    z-index: 1;
    top: 50%;
    left: 10px;
    transform: translateY(-50%);
    pointer-events: none;
  }

  .busca input {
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

  .busca input:focus,
  .busca input:focus-visible {
    outline: 2px solid var(--cor-primaria);
    outline-offset: 0;
  }

  .perfil-ativo .busca {
    display: none;
  }

  .perfil-completo {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .linha-editar {
    flex: 0 0 auto;
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    gap: 8px;
  }

  .ações-editar {
    display: flex;
    gap: 8px;
  }

  .perfil {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  .perfil img {
    width: 96px;
    height: 96px;
    border-radius: 50%;
    object-fit: cover;
  }

  .perfil h2 {
    margin: 0;
  }

  .edição-perfil {
    width: min(280px, 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .foto-perfil,
  .nome-perfil {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .foto-perfil {
    cursor: pointer;
  }

  .foto-perfil input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }

  .foto-vazia {
    width: 96px;
    height: 96px;
    border-radius: 50%;
    background: var(--cor-superficie-secundaria);
  }

  .nome-perfil {
    width: 100%;
  }

  .nome-perfil span {
    align-self: flex-start;
    font-size: 0.875rem;
    font-weight: 600;
  }

  .nome-perfil input {
    box-sizing: border-box;
    width: 100%;
    min-height: 42px;
    border: 0;
    border-radius: 8px;
    padding: 8px 10px;
    background: var(--cor-superficie-fraca);
    color: inherit;
    font: inherit;
  }

  .nome-perfil input:focus-visible {
    outline: 2px solid var(--cor-primaria);
  }

  .ações-perfil {
    display: flex;
    gap: 8px;
  }

  .sem-resultados {
    margin: 8px;
    color: var(--cor-texto-secundario);
    font-size: 0.875rem;
  }

  .item-lista {
    flex: 0 0 auto;
    min-height: 3rem;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    padding: 6px 8px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    cursor: pointer;
    user-select: none;
    transition:
      background-color 160ms ease,
      transform 160ms ease;
  }

  .item-lista:hover,
  .item-lista.selecionado {
    background-color: var(--cor-superficie-secundaria);
  }

  .item-lista:hover {
    transform: translateX(3px);
  }

  .item-lista h2 {
    min-width: 0;
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.35;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .campo-resultado {
    min-width: 0;
    margin: 2px 0 0;
    color: var(--cor-texto-secundario-forte);
    font-size: 0.875rem;
    line-height: 1.35;
  }

  @keyframes chegar-de-baixo {
    from {
      opacity: 0;
      transform: translateY(18px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes chegar-de-cima {
    from {
      opacity: 0;
      transform: translateY(-18px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .lista.direção-próxima .item-lista {
    animation: chegar-de-baixo 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
    animation-delay: calc(var(--ordem-item) * 35ms);
  }

  .lista.direção-anterior .item-lista {
    animation: chegar-de-cima 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
    animation-delay: calc(var(--ordem-item) * 35ms);
  }

  @media (max-width: 700px) {
    .lista.direção-próxima .item-lista,
    .lista.direção-anterior .item-lista {
      animation: none;
    }

    @keyframes entrar-seção-próxima {
      from {
        opacity: 0;
        transform: translateX(24px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @keyframes entrar-seção-anterior {
      from {
        opacity: 0;
        transform: translateX(-24px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    .lista {
      flex: 1 1 auto;
      width: 100%;
      border-radius: 0;
      padding: 8px 12px;
      box-sizing: border-box;
      background: transparent;
      touch-action: pan-y;
    }

    .busca {
      display: none;
    }

    .lista.direção-próxima {
      animation: entrar-seção-próxima 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .lista.direção-anterior {
      animation: entrar-seção-anterior 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .lista.arrastando {
      animation: none;
      transform: translateX(var(--deslocamento-arrasto));
    }

    .lista.transicionando {
      animation: none;
      transition: transform 260ms cubic-bezier(0.22, 0.61, 0.36, 1);
      transform: translateX(var(--deslocamento-arrasto));
    }

    .lista.detalhe-ativo {
      display: none;
    }

    .item-lista {
      min-height: 56px;
      border-bottom: 1px solid var(--cor-borda-fraca);
      border-radius: 0;
    }

    .item-lista:hover {
      transform: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .item-lista,
      .lista {
        transition: none;
        animation: none;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .item-lista,
    .lista {
      transition: none;
      animation: none;
    }
  }
</style>
