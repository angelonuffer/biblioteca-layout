<script lang="ts">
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
    campos?: {
      rótulo: string;
      campo: string;
      tipo?: string;
    }[];
    ativo?: boolean;
    corPrimária?: string;
  } = $props();

  function tipoInput(tipo?: string) {
    if (tipo === 'número' || tipo === 'numero' || tipo === 'number') {
      return 'number';
    }

    if (tipo === 'texto' || !tipo) {
      return 'text';
    }

    return tipo;
  }

  function tipoÉNumérico(tipo?: string) {
    return tipo === 'número' || tipo === 'numero' || tipo === 'number';
  }

  function atualizarCampo(campo: string, valor: string, tipo?: string) {
    if (item) {
      item[campo] = tipoÉNumérico(tipo)
        ? valor === ''
          ? null
          : Number(valor)
        : valor;
    }
  }
</script>

<article
  class="item"
  class:detalhe-ativo={ativo}
  style={`--cor-primaria: ${corPrimária}`}
>
  {#if item}
    <form onsubmit={(event) => event.preventDefault()}>
      {#each campos as campo}
        <label>
          <span>{campo.rótulo}</span>
          <input
            type={tipoInput(campo.tipo)}
            value={item[campo.campo] ?? ''}
            oninput={(event) => atualizarCampo(
              campo.campo,
              event.currentTarget.value,
              campo.tipo
            )}
          />
        </label>
      {/each}
    </form>
  {/if}
</article>

<style lang="scss">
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

  .item input {
    box-sizing: border-box;
    width: 100%;
    min-height: 42px;
    border-width: 0px;
    border-radius: 8px;
    padding: 8px 10px;
    font: inherit;
    background-color: #ddd;
  }

  .item input:focus,
  .item input:focus-visible {
    border: 2px solid var(--cor-primaria);
    outline: none;
  }

  @media (prefers-color-scheme: dark) {
    .item input {
      background-color: #222;
    }
  }

  @media (max-width: 700px) {
    .item {
      display: none;
      width: 100%;
      padding: 8px 12px 12px;
      box-sizing: border-box;
      overflow-y: auto;
    }

    .item.detalhe-ativo {
      display: block;
    }
  }
</style>
