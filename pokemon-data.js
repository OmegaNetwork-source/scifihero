// Pokemon data - Generation 1 Pokemon with stats and moves
const POKEMON_DATA = {
    bulbasaur: {
        name: 'BULBASAUR',
        type: ['GRASS', 'POISON'],
        hp: 45,
        attack: 49,
        defense: 49,
        speed: 45,
        moves: [
            { name: 'TACKLE', power: 40, type: 'NORMAL', pp: 35 },
            { name: 'GROWL', power: 0, type: 'NORMAL', pp: 40 },
            { name: 'VINE WHIP', power: 45, type: 'GRASS', pp: 25 },
            { name: 'LEECH SEED', power: 0, type: 'GRASS', pp: 10 }
        ],
        catchRate: 45,
        sprite: '🌱'
    },
    charmander: {
        name: 'CHARMANDER',
        type: ['FIRE'],
        hp: 39,
        attack: 52,
        defense: 43,
        speed: 65,
        moves: [
            { name: 'SCRATCH', power: 40, type: 'NORMAL', pp: 35 },
            { name: 'GROWL', power: 0, type: 'NORMAL', pp: 40 },
            { name: 'EMBER', power: 40, type: 'FIRE', pp: 25 },
            { name: 'SMOKESCREEN', power: 0, type: 'NORMAL', pp: 20 }
        ],
        catchRate: 45,
        sprite: '🔥'
    },
    squirtle: {
        name: 'SQUIRTLE',
        type: ['WATER'],
        hp: 44,
        attack: 48,
        defense: 65,
        speed: 43,
        moves: [
            { name: 'TACKLE', power: 40, type: 'NORMAL', pp: 35 },
            { name: 'TAIL WHIP', power: 0, type: 'NORMAL', pp: 30 },
            { name: 'BUBBLE', power: 40, type: 'WATER', pp: 30 },
            { name: 'WITHDRAW', power: 0, type: 'WATER', pp: 40 }
        ],
        catchRate: 45,
        sprite: '💧'
    },
    pikachu: {
        name: 'PIKACHU',
        type: ['ELECTRIC'],
        hp: 35,
        attack: 55,
        defense: 40,
        speed: 90,
        moves: [
            { name: 'QUICK ATTACK', power: 40, type: 'NORMAL', pp: 30 },
            { name: 'THUNDER SHOCK', power: 40, type: 'ELECTRIC', pp: 30 },
            { name: 'THUNDER WAVE', power: 0, type: 'ELECTRIC', pp: 20 },
            { name: 'SPARK', power: 65, type: 'ELECTRIC', pp: 20 }
        ],
        catchRate: 190,
        sprite: '⚡'
    },
    rattata: {
        name: 'RATTATA',
        type: ['NORMAL'],
        hp: 30,
        attack: 56,
        defense: 35,
        speed: 72,
        moves: [
            { name: 'TACKLE', power: 40, type: 'NORMAL', pp: 35 },
            { name: 'TAIL WHIP', power: 0, type: 'NORMAL', pp: 30 },
            { name: 'QUICK ATTACK', power: 40, type: 'NORMAL', pp: 30 },
            { name: 'HYPER FANG', power: 80, type: 'NORMAL', pp: 15 }
        ],
        catchRate: 255,
        sprite: '🐭'
    },
    pidgey: {
        name: 'PIDGEY',
        type: ['NORMAL', 'FLYING'],
        hp: 40,
        attack: 45,
        defense: 40,
        speed: 56,
        moves: [
            { name: 'TACKLE', power: 40, type: 'NORMAL', pp: 35 },
            { name: 'SAND ATTACK', power: 0, type: 'GROUND', pp: 15 },
            { name: 'GUST', power: 40, type: 'FLYING', pp: 35 },
            { name: 'QUICK ATTACK', power: 40, type: 'NORMAL', pp: 30 }
        ],
        catchRate: 255,
        sprite: '🐦'
    },
    caterpie: {
        name: 'CATERPIE',
        type: ['BUG'],
        hp: 45,
        attack: 30,
        defense: 35,
        speed: 45,
        moves: [
            { name: 'TACKLE', power: 40, type: 'NORMAL', pp: 35 },
            { name: 'STRING SHOT', power: 0, type: 'BUG', pp: 40 },
            { name: 'BUG BITE', power: 60, type: 'BUG', pp: 20 }
        ],
        catchRate: 255,
        sprite: '🐛'
    },
    weedle: {
        name: 'WEEDLE',
        type: ['BUG', 'POISON'],
        hp: 40,
        attack: 35,
        defense: 30,
        speed: 50,
        moves: [
            { name: 'POISON STING', power: 15, type: 'POISON', pp: 35 },
            { name: 'STRING SHOT', power: 0, type: 'BUG', pp: 40 },
            { name: 'BUG BITE', power: 60, type: 'BUG', pp: 20 }
        ],
        catchRate: 255,
        sprite: '🐝'
    },
    zubat: {
        name: 'ZUBAT',
        type: ['POISON', 'FLYING'],
        hp: 40,
        attack: 45,
        defense: 35,
        speed: 55,
        moves: [
            { name: 'LEECH LIFE', power: 20, type: 'BUG', pp: 15 },
            { name: 'SUPERSONIC', power: 0, type: 'NORMAL', pp: 20 },
            { name: 'BITE', power: 60, type: 'DARK', pp: 25 },
            { name: 'WING ATTACK', power: 60, type: 'FLYING', pp: 35 }
        ],
        catchRate: 255,
        sprite: '🦇'
    },
    geodude: {
        name: 'GEODUDE',
        type: ['ROCK', 'GROUND'],
        hp: 40,
        attack: 80,
        defense: 100,
        speed: 20,
        moves: [
            { name: 'TACKLE', power: 40, type: 'NORMAL', pp: 35 },
            { name: 'DEFENSE CURL', power: 0, type: 'NORMAL', pp: 40 },
            { name: 'ROCK THROW', power: 50, type: 'ROCK', pp: 15 },
            { name: 'MAGNITUDE', power: 0, type: 'GROUND', pp: 30 }
        ],
        catchRate: 255,
        sprite: '🪨'
    }
};

