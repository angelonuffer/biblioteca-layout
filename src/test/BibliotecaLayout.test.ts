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
      login: { usuário: { nome: 'Usuário', foto: '/favicon.svg' } },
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

    expect(screen.getByRole('button', { name: 'Músicas' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByText('Imagine')).toBeInTheDocument();

    await fireEvent.click(screen.getByRole('button', { name: 'Filmes' }));

    expect(screen.getByRole('button', { name: 'Filmes' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByText('Matrix')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/filmes');
  });

  it('navega para o perfil pela rota configurada e permite deslogar', async () => {
    render(BibliotecaLayout, {
      título: 'Minha biblioteca',
      login: { usuário: { nome: 'Usuário', foto: '/favicon.svg' }, rota: 'perfil' },
      seções: [
        {
          título: 'Músicas',
          rota: 'musicas',
          ícone: Ícone,
          itens: [{ título: 'Imagine' }],
        },
      ],
    });

    await fireEvent.click(screen.getAllByRole('button', { name: 'Login: Usuário' })[0]);

    expect(window.location.pathname).toBe('/perfil');
    expect(screen.getByRole('button', { name: 'Músicas' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('img', { name: 'Foto de Usuário' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Usuário' })).toBeInTheDocument();

    await fireEvent.click(screen.getByRole('button', { name: 'Deslogar' }));

    expect(window.location.pathname).toBe('/musicas');
    expect(screen.queryByRole('button', { name: 'Login: Usuário' })).not.toBeInTheDocument();
  });

  it('exibe o login na barra e no cabeçalho móvel', () => {
    render(BibliotecaLayout, {
      título: 'Minha biblioteca',
      login: { usuário: { nome: 'Usuário', foto: '/favicon.svg' } },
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

  it('aguarda ações assíncronas das opções de login', async () => {
    render(BibliotecaLayout, {
      título: 'Minha biblioteca',
      login: {
        opções: [
          {
            rótulo: 'Entrar',
            ação: async (aplicativo: any) => ({
              ...aplicativo,
              login: {
                ...aplicativo.login,
                usuário: { nome: 'Usuário assíncrono', foto: '/async.svg' },
              },
            }),
          },
        ],
      },
      seções: [
        {
          título: 'Músicas',
          rota: 'musicas',
          ícone: Ícone,
          itens: [],
        },
      ],
    });

    await fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getAllByRole('button', { name: 'Login: Usuário assíncrono' })).toHaveLength(2);
  });
});
