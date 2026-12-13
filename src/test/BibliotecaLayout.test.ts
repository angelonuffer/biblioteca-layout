import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, beforeEach } from 'vitest';
import BibliotecaLayout from '../BibliotecaLayout.svelte';
import type { Component } from 'svelte';

const Ícone = (() => null) as unknown as Component;

describe('BibliotecaLayout', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('seleciona seções e atualiza a rota', async () => {
    render(BibliotecaLayout, {
      título: 'Minha biblioteca',
      seçãoSelecionada: 'Músicas',
      seções: [
        {
          título: 'Músicas',
          rota: 'musicas',
          ícone: Ícone,
          itens: [{ título: 'Imagine' }],
        },
        {
          título: 'Filmes',
          rota: 'filmes',
          ícone: Ícone,
          itens: [{ título: 'Matrix' }],
        },
      ],
    });

    await fireEvent.click(screen.getByRole('button', { name: 'Filmes' }));

    expect(screen.getByRole('button', { name: 'Filmes' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByText('Matrix')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/filmes');
  });

  it('exibe o login na barra e no cabeçalho móvel', () => {
    render(BibliotecaLayout, {
      título: 'Minha biblioteca',
      login: { nome: 'Usuário', foto: '/favicon.svg' },
      seções: [
        {
          título: 'Músicas',
          rota: 'musicas',
          ícone: Ícone,
          itens: [],
        },
      ],
    });

    expect(screen.getAllByRole('button', { name: 'Login: Usuário' })).toHaveLength(2);
    expect(screen.getAllByRole('img', { hidden: true })).toHaveLength(2);
  });
});
