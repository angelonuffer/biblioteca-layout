import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Item from '../Item.svelte';

describe('Item', () => {
  it('exibe os campos até iniciar a edição e salva as alterações', async () => {
    const item = {
      título: 'Original',
      ano: 1975,
      lançamento: '1975-10-31',
      favorita: false,
    };

    render(Item, {
      item,
      ativo: true,
      campos: [
        { rótulo: 'Título', campo: 'título', tipo: 'texto' },
        { rótulo: 'Ano', campo: 'ano', tipo: 'número' },
        { rótulo: 'Lançamento', campo: 'lançamento', tipo: 'data' },
        { rótulo: 'Favorita', campo: 'favorita', tipo: 'lógico' },
      ],
    });

    expect(screen.queryByRole('textbox', { name: 'Título' })).not.toBeInTheDocument();
    expect(screen.getByText('Original')).toBeInTheDocument();

    await fireEvent.click(screen.getByRole('button', { name: 'Editar item' }));

    await fireEvent.input(screen.getByRole('textbox', { name: 'Título' }), {
      target: { value: 'Atualizado' },
    });
    await fireEvent.input(screen.getByRole('spinbutton', { name: 'Ano' }), {
      target: { value: '1980' },
    });
    await fireEvent.input(screen.getByLabelText('Lançamento'), {
      target: { value: '1980-05-01' },
    });
    await fireEvent.click(screen.getByRole('switch', { name: 'Favorita' }));

    await fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(item).toEqual({
      título: 'Atualizado',
      ano: 1980,
      lançamento: '1980-05-01',
      favorita: true,
    });
  });

  it('cancela a edição sem alterar o item', async () => {
    const item = {
      título: 'Original',
    };

    render(Item, {
      item,
      ativo: true,
      campos: [
        { rótulo: 'Título', campo: 'título', tipo: 'texto' },
      ],
    });

    await fireEvent.click(screen.getByRole('button', { name: 'Editar item' }));
    await fireEvent.input(screen.getByRole('textbox', { name: 'Título' }), {
      target: { value: 'Descartado' },
    });
    await fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(item.título).toBe('Original');
    expect(screen.getByText('Original')).toBeInTheDocument();
  });

  it('não permite editar campos configurados como não editáveis', async () => {
    const item = {
      título: 'Original',
      ano: 1975,
    };

    render(Item, {
      item,
      ativo: true,
      campos: [
        { rótulo: 'Título', campo: 'título', tipo: 'texto', editável: false },
        { rótulo: 'Ano', campo: 'ano', tipo: 'número' },
      ],
    });

    await fireEvent.click(screen.getByRole('button', { name: 'Editar item' }));

    expect(screen.queryByRole('textbox', { name: 'Título' })).not.toBeInTheDocument();
    expect(screen.getByText('Original')).toBeInTheDocument();

    await fireEvent.input(screen.getByRole('spinbutton', { name: 'Ano' }), {
      target: { value: '1980' },
    });
    await fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(item).toEqual({
      título: 'Original',
      ano: 1980,
    });
  });
});
