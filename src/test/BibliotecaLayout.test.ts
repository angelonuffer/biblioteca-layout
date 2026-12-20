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

  it('abre a edição do perfil e permite alterar nome e foto', async () => {
    render(BibliotecaLayout, {
      título: 'Minha biblioteca',
      login: {
        usuário: { nome: 'Usuário', foto: '/favicon.svg' },
        rota: 'perfil',
        editarPerfil: async (aplicativo: any) => ({
          ...aplicativo,
          login: {
            ...aplicativo.login,
            usuário: { nome: 'Usuário editado', foto: '/editado.svg' },
          },
        }),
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

    await fireEvent.click(screen.getAllByRole('button', { name: 'Login: Usuário' })[0]);
    await fireEvent.click(screen.getByRole('button', { name: 'Editar perfil' }));

    const campoNome = screen.getByRole('textbox', { name: 'Nome do perfil' });
    await fireEvent.input(campoNome, { target: { value: 'Usuário editado' } });
    await fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(screen.getByRole('heading', { name: 'Usuário editado' })).toBeInTheDocument();
  });

  it('salva localmente o nome do perfil sem ação configurada', async () => {
    render(BibliotecaLayout, {
      título: 'Minha biblioteca',
      login: {
        usuário: { nome: 'Usuário', foto: '/favicon.svg' },
        rota: 'perfil',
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

    await fireEvent.click(screen.getAllByRole('button', { name: 'Login: Usuário' })[0]);
    await fireEvent.click(screen.getByRole('button', { name: 'Editar perfil' }));

    const campoNome = screen.getByRole('textbox', { name: 'Nome do perfil' });
    await fireEvent.input(campoNome, { target: { value: 'Nome salvo' } });
    await fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(screen.getByRole('heading', { name: 'Nome salvo' })).toBeInTheDocument();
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

  it('aguarda logout assíncrono e atualiza a nova configuração', async () => {
    const logout = async (aplicativo: any) => ({
      ...aplicativo,
      título: 'Biblioteca atualizada',
      corPrimária: '#123456',
      seções: [
        {
          título: 'Nova seção',
          rota: 'nova',
          ícone: Ícone,
          itens: [{ título: 'Novo item' }],
          campos: [{ rótulo: 'Título', campo: 'título', tipo: 'texto' }],
        },
      ],
      login: {
        ...aplicativo.login,
        usuário: null,
      },
    });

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
      logout,
    });

    await fireEvent.click(screen.getAllByRole('button', { name: 'Login: Usuário' })[0]);
    await fireEvent.click(screen.getByRole('button', { name: 'Deslogar' }));

    expect(screen.queryByRole('img', { name: 'Foto de Usuário' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Login: Usuário' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Apresentação')).toBeInTheDocument();
  });

  it('mantém a aplicação ativa quando logout retorna um novo usuário', async () => {
    const logout = async (aplicativo: any) => ({
      ...aplicativo,
      título: 'Biblioteca atualizada',
      seções: [
        {
          título: 'Nova seção',
          rota: 'nova',
          ícone: Ícone,
          itens: [{ título: 'Novo item' }],
          campos: [{ rótulo: 'Título', campo: 'título', tipo: 'texto' }],
        },
      ],
      login: {
        ...aplicativo.login,
        usuário: { nome: 'Usuário novo', foto: '/novo.svg' },
      },
    });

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
      logout,
    });

    await fireEvent.click(screen.getAllByRole('button', { name: 'Login: Usuário' })[0]);
    await fireEvent.click(screen.getByRole('button', { name: 'Deslogar' }));

    expect(screen.getByText('Biblioteca atualizada')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nova seção' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Login: Usuário novo' })).toHaveLength(2);
  });
});
