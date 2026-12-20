<script lang="ts">
  import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
  import FloppyDiskIcon from 'phosphor-svelte/lib/FloppyDiskIcon';
  import XIcon from 'phosphor-svelte/lib/XIcon';
  import CampoComponent from './Campo.svelte';
  import Tooltip from './Tooltip.svelte';
  import type { Campo } from './Campo.svelte';

  let {
    item = null,
    campos = [],
    ativo = false,
    corPrimária = '#6366f1'
  }: {
    item?: {
      título?: string;
      [key: string]: unknown;
    } | null;
    campos?: Campo[];
    ativo?: boolean;
    corPrimária?: string;
  } = $props();

  let editando = $state(false);
  let rascunho = $state<Record<string, unknown>>({});

  $effect(() => {
    if (!editando) {
      rascunho = item ? { ...item } : {};
    }
  });

  function iniciarEdição() {
    rascunho = item ? { ...item } : {};
    editando = true;
  }

  function cancelarEdição() {
    rascunho = item ? { ...item } : {};
    editando = false;
  }

  function salvarEdição() {
    if (!item) return;

    for (const campo of campos) {
      if (campo.editável !== false) {
        item[campo.campo] = rascunho[campo.campo];
      }
    }
    editando = false;
  }

</script>

<div
  class="detalhe"
  class:detalhe-ativo={ativo}
  style={`--cor-primaria: ${corPrimária}`}
>
  {#if item}
    <div class="ações">
      {#if editando}
        <Tooltip texto="Cancelar" posicao="abaixo">
          {#snippet crianças()}
            <button
              type="button"
              class="botao-secundário botao-ação"
              aria-label="Cancelar"
              onclick={cancelarEdição}
            >
              <XIcon size={18} weight="bold" aria-hidden="true" />
            </button>
          {/snippet}
        </Tooltip>
        <Tooltip texto="Salvar" posicao="abaixo">
          {#snippet crianças()}
            <button
              type="submit"
              form="form-item"
              class="botao-primário botao-ação"
              aria-label="Salvar"
            >
              <FloppyDiskIcon size={18} weight="bold" aria-hidden="true" />
            </button>
          {/snippet}
        </Tooltip>
      {:else}
        <Tooltip texto="Editar item" posicao="abaixo">
          {#snippet crianças()}
            <button
              type="button"
              class="botao-primário botao-editar"
              aria-label="Editar item"
              onclick={iniciarEdição}
            >
              <PencilSimpleIcon size={18} weight="bold" aria-hidden="true" />
            </button>
          {/snippet}
        </Tooltip>
      {/if}
    </div>
  {/if}

  <article
    class="item"
    class:detalhe-ativo={ativo}
  >
    {#if item}
      {#if editando}
        <form
          id="form-item"
          onsubmit={(event) => {
            event.preventDefault();
            salvarEdição();
          }}
        >
          {#each campos as campo}
            <CampoComponent
              {...campo}
              bind:valor={rascunho[campo.campo]}
              editando
            />
          {/each}
        </form>
      {:else}
        <dl>
          {#each campos as campo}
            <CampoComponent
              {...campo}
              bind:valor={rascunho[campo.campo]}
            />
          {/each}
        </dl>
      {/if}
    {/if}
  </article>
</div>

<style lang="scss">
  .detalhe {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .detalhe .ações {
    order: 0;
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-bottom: 8px;
  }

  .detalhe .ações button {
    display: inline-flex;
  }

  .item {
    flex: 1 1 auto;
    min-width: 0;
  }

  .item form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .item dl {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin: 0 0 16px;
  }

  .detalhe button {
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

  .detalhe .botao-primário {
    background: var(--cor-primaria);
    color: var(--cor-texto-contraste);
  }

  .detalhe .botao-secundário {
    background: var(--cor-superficie);
    color: inherit;
  }

  .detalhe .botao-editar {
    position: relative;
    width: 42px;
    padding: 0;
    margin-left: auto;
  }

  .detalhe .botao-ação {
    width: 42px;
    padding: 0;
  }

  @media (max-width: 700px) {
    .detalhe {
      display: none;
      width: 100%;
      padding: 8px 12px 12px;
      box-sizing: border-box;
      overflow-y: auto;
    }

    .detalhe.detalhe-ativo {
      display: flex;
    }
  }
</style>
