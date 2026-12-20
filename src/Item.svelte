<script lang="ts">
  import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
  import FloppyDiskIcon from 'phosphor-svelte/lib/FloppyDiskIcon';
  import XIcon from 'phosphor-svelte/lib/XIcon';
  import type { Campo } from './types';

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
      item[campo.campo] = rascunho[campo.campo];
    }
    editando = false;
  }

  function tipoInput(tipo?: string) {
    if (tipo === 'número' || tipo === 'numero' || tipo === 'number') {
      return 'number';
    }

    if (tipoÉData(tipo)) {
      return 'date';
    }

    if (tipo === 'texto' || !tipo) {
      return 'text';
    }

    return tipo;
  }

  function tipoÉNumérico(tipo?: string) {
    return tipo === 'número' || tipo === 'numero' || tipo === 'number';
  }

  function tipoÉData(tipo?: string) {
    const tipoNormalizado = tipo
      ? tipo.toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
      : '';

    return tipoNormalizado === 'data' || tipoNormalizado === 'date';
  }

  function tipoÉLógico(tipo?: string) {
    const tipoNormalizado = tipo
      ? tipo.toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
      : '';

    return tipoNormalizado === 'lógico'
      || tipoNormalizado === 'logico'
      || tipoNormalizado === 'boolean'
      || tipoNormalizado === 'booleano';
  }

  function atualizarCampo(campo: string, valor: string | boolean, tipo?: string) {
    rascunho = {
      ...rascunho,
      [campo]: tipoÉNumérico(tipo)
        ? valor === '' || typeof valor === 'boolean'
          ? null
          : Number(valor)
        : tipoÉData(tipo)
          ? valor === '' || typeof valor === 'boolean'
            ? null
            : valor
        : tipoÉLógico(tipo)
          ? Boolean(valor)
        : valor
    };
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
        <button type="button" class="botao-secundário" onclick={cancelarEdição}>
          <XIcon size={18} weight="bold" aria-hidden="true" />
          <span>Cancelar</span>
        </button>
        <button type="submit" form="form-item" class="botao-primário">
          <FloppyDiskIcon size={18} weight="bold" aria-hidden="true" />
          <span>Salvar</span>
        </button>
      {:else}
        <button type="button" class="botao-primário botao-editar" onclick={iniciarEdição}>
          <PencilSimpleIcon size={18} weight="bold" aria-hidden="true" />
          <span>Editar item</span>
        </button>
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
            <label class:campo-lógico={tipoÉLógico(campo.tipo)}>
              <span>{campo.rótulo}</span>
              {#if tipoÉLógico(campo.tipo)}
                <span class="switch">
                  <input
                    type="checkbox"
                    role="switch"
                    aria-label={campo.rótulo}
                    checked={Boolean(rascunho[campo.campo])}
                    onchange={(event) => atualizarCampo(
                      campo.campo,
                      event.currentTarget.checked,
                      campo.tipo
                    )}
                  />
                  <span class="switch-trilha" aria-hidden="true">
                    <span class="switch-pino"></span>
                  </span>
                </span>
              {:else}
                <input
                  type={tipoInput(campo.tipo)}
                  aria-label={campo.rótulo}
                  value={rascunho[campo.campo] ?? ''}
                  oninput={(event) => atualizarCampo(
                    campo.campo,
                    event.currentTarget.value,
                    campo.tipo
                  )}
                />
              {/if}
            </label>
          {/each}
        </form>
      {:else}
        <dl>
          {#each campos as campo}
            <div class:campo-lógico={tipoÉLógico(campo.tipo)}>
              <dt>{campo.rótulo}</dt>
              {#if tipoÉLógico(campo.tipo)}
                <dd>{rascunho[campo.campo] ? 'Sim' : 'Não'}</dd>
              {:else}
                <dd>{rascunho[campo.campo] ?? '—'}</dd>
              {/if}
            </div>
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

  .item label {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .item label span {
    font-size: 0.875rem;
    font-weight: 600;
  }

  .item label.campo-lógico {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .item dl {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin: 0 0 16px;
  }

  .item dl div {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .item dt {
    font-size: 0.875rem;
    font-weight: 600;
  }

  .item dd {
    min-height: 42px;
    margin: 0;
    box-sizing: border-box;
    border-radius: 8px;
    padding: 10px;
    background-color: var(--cor-campo);
  }

  .item dl div.campo-lógico {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .item dl div.campo-lógico dd {
    min-height: 0;
    padding: 0;
    background: transparent;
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
    width: auto;
    margin-left: auto;
  }

  .item input {
    box-sizing: border-box;
    width: 100%;
    min-height: 42px;
    border-width: 0px;
    border-radius: 8px;
    padding: 8px 10px;
    font: inherit;
    background-color: var(--cor-superficie);
  }

  .item input:focus,
  .item input:focus-visible {
    border: 2px solid var(--cor-primaria);
    outline: none;
  }

  .item .switch {
    position: relative;
    display: inline-block;
    width: 44px;
    height: 24px;
  }

  .item .switch input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }

  .item .switch-trilha {
    display: block;
    width: 44px;
    height: 24px;
    border-radius: 999px;
    padding: 3px;
    box-sizing: border-box;
    background-color: var(--cor-switch-trilha);
    transition:
      background-color 160ms ease,
      border-color 160ms ease;
  }

  .item .switch-pino {
    display: block;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background-color: var(--cor-switch-pino);
    box-shadow: 0 1px 3px var(--cor-sombra-forte);
    transition: transform 160ms ease;
  }

  .item .switch input:checked + .switch-trilha {
    background-color: var(--cor-primaria);
  }

  .item .switch input:checked + .switch-trilha .switch-pino {
    transform: translateX(20px);
  }

  .item .switch input:focus-visible + .switch-trilha {
    outline: 2px solid var(--cor-primaria);
    outline-offset: 2px;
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
