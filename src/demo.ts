import MusicNoteIcon from 'phosphor-svelte/lib/MusicNoteIcon';
import FilmSlateIcon from 'phosphor-svelte/lib/FilmSlateIcon';
import TelevisionIcon from 'phosphor-svelte/lib/TelevisionIcon';
import GameControllerIcon from 'phosphor-svelte/lib/GameControllerIcon';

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
  ],
  itens: [
    { título: 'Bohemian Rhapsody', artista: 'Queen' },
    { título: 'Imagine', artista: 'John Lennon' },
    { título: 'Billie Jean', artista: 'Michael Jackson' },
    { título: 'Smells Like Teen Spirit', artista: 'Nirvana' },
    { título: 'Like a Rolling Stone', artista: 'Bob Dylan' },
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
  ],
  itens: [
    { título: 'The Shawshank Redemption', diretor: 'Frank Darabont' },
    { título: 'The Godfather', diretor: 'Francis Ford Coppola' },
    { título: 'The Dark Knight', diretor: 'Christopher Nolan' },
    { título: 'Pulp Fiction', diretor: 'Quentin Tarantino' },
    { título: 'Forrest Gump', diretor: 'Robert Zemeckis' },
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
  ],
  itens: [
    { título: 'Breaking Bad', criador: 'Vince Gilligan' },
    { título: 'Game of Thrones', criador: 'David Benioff & D. B. Weiss' },
    { título: 'Stranger Things', criador: 'The Duffer Brothers' },
    { título: 'The Mandalorian', criador: 'Jon Favreau' },
    { título: 'The Crown', criador: 'Peter Morgan' },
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
  ],
  itens: [
    { título: 'The Legend of Zelda: Breath of the Wild', desenvolvedor: 'Nintendo' },
    { título: 'The Witcher 3: Wild Hunt', desenvolvedor: 'CD Projekt' },
    { título: 'Red Dead Redemption 2', desenvolvedor: 'Rockstar Games' },
    { título: 'God of War', desenvolvedor: 'Santa Monica Studio' },
    { título: 'Minecraft', desenvolvedor: 'Mojang Studios' },
  ]
};

export default {
  título: 'Demonstração | Biblioteca Layout',
  seções: [
    músicas,
    filmes,
    series,
    jogos,
  ],
  seçãoSelecionada: 'Músicas',
  corPrimária: '#6366f1',
};
