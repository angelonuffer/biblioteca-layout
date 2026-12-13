import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Lista from '../Lista.svelte';

describe('Lista', () => {
  const itens = [
    { título: 'Bohemian Rhapsody', artista: 'Queen' },
    { título: 'Imagine', artista: 'John Lennon' },
  ];

  it('filtra itens ignorando acentos e diferenças de maiúsculas', async () => {
    render(Lista, { itens });

    await fireEvent.input(
      screen.getByRole('searchbox', { name: 'Buscar na lista' }),
      { target: { value: 'queEN' } }
    );

    expect(screen.getByText('Bohemian Rhapsody')).toBeInTheDocument();
    expect(screen.queryByText('Imagine')).not.toBeInTheDocument();
  });

  it('exibe estado vazio quando nenhuma busca corresponde', async () => {
    render(Lista, { itens });

    await fireEvent.input(
      screen.getByRole('searchbox', { name: 'Buscar na lista' }),
      { target: { value: 'não encontrado' } }
    );

    expect(screen.getByText('Nenhum resultado encontrado')).toBeInTheDocument();
  });

  it('marca o item selecionado', async () => {
    render(Lista, { itens });

    const imagine = screen.getByRole('button', { name: 'Imagine' });
    await fireEvent.click(imagine);

    expect(imagine).toHaveAttribute('aria-current', 'true');
  });
});