// Type effectiveness chart
const TYPE_EFFECTIVENESS = {
    NORMAL: { ROCK: 0.5, GHOST: 0 },
    FIRE: { FIRE: 0.5, WATER: 0.5, GRASS: 2, ICE: 2, BUG: 2, ROCK: 0.5, DRAGON: 0.5 },
    WATER: { FIRE: 2, WATER: 0.5, GRASS: 0.5, GROUND: 2, ROCK: 2, DRAGON: 0.5 },
    ELECTRIC: { WATER: 2, ELECTRIC: 0.5, GRASS: 0.5, GROUND: 0, FLYING: 2, DRAGON: 0.5 },
    GRASS: { FIRE: 0.5, WATER: 2, GRASS: 0.5, POISON: 0.5, GROUND: 2, FLYING: 0.5, BUG: 0.5, ROCK: 2, DRAGON: 0.5 },
    ICE: { FIRE: 0.5, WATER: 0.5, GRASS: 2, ICE: 0.5, GROUND: 2, FLYING: 2, DRAGON: 2 },
    FIGHTING: { NORMAL: 2, ICE: 2, POISON: 0.5, FLYING: 0.5, PSYCHIC: 0.5, BUG: 0.5, ROCK: 2, GHOST: 0, DRAGON: 1 },
    POISON: { GRASS: 2, POISON: 0.5, GROUND: 0.5, ROCK: 0.5, GHOST: 0.5, BUG: 2 },
    GROUND: { FIRE: 2, ELECTRIC: 2, GRASS: 0.5, POISON: 2, FLYING: 0, BUG: 0.5, ROCK: 2 },
    FLYING: { ELECTRIC: 0.5, GRASS: 2, FIGHTING: 2, BUG: 2, ROCK: 0.5 },
    PSYCHIC: { FIGHTING: 2, POISON: 2, PSYCHIC: 0.5 },
    BUG: { FIRE: 0.5, GRASS: 2, FIGHTING: 0.5, POISON: 2, FLYING: 0.5, PSYCHIC: 2 },
    ROCK: { FIRE: 2, ICE: 2, FIGHTING: 0.5, GROUND: 0.5, FLYING: 2, BUG: 2 },
    GHOST: { NORMAL: 0, PSYCHIC: 2, GHOST: 2 },
    DRAGON: { DRAGON: 2 },
    DARK: { PSYCHIC: 2, GHOST: 2, DARK: 0.5 }
};

// Wild Pokemon encounter tables by area
const WILD_POKEMON = {
    grass: [
        { name: 'rattata', weight: 30 },
        { name: 'pidgey', weight: 25 },
        { name: 'caterpie', weight: 20 },
        { name: 'weedle', weight: 15 },
        { name: 'pikachu', weight: 5 },
        { name: 'bulbasaur', weight: 3 },
        { name: 'charmander', weight: 1 },
        { name: 'squirtle', weight: 1 }
    ],
    cave: [
        { name: 'zubat', weight: 40 },
        { name: 'geodude', weight: 30 },
        { name: 'rattata', weight: 20 },
        { name: 'pikachu', weight: 10 }
    ]
};

// NPC Dialog options
const NPC_DIALOGS = [
    "Hello there! Welcome to the world of Pokemon!",
    "Have you caught any Pokemon yet?",
    "My Pokemon is the strongest!",
    "The tall grass is full of wild Pokemon!",
    "You need Pokemon to battle!",
    "I'm studying Pokemon types!",
    "Some Pokemon evolve when they level up!",
    "Use Pokeballs to catch wild Pokemon!",
    "Trainers battle each other here!",
    "The Pokemon Center heals your Pokemon!",
    "I love my Pokemon!",
    "Be careful in tall grass!",
    "Pokemon battles are exciting!",
    "You can store Pokemon in your PC!",
    "Different Pokemon have different types!",
    "Water Pokemon are strong against Fire!",
    "Grass Pokemon are weak to Fire!",
    "Electric Pokemon are fast!",
    "Rock Pokemon have high defense!",
    "Flying Pokemon can avoid Ground attacks!"
];

