<script module lang="ts">
  export type Campo = {
    rótulo: string;
    campo: string;
    tipo: 'texto' | 'número' | 'data' | 'lógico';
    valor?: unknown;
    editando?: boolean;
    editável?: boolean;
  };
</script>

<script lang="ts">
  let {
    rótulo,
    campo,
    tipo,
    valor = $bindable(),
    editando = false,
    editável = true,
  }: Campo = $props();

  function tipoInput(tipo: Campo['tipo']) {
    if (tipo === 'número') {
      return 'number';
    }

    if (tipo === 'data') {
      return 'date';
    }

    if (tipo === 'texto') {
      return 'text';
    }

    throw new Error(`Tipo de campo incompatível: ${tipo}`);
  }

  function atualizarValor(novoValor: string | boolean) {
    valor = tipo === 'número'
      ? novoValor === '' || typeof novoValor === 'boolean'
        ? null
        : Number(novoValor)
      : tipo === 'data'
        ? novoValor === '' || typeof novoValor === 'boolean'
          ? null
          : novoValor
      : tipo === 'lógico'
        ? Boolean(novoValor)
        : novoValor;
  }
</script>

{#if editando && editável}
  <label class:campo-lógico={tipo === 'lógico'}>
    <span>{rótulo}</span>
    {#if tipo === 'lógico'}
      <span class="switch">
        <input
          type="checkbox"
          role="switch"
          aria-label={rótulo}
          checked={Boolean(valor)}
          onchange={(event) => atualizarValor(event.currentTarget.checked)}
        />
        <span class="switch-trilha" aria-hidden="true">
          <span class="switch-pino"></span>
        </span>
      </span>
    {:else}
      <input
        type={tipoInput(tipo)}
        aria-label={rótulo}
        value={valor ?? ''}
        oninput={(event) => atualizarValor(event.currentTarget.value)}
      />
    {/if}
  </label>
{:else}
  <div class:campo-lógico={tipo === 'lógico'}>
    <dt>{rótulo}</dt>
    {#if tipo === 'lógico'}
      <dd>{valor ? 'Sim' : 'Não'}</dd>
    {:else}
      <dd>{valor ?? '—'}</dd>
    {/if}
  </div>
{/if}

<style lang="scss">
  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  label span {
    font-size: 0.875rem;
    font-weight: 600;
  }

  label.campo-lógico {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  div {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  dt {
    font-size: 0.875rem;
    font-weight: 600;
  }

  dd {
    min-height: 42px;
    margin: 0;
    box-sizing: border-box;
    border-radius: 8px;
    padding: 10px;
    background-color: var(--cor-campo);
  }

  div.campo-lógico {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  div.campo-lógico dd {
    min-height: 0;
    padding: 0;
    background: transparent;
  }

  input {
    box-sizing: border-box;
    width: 100%;
    min-height: 42px;
    border-width: 0;
    border-radius: 8px;
    padding: 8px 10px;
    font: inherit;
    background-color: var(--cor-superficie);
  }

  input:focus,
  input:focus-visible {
    border: 2px solid var(--cor-primaria);
    outline: none;
  }

  .switch {
    position: relative;
    display: inline-block;
    width: 44px;
    height: 24px;
  }

  .switch input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }

  .switch-trilha {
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

  .switch-pino {
    display: block;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background-color: var(--cor-switch-pino);
    box-shadow: 0 1px 3px var(--cor-sombra-forte);
    transition: transform 160ms ease;
  }

  .switch input:checked + .switch-trilha {
    background-color: var(--cor-primaria);
  }

  .switch input:checked + .switch-trilha .switch-pino {
    transform: translateX(20px);
  }

  .switch input:focus-visible + .switch-trilha {
    outline: 2px solid var(--cor-primaria);
    outline-offset: 2px;
  }
</style>
