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
    if (item) {
      item[campo] = tipoÉNumérico(tipo)
        ? valor === '' || typeof valor === 'boolean'
          ? null
          : Number(valor)
        : tipoÉData(tipo)
          ? valor === '' || typeof valor === 'boolean'
            ? null
            : valor
        : tipoÉLógico(tipo)
          ? Boolean(valor)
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
        <label class:campo-lógico={tipoÉLógico(campo.tipo)}>
          <span>{campo.rótulo}</span>
          {#if tipoÉLógico(campo.tipo)}
            <span class="switch">
              <input
                type="checkbox"
                role="switch"
                checked={Boolean(item[campo.campo])}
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
              value={item[campo.campo] ?? ''}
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

  .item label.campo-lógico {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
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
    background-color: #bbb;
    transition:
      background-color 160ms ease,
      border-color 160ms ease;
  }

  .item .switch-pino {
    display: block;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background-color: #fff;
    box-shadow: 0 1px 3px rgb(0 0 0 / 24%);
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

  @media (prefers-color-scheme: dark) {
    .item input {
      background-color: #222;
    }

    .item .switch-trilha {
      background-color: #555;
    }

    .item .switch input:checked + .switch-trilha {
      background-color: var(--cor-primaria);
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
