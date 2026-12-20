import MusicNoteIcon from 'phosphor-svelte/lib/MusicNoteIcon';
import FilmSlateIcon from 'phosphor-svelte/lib/FilmSlateIcon';
import TelevisionIcon from 'phosphor-svelte/lib/TelevisionIcon';
import GameControllerIcon from 'phosphor-svelte/lib/GameControllerIcon';
import Apresentação from './Apresentação.svelte';

const músicas = {
  título: 'Músicas',
  ícone: MusicNoteIcon,
  rota: 'músicas',
  campos: [
    {
      rótulo: 'Título',
      campo: 'título',
      tipo: 'texto',
    },
    {
      rótulo: 'Artista',
      campo: 'artista',
      tipo: 'texto',
    },
    {
      rótulo: 'Ano',
      campo: 'ano',
      tipo: 'número',
    },
    {
      rótulo: 'Lançamento',
      campo: 'lançamento',
      tipo: 'data',
    },
    {
      rótulo: 'Favorita',
      campo: 'favorita',
      tipo: 'lógico',
    },
  ],
  itens: [
    { título: 'Bohemian Rhapsody', artista: 'Queen', ano: 1975, lançamento: '1975-10-31', favorita: true },
    { título: 'Imagine', artista: 'John Lennon', ano: 1971, lançamento: '1971-10-11', favorita: false },
    { título: 'Billie Jean', artista: 'Michael Jackson', ano: 1982, lançamento: '1982-11-30', favorita: true },
    { título: 'Smells Like Teen Spirit', artista: 'Nirvana', ano: 1991, lançamento: '1991-09-10', favorita: false },
    { título: 'Like a Rolling Stone', artista: 'Bob Dylan', ano: 1965, lançamento: '1965-07-20', favorita: false },
  ]
};

const filmes = {
  título: 'Filmes',
  ícone: FilmSlateIcon,
  rota: 'filmes',
  campos: [
    {
      rótulo: 'Título',
      campo: 'título',
      tipo: 'texto',
    },
    {
      rótulo: 'Diretor',
      campo: 'diretor',
      tipo: 'texto',
    },
    {
      rótulo: 'Ano',
      campo: 'ano',
      tipo: 'número',
    },
  ],
  itens: [
    { título: 'The Shawshank Redemption', diretor: 'Frank Darabont', ano: 1994 },
    { título: 'The Godfather', diretor: 'Francis Ford Coppola', ano: 1972 },
    { título: 'The Dark Knight', diretor: 'Christopher Nolan', ano: 2008 },
    { título: 'Pulp Fiction', diretor: 'Quentin Tarantino', ano: 1994 },
    { título: 'Forrest Gump', diretor: 'Robert Zemeckis', ano: 1994 },
  ]
};

const series = {
  título: 'Séries',
  ícone: TelevisionIcon,
  rota: 'series',
  campos: [
    {
      rótulo: 'Título',
      campo: 'título',
      tipo: 'texto',
    },
    {
      rótulo: 'Criador',
      campo: 'criador',
      tipo: 'texto',
    },
    {
      rótulo: 'Ano',
      campo: 'ano',
      tipo: 'número',
    },
  ],
  itens: [
    { título: 'Breaking Bad', criador: 'Vince Gilligan', ano: 2008 },
    { título: 'Game of Thrones', criador: 'David Benioff & D. B. Weiss', ano: 2011 },
    { título: 'Stranger Things', criador: 'The Duffer Brothers', ano: 2016 },
    { título: 'The Mandalorian', criador: 'Jon Favreau', ano: 2019 },
    { título: 'The Crown', criador: 'Peter Morgan', ano: 2016 },
  ]
};

const jogos = {
  título: 'Jogos',
  ícone: GameControllerIcon,
  rota: 'jogos',
  campos: [
    {
      rótulo: 'Título',
      campo: 'título',
      tipo: 'texto',
    },
    {
      rótulo: 'Desenvolvedor',
      campo: 'desenvolvedor',
      tipo: 'texto',
    },
    {
      rótulo: 'Ano',
      campo: 'ano',
      tipo: 'número',
    },
  ],
  itens: [
    { título: 'The Legend of Zelda: Breath of the Wild', desenvolvedor: 'Nintendo', ano: 2017 },
    { título: 'The Witcher 3: Wild Hunt', desenvolvedor: 'CD Projekt', ano: 2015 },
    { título: 'Red Dead Redemption 2', desenvolvedor: 'Rockstar Games', ano: 2018 },
    { título: 'God of War', desenvolvedor: 'Santa Monica Studio', ano: 2018 },
    { título: 'Minecraft', desenvolvedor: 'Mojang Studios', ano: 2011 },
  ]
};

const usuário = {
  nome: "Usuário",
  foto: "/favicon.svg",
}

export default {
  título: 'Demonstração | Biblioteca Layout',
  seções: [
    músicas,
    filmes,
    series,
    jogos,
  ],
  corPrimária: '#6366f1',
  login: {
    usuário,
    rota: "perfil",
    apresentação: Apresentação,
    opções: [
      {
        rótulo: "Logar como Usuário",
        ação: async (aplicativo: any) => ({
          ...aplicativo,
          login: {
            ...aplicativo.login,
            usuário,
          },
        }),
      },
    ],
  },
  logout: async (aplicativo: any) => ({
    ...aplicativo,
    login: {
      ...aplicativo.login,
      usuário: null,
    },
  }),
};
