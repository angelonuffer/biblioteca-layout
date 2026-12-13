import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Item from '../Item.svelte';

describe('Item', () => {
  it('edita campos de texto, número, data e lógico', async () => {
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

    expect(item).toEqual({
      título: 'Atualizado',
      ano: 1980,
      lançamento: '1980-05-01',
      favorita: true,
    });
  });
});
