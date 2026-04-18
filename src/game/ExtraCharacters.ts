import { CharacterConfig } from './types';
import { GAME_WIDTH, GAME_HEIGHT } from './constants';

export const KENJAKU_CONFIG: CharacterConfig = {
  name: 'The Brain',
  color: '#4B3621',
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.75,
  jumpForce: 16,
  introQuote: 'A millennium of planning...',
  victoryQuote: 'All according to plan.',
  victoryTheme: 'linear-gradient(to bottom, #4B3621, #000000)',
  introType: 'DARKNESS',
  passive: {
    name: 'Ancient Intellect',
    description: '15% damage reduction and increased energy gain.'
  },
  moveset: {
    basic: { name: 'Antigravity', duration: 30, hitboxFrame: 10, hitboxSize: { width: 150, height: 150 }, damage: 10, knockback: { x: 0, y: -10 }, energyCost: 0, cooldown: 20 },
    uppercut: { name: 'Uzumaki', duration: 40, hitboxFrame: 15, hitboxSize: { width: 200, height: 200 }, damage: 25, knockback: { x: 20, y: -5 }, energyCost: 30, cooldown: 60 },
    downslam: { name: 'Gravity Smash', duration: 35, hitboxFrame: 15, hitboxSize: { width: 250, height: 100 }, damage: 15, knockback: { x: 0, y: 15 }, energyCost: 20, cooldown: 40 },
    special: { name: 'Womb Profusion', duration: 100, hitboxFrame: 20, hitboxSize: { width: GAME_WIDTH, height: 300 }, damage: 40, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 600 }
  }
};

export const KASHIMO_CONFIG: CharacterConfig = {
  name: 'Thunder God',
  color: '#00FFFF',
  maxHealth: 100,
  maxEnergy: 100,
  speed: 1.1,
  jumpForce: 18,
  introQuote: 'Let\'s see if you can handle the lightning.',
  victoryQuote: 'Turn up the volume!',
  victoryTheme: 'linear-gradient(to bottom, #00FFFF, #000000)',
  introType: 'LIGHTNING',
  passive: {
    name: 'Electric Discharge',
    description: 'Attacks have a 5% chance to stun the opponent.'
  },
  moveset: {
    basic: { name: 'Lightning Jab', duration: 20, hitboxFrame: 5, hitboxSize: { width: 100, height: 60 }, damage: 8, knockback: { x: 5, y: 0 }, energyCost: 0, cooldown: 10 },
    uppercut: { name: 'Bolt Strike', duration: 25, hitboxFrame: 10, hitboxSize: { width: 80, height: 150 }, damage: 18, knockback: { x: 5, y: -15 }, energyCost: 20, cooldown: 30 },
    downslam: { name: 'Thunder Clap', duration: 30, hitboxFrame: 10, hitboxSize: { width: 200, height: 80 }, damage: 15, knockback: { x: 10, y: 5 }, energyCost: 15, cooldown: 25 },
    special: { name: 'Mythical Beast Amber', duration: 80, hitboxFrame: 10, hitboxSize: { width: GAME_WIDTH, height: 100 }, damage: 50, knockback: { x: 30, y: -5 }, energyCost: 100, cooldown: 600 }
  }
};

export const HAKARI_CONFIG: CharacterConfig = {
  name: 'Restless Gambler',
  color: '#FF69B4',
  maxHealth: 100,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 17,
  introQuote: 'Tonight, the jackpot is mine!',
  victoryQuote: 'Always bet on Hakari.',
  victoryTheme: 'linear-gradient(to bottom, #FF69B4, #000000)',
  introType: 'TECH',
  passive: {
    name: 'Fever Mode',
    description: 'Small chance to fully heal after landing a special move.'
  },
  moveset: {
    basic: { name: 'Rough Punch', duration: 25, hitboxFrame: 10, hitboxSize: { width: 80, height: 80 }, damage: 12, knockback: { x: 10, y: -2 }, energyCost: 0, cooldown: 20 },
    uppercut: { name: 'Door Slam', duration: 30, hitboxFrame: 15, hitboxSize: { width: 120, height: 120 }, damage: 20, knockback: { x: 5, y: -12 }, energyCost: 25, cooldown: 40 },
    downslam: { name: 'Ball Bash', duration: 35, hitboxFrame: 15, hitboxSize: { width: 100, height: 150 }, damage: 18, knockback: { x: 15, y: 10 }, energyCost: 20, cooldown: 35 },
    special: { name: 'Idle Death Gamble', duration: 120, hitboxFrame: 1, hitboxSize: { width: 1, height: 1 }, damage: 0, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const MEIMEI_CONFIG: CharacterConfig = {
  name: 'Grave Digger',
  color: '#C0C0C0',
  maxHealth: 95,
  maxEnergy: 100,
  speed: 0.9,
  jumpForce: 16,
  introQuote: 'Money is the only thing that doesn\'t lie.',
  victoryQuote: 'How much are you worth to me?',
  victoryTheme: 'linear-gradient(to bottom, #C0C0C0, #000000)',
  passive: {
    name: 'Bird Strike',
    description: 'Increases damage against stunned opponents.'
  },
  moveset: {
    basic: { name: 'Axe Swing', duration: 30, hitboxFrame: 15, hitboxSize: { width: 150, height: 100 }, damage: 15, knockback: { x: 10, y: -2 }, energyCost: 0, cooldown: 25 },
    uppercut: { name: 'Crow Shield', duration: 25, hitboxFrame: 10, hitboxSize: { width: 100, height: 100 }, damage: 10, knockback: { x: 5, y: -10 }, energyCost: 20, cooldown: 40 },
    downslam: { name: 'Ground Splitter', duration: 40, hitboxFrame: 20, hitboxSize: { width: 200, height: 60 }, damage: 22, knockback: { x: 5, y: 15 }, energyCost: 25, cooldown: 50 },
    special: { name: 'Life Gamble Bird Strike', duration: 60, hitboxFrame: 30, hitboxSize: { width: 600, height: 30 }, damage: 60, knockback: { x: 40, y: -5 }, energyCost: 100, cooldown: 600 }
  }
};

export const GETO_CONFIG: CharacterConfig = {
  name: 'Curse User',
  color: '#ffd700',
  maxHealth: 105,
  maxEnergy: 100,
  speed: 0.8,
  jumpForce: 17,
  introQuote: 'Let\'s cleanse this world.',
  victoryQuote: 'Only the strong deserve to live.',
  victoryTheme: 'linear-gradient(to bottom, #ffd700, #000000)',
  passive: {
    name: 'Cursed Spirit Manipulation',
    description: 'Deals damage to nearby enemies every 3 seconds.'
  },
  moveset: {
    basic: { name: 'Spirit Kick', duration: 25, hitboxFrame: 8, hitboxSize: { width: 100, height: 60 }, damage: 9, knockback: { x: 8, y: 0 }, energyCost: 0, cooldown: 15 },
    uppercut: { name: 'Rainbow Dragon', duration: 40, hitboxFrame: 15, hitboxSize: { width: 150, height: 200 }, damage: 24, knockback: { x: 5, y: -20 }, energyCost: 40, cooldown: 80 },
    downslam: { name: 'Spirit Swarm', duration: 35, hitboxFrame: 15, hitboxSize: { width: 300, height: 100 }, damage: 18, knockback: { x: 12, y: 5 }, energyCost: 25, cooldown: 50 },
    special: { name: 'Maximum: Uzumaki', duration: 90, hitboxFrame: 40, hitboxSize: { width: 500, height: 500 }, damage: 70, knockback: { x: 30, y: -10 }, energyCost: 100, cooldown: 900 }
  }
};

export const INUMAKI_CONFIG: CharacterConfig = {
  name: 'Cursed Speaker',
  color: '#FFFFFF',
  maxHealth: 90,
  maxEnergy: 120,
  speed: 0.95,
  jumpForce: 19,
  introQuote: 'Salmon.',
  victoryQuote: 'Bonito flakes.',
  victoryTheme: 'linear-gradient(to bottom, #FFFFFF, #000000)',
  passive: {
    name: 'Cursed Speech',
    description: 'Briefly stuns the opponent on every hit (cooldown applies).'
  },
  moveset: {
    basic: { name: 'Crumple', duration: 25, hitboxFrame: 10, hitboxSize: { width: 150, height: 150 }, damage: 7, knockback: { x: 0, y: 0 }, energyCost: 10, cooldown: 30 },
    uppercut: { name: 'Blast Away', duration: 30, hitboxFrame: 12, hitboxSize: { width: 200, height: 100 }, damage: 15, knockback: { x: 30, y: -10 }, energyCost: 30, cooldown: 60 },
    downslam: { name: 'Don\'t Move', duration: 40, hitboxFrame: 10, hitboxSize: { width: 300, height: 300 }, damage: 5, knockback: { x: 0, y: 0 }, energyCost: 50, cooldown: 120 },
    special: { name: 'Die', duration: 80, hitboxFrame: 20, hitboxSize: { width: 800, height: 800 }, damage: 50, knockback: { x: 0, y: 0 }, energyCost: 120, cooldown: 900 }
  }
};

export const PANDA_CONFIG: CharacterConfig = {
  name: 'Abrupt Mutated Skeleton',
  color: '#000000',
  maxHealth: 130,
  maxEnergy: 100,
  speed: 0.7,
  jumpForce: 15,
  introQuote: 'Panda is not a Panda!',
  victoryQuote: 'I guess I\'m just a bear with a better brain.',
  victoryTheme: 'linear-gradient(to bottom, #000000, #FFFFFF)',
  passive: {
    name: 'Three Cores',
    description: 'Damage reduction as health decreases.'
  },
  moveset: {
    basic: { name: 'Panda Punch', duration: 25, hitboxFrame: 10, hitboxSize: { width: 80, height: 80 }, damage: 13, knockback: { x: 12, y: -2 }, energyCost: 0, cooldown: 20 },
    uppercut: { name: 'Gorilla Smash', duration: 35, hitboxFrame: 15, hitboxSize: { width: 120, height: 120 }, damage: 26, knockback: { x: 5, y: -15 }, energyCost: 30, cooldown: 60 },
    downslam: { name: 'Drumming Beat', duration: 30, hitboxFrame: 12, hitboxSize: { width: 150, height: 80 }, damage: 16, knockback: { x: 10, y: 10 }, energyCost: 20, cooldown: 40 },
    special: { name: 'Unshakable Core', duration: 100, hitboxFrame: 20, hitboxSize: { width: 200, height: 200 }, damage: 45, knockback: { x: 25, y: -5 }, energyCost: 100, cooldown: 600 }
  }
};

export const NOBARA_CONFIG: CharacterConfig = {
  name: 'Steel Girl',
  color: '#8B0000',
  maxHealth: 95,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 17,
  introQuote: 'You should be honored to be killed by me.',
  victoryQuote: 'I love being myself.',
  victoryTheme: 'linear-gradient(to bottom, #8B0000, #000000)',
  passive: {
    name: 'Resonance',
    description: 'Landing a move applies a mark that deals delayed damage.'
  },
  moveset: {
    basic: { name: 'Nail Shot', duration: 25, hitboxFrame: 10, hitboxSize: { width: 300, height: 20 }, damage: 10, knockback: { x: 10, y: 0 }, energyCost: 0, cooldown: 20 },
    uppercut: { name: 'Hairpin', duration: 30, hitboxFrame: 15, hitboxSize: { width: 150, height: 150 }, damage: 18, knockback: { x: 5, y: -12 }, energyCost: 25, cooldown: 45 },
    downslam: { name: 'Black Flash (Hammer)', duration: 35, hitboxFrame: 15, hitboxSize: { width: 100, height: 100 }, damage: 25, knockback: { x: 20, y: 5 }, energyCost: 40, cooldown: 90 },
    special: { name: 'Resonance (Full Scale)', duration: 80, hitboxFrame: 20, hitboxSize: { width: 800, height: 800 }, damage: 55, knockback: { x: 10, y: -5 }, energyCost: 100, cooldown: 600 }
  }
};

export const HEIAN_SUKUNA_CONFIG: CharacterConfig = {
  name: 'Sukuna (True Form)',
  color: '#800000',
  maxHealth: 150,
  maxEnergy: 100,
  speed: 0.75,
  jumpForce: 16,
  introQuote: 'Behold the true King.',
  victoryQuote: 'None can survive my slashes.',
  victoryTheme: 'linear-gradient(to bottom, #800000, #000000)',
  passive: {
    name: 'Absolute Power',
    description: 'Cannot be knocked back easily and deals high damage.'
  },
  moveset: {
    basic: { name: 'World Slash', duration: 40, hitboxFrame: 20, hitboxSize: { width: 800, height: 100 }, damage: 25, knockback: { x: 30, y: 0 }, energyCost: 30, cooldown: 60 },
    uppercut: { name: 'Kamutoke', duration: 30, hitboxFrame: 12, hitboxSize: { width: 150, height: 250 }, damage: 20, knockback: { x: 5, y: -20 }, energyCost: 25, cooldown: 50 },
    downslam: { name: 'Hiten Smash', duration: 35, hitboxFrame: 15, hitboxSize: { width: 200, height: 150 }, damage: 22, knockback: { x: 10, y: 15 }, energyCost: 20, cooldown: 40 },
    special: { name: 'Infinite Malevolent Shrine', duration: 150, hitboxFrame: 40, hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, damage: 85, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const GOKU_CONFIG: CharacterConfig = {
  name: 'Super Saiyan',
  color: '#FFA500',
  maxHealth: 120,
  maxEnergy: 100,
  speed: 1.0,
  jumpForce: 22,
  introQuote: 'Hey, I\'m Goku!',
  victoryQuote: 'That was a great fight!',
  victoryTheme: 'linear-gradient(to bottom, #FFA500, #0000FF)',
  introType: 'FLAMES',
  passive: {
    name: 'Zenkai Boost',
    description: 'Attack power increases as health drops below 50%.'
  },
  moveset: {
    basic: { name: 'Ki Blast', duration: 25, hitboxFrame: 10, hitboxSize: { width: 400, height: 30 }, damage: 12, knockback: { x: 15, y: 0 }, energyCost: 0, cooldown: 15 },
    uppercut: { name: 'Dragon Fist', duration: 35, hitboxFrame: 15, hitboxSize: { width: 120, height: 200 }, damage: 28, knockback: { x: 5, y: -25 }, energyCost: 40, cooldown: 90 },
    downslam: { name: 'Meteor Combination', duration: 40, hitboxFrame: 20, hitboxSize: { width: 150, height: 120 }, damage: 24, knockback: { x: 10, y: 20 }, energyCost: 35, cooldown: 70 },
    special: { name: 'Kamehameha', duration: 90, hitboxFrame: 30, hitboxSize: { width: 1000, height: 60 }, damage: 75, knockback: { x: 50, y: -10 }, energyCost: 100, cooldown: 900 }
  }
};

export const MADARA_CONFIG: CharacterConfig = {
  name: 'Ghost of Uchiha',
  color: '#8B008B',
  maxHealth: 115,
  maxEnergy: 120,
  speed: 0.8,
  jumpForce: 18,
  introQuote: 'Wake up to reality.',
  victoryQuote: 'No one can stand before the Uchiha.',
  victoryTheme: 'linear-gradient(to bottom, #8B008B, #000000)',
  introType: 'VOID',
  passive: {
    name: 'Six Paths Sage',
    description: 'Slowly regenerates energy over time.'
  },
  moveset: {
    basic: { name: 'Gunbai Swing', duration: 30, hitboxFrame: 12, hitboxSize: { width: 150, height: 100 }, damage: 14, knockback: { x: 12, y: -2 }, energyCost: 0, cooldown: 25 },
    uppercut: { name: 'Majestic Destroyer Flame', duration: 45, hitboxFrame: 15, hitboxSize: { width: 400, height: 200 }, damage: 32, knockback: { x: 20, y: -5 }, energyCost: 45, cooldown: 120 },
    downslam: { name: 'Tengai Shinsei', duration: 60, hitboxFrame: 40, hitboxSize: { width: 600, height: 600 }, damage: 45, knockback: { x: 0, y: 0 }, energyCost: 60, cooldown: 180 },
    special: { name: 'Infinite Tsukuyomi', duration: 120, hitboxFrame: 1, hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, damage: 0, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const AIZEN_CONFIG: CharacterConfig = {
  name: 'Lord of Hueco Mundo',
  color: '#E6E6FA',
  maxHealth: 100,
  maxEnergy: 100,
  speed: 0.9,
  jumpForce: 20,
  introQuote: 'Since when were you under the impression...',
  victoryQuote: 'I will stand at the top.',
  victoryTheme: 'linear-gradient(to bottom, #E6E6FA, #000000)',
  introType: 'VOID',
  passive: {
    name: 'Absolute Hypnosis',
    description: 'Enemies have a chance to miss their attacks.'
  },
  moveset: {
    basic: { name: 'Flash Step Strike', duration: 25, hitboxFrame: 10, hitboxSize: { width: 120, height: 80 }, damage: 13, knockback: { x: 15, y: -2 }, energyCost: 0, cooldown: 20 },
    uppercut: { name: 'Kurohitsugi', duration: 80, hitboxFrame: 60, hitboxSize: { width: 250, height: 600 }, damage: 55, knockback: { x: 0, y: 0 }, energyCost: 50, cooldown: 180 },
    downslam: { name: 'Hadō #90', duration: 40, hitboxFrame: 15, hitboxSize: { width: 300, height: 200 }, damage: 28, knockback: { x: 10, y: 15 }, energyCost: 40, cooldown: 100 },
    special: { name: 'Hogyoku Evolution', duration: 100, hitboxFrame: 1, hitboxSize: { width: 1, height: 1 }, damage: 0, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const SAITAMA_CONFIG: CharacterConfig = {
  name: 'One Punch Man',
  color: '#FFFF00',
  maxHealth: 200,
  maxEnergy: 100,
  speed: 1.2,
  jumpForce: 25,
  introQuote: 'I\'m just a guy who\'s a hero for fun.',
  victoryQuote: 'Too short...',
  victoryTheme: 'linear-gradient(to bottom, #FFFF00, #FF0000)',
  introType: 'IMPACT',
  passive: {
    name: 'Limiter Removed',
    description: 'Immense health and speed, but moves have very long cooldowns.'
  },
  moveset: {
    basic: { name: 'Normal Punch', duration: 30, hitboxFrame: 15, hitboxSize: { width: 100, height: 80 }, damage: 30, knockback: { x: 50, y: 0 }, energyCost: 0, cooldown: 60 },
    uppercut: { name: 'Serious Punch', duration: 100, hitboxFrame: 50, hitboxSize: { width: 1000, height: 500 }, damage: 100, knockback: { x: 100, y: -50 }, energyCost: 100, cooldown: 1800 },
    downslam: { name: 'Serious Headbutt', duration: 40, hitboxFrame: 15, hitboxSize: { width: 150, height: 150 }, damage: 40, knockback: { x: 20, y: 40 }, energyCost: 40, cooldown: 120 },
    special: { name: 'Serious Table Flip', duration: 120, hitboxFrame: 60, hitboxSize: { width: GAME_WIDTH, height: 600 }, damage: 80, knockback: { x: 0, y: -60 }, energyCost: 100, cooldown: 1200 }
  }
};

export const KILLUA_CONFIG: CharacterConfig = {
  name: 'Godspeed Assassin',
  color: '#ADD8E6',
  maxHealth: 90,
  maxEnergy: 100,
  speed: 1.3,
  jumpForce: 20,
  introQuote: 'You\'re already dead.',
  victoryQuote: 'I haven\'t even broken a sweat.',
  victoryTheme: 'linear-gradient(to bottom, #ADD8E6, #00008B)',
  passive: {
    name: 'Whirlwind',
    description: 'Increased movement speed and dodge rate.'
  },
  moveset: {
    basic: { name: 'Snake Awakens', duration: 20, hitboxFrame: 5, hitboxSize: { width: 120, height: 60 }, damage: 7, knockback: { x: 5, y: 0 }, energyCost: 0, cooldown: 10 },
    uppercut: { name: 'Thunderbolt', duration: 25, hitboxFrame: 10, hitboxSize: { width: 80, height: 300 }, damage: 22, knockback: { x: 5, y: -15 }, energyCost: 30, cooldown: 60 },
    downslam: { name: 'Rhythm Echo', duration: 35, hitboxFrame: 15, hitboxSize: { width: 150, height: 100 }, damage: 15, knockback: { x: 20, y: 10 }, energyCost: 20, cooldown: 40 },
    special: { name: 'Godspeed (Kanmuru)', duration: 150, hitboxFrame: 0, hitboxSize: { width: 0, height: 0 }, damage: 0, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const HISOKA_CONFIG: CharacterConfig = {
  name: 'The Magician',
  color: '#800080',
  maxHealth: 100,
  maxEnergy: 100,
  speed: 0.9,
  jumpForce: 18,
  introQuote: 'My bungee gum has the properties of both rubber and gum.',
  victoryQuote: 'You were a delicious fruit.',
  victoryTheme: 'linear-gradient(to bottom, #800080, #FF69B4)',
  introType: 'TECH',
  passive: {
    name: 'Texture Surprise',
    description: '10% chance to confuse the enemy, reversing their controls.'
  },
  moveset: {
    basic: { name: 'Card Throw', duration: 25, hitboxFrame: 10, hitboxSize: { width: 400, height: 20 }, damage: 11, knockback: { x: 8, y: 0 }, energyCost: 0, cooldown: 15 },
    uppercut: { name: 'Bungee Smash', duration: 30, hitboxFrame: 15, hitboxSize: { width: 120, height: 120 }, damage: 19, knockback: { x: 5, y: -18 }, energyCost: 25, cooldown: 45 },
    downslam: { name: 'Elastic Slingshot', duration: 35, hitboxFrame: 15, hitboxSize: { width: 150, height: 100 }, damage: 22, knockback: { x: 25, y: 15 }, energyCost: 30, cooldown: 55 },
    special: { name: 'Grim Reaper\'s Quiz', duration: 80, hitboxFrame: 40, hitboxSize: { width: 400, height: 400 }, damage: 45, knockback: { x: 10, y: -5 }, energyCost: 100, cooldown: 600 }
  }
};

export const NATSU_CONFIG: CharacterConfig = {
  name: 'Fire Dragon Slayer',
  color: '#FF0000',
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 17,
  introQuote: 'I\'m all fired up!',
  victoryQuote: 'That was the best meal ever!',
  victoryTheme: 'linear-gradient(to bottom, #FF0000, #FFA500)',
  passive: {
    name: 'Dragon Scales',
    description: 'Takes 15% less damage from all sources.'
  },
  moveset: {
    basic: { name: 'Iron Fist', duration: 25, hitboxFrame: 10, hitboxSize: { width: 80, height: 80 }, damage: 14, knockback: { x: 12, y: -2 }, energyCost: 0, cooldown: 20 },
    uppercut: { name: 'Fire Dragon\'s Roar', duration: 40, hitboxFrame: 15, hitboxSize: { width: 400, height: 100 }, damage: 28, knockback: { x: 20, y: -5 }, energyCost: 35, cooldown: 70 },
    downslam: { name: 'Crimson Lotus: Exploding Flame Blade', duration: 45, hitboxFrame: 20, hitboxSize: { width: 300, height: 200 }, damage: 32, knockback: { x: 10, y: 25 }, energyCost: 45, cooldown: 90 },
    special: { name: 'Fire Dragon King\'s Demolition Fist', duration: 100, hitboxFrame: 50, hitboxSize: { width: 500, height: 500 }, damage: 65, knockback: { x: 50, y: -15 }, energyCost: 100, cooldown: 1200 }
  }
};

export const ERZA_CONFIG: CharacterConfig = {
  name: 'Titania',
  color: '#B22222',
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.8,
  jumpForce: 16,
  introQuote: 'For the sake of my friends!',
  victoryQuote: 'Justice will always prevail.',
  victoryTheme: 'linear-gradient(to bottom, #B22222, #C0C0C0)',
  passive: {
    name: 'Requip Mastery',
    description: 'Switches between armor types for different stat boosts.'
  },
  moveset: {
    basic: { name: 'Sword Strike', duration: 25, hitboxFrame: 10, hitboxSize: { width: 120, height: 80 }, damage: 13, knockback: { x: 10, y: -2 }, energyCost: 0, cooldown: 20 },
    uppercut: { name: 'Heavenly Wheel', duration: 40, hitboxFrame: 15, hitboxSize: { width: 200, height: 200 }, damage: 24, knockback: { x: 5, y: -18 }, energyCost: 30, cooldown: 65 },
    downslam: { name: 'Flame Empress', duration: 35, hitboxFrame: 15, hitboxSize: { width: 150, height: 150 }, damage: 21, knockback: { x: 15, y: 15 }, energyCost: 25, cooldown: 50 },
    special: { name: 'Nakagami Starlight', duration: 90, hitboxFrame: 40, hitboxSize: { width: 800, height: 400 }, damage: 62, knockback: { x: 35, y: -10 }, energyCost: 100, cooldown: 900 }
  }
};

export const GON_CONFIG: CharacterConfig = {
  name: 'Hunter Prodigy',
  color: '#008000',
  maxHealth: 105,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 18,
  introQuote: 'I have to find my father.',
  victoryQuote: 'I\'ll keep getting stronger.',
  victoryTheme: 'linear-gradient(to bottom, #008000, #FFFF00)',
  passive: {
    name: 'Enhanced Senses',
    description: 'Can see invisible traps and has higher crit chance.'
  },
  moveset: {
    basic: { name: 'Rock', duration: 40, hitboxFrame: 30, hitboxSize: { width: 100, height: 100 }, damage: 20, knockback: { x: 30, y: -5 }, energyCost: 0, cooldown: 60 },
    uppercut: { name: 'Paper', duration: 35, hitboxFrame: 15, hitboxSize: { width: 400, height: 40 }, damage: 15, knockback: { x: 15, y: 0 }, energyCost: 20, cooldown: 40 },
    downslam: { name: 'Scissors', duration: 30, hitboxFrame: 12, hitboxSize: { width: 150, height: 150 }, damage: 18, knockback: { x: 10, y: 5 }, energyCost: 15, cooldown: 30 },
    special: { name: 'Transformation', duration: 120, hitboxFrame: 0, hitboxSize: { width: 0, height: 0 }, damage: 0, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const RIMURU_CONFIG: CharacterConfig = {
  name: 'Slime Sovereign',
  color: '#87CEEB',
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.9,
  jumpForce: 19,
  introQuote: 'I\'m not a bad slime!',
  victoryQuote: 'Peace has returned.',
  victoryTheme: 'linear-gradient(to bottom, #87CEEB, #E0FFFF)',
  passive: {
    name: 'Gluttony',
    description: 'Heals 5% on landing a special move.'
  },
  moveset: {
    basic: { name: 'Water Blade', duration: 25, hitboxFrame: 10, hitboxSize: { width: 300, height: 20 }, damage: 12, knockback: { x: 10, y: 0 }, energyCost: 0, cooldown: 20 },
    uppercut: { name: 'Black Flame', duration: 40, hitboxFrame: 15, hitboxSize: { width: 200, height: 200 }, damage: 26, knockback: { x: 5, y: -15 }, energyCost: 35, cooldown: 75 },
    downslam: { name: 'Sticky Thread', duration: 35, hitboxFrame: 10, hitboxSize: { width: 150, height: 300 }, damage: 10, knockback: { x: 0, y: 20 }, energyCost: 20, cooldown: 50 },
    special: { name: 'Megiddo', duration: 100, hitboxFrame: 60, hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, damage: 70, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const GIORNO_CONFIG: CharacterConfig = {
  name: 'Golden Wind',
  color: '#FFD700',
  maxHealth: 95,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 17,
  introQuote: 'I, Giorno Giovanna, have a dream.',
  victoryQuote: 'You will never reach the truth.',
  victoryTheme: 'linear-gradient(to bottom, #FFD700, #FF00FF)',
  introType: 'NATURE',
  passive: {
    name: 'Self-Heal',
    description: 'Slowly heals health when below 30%.'
  },
  moveset: {
    basic: { name: 'Muda Rush', duration: 30, hitboxFrame: 5, hitboxSize: { width: 120, height: 100 }, damage: 14, knockback: { x: 15, y: -2 }, energyCost: 0, cooldown: 35 },
    uppercut: { name: 'Life Shot', duration: 35, hitboxFrame: 15, hitboxSize: { width: 100, height: 150 }, damage: 18, knockback: { x: 5, y: -20 }, energyCost: 25, cooldown: 55 },
    downslam: { name: 'Tree Growth', duration: 40, hitboxFrame: 15, hitboxSize: { width: 150, height: 200 }, damage: 20, knockback: { x: 0, y: 25 }, energyCost: 30, cooldown: 70 },
    special: { name: 'Gold Experience Requiem', duration: 150, hitboxFrame: 1, hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, damage: 100, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1800 }
  }
};

export const JOTARO_CONFIG: CharacterConfig = {
  name: 'Star Platinum',
  color: '#191970',
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.8,
  jumpForce: 16,
  introQuote: 'Yare yare daze...',
  victoryQuote: 'Simple logic.',
  victoryTheme: 'linear-gradient(to bottom, #191970, #000000)',
  passive: {
    name: 'Precision',
    description: 'Attacks cannot be dodged easily.'
  },
  moveset: {
    basic: { name: 'Ora Ora Ora', duration: 30, hitboxFrame: 5, hitboxSize: { width: 120, height: 100 }, damage: 15, knockback: { x: 20, y: -2 }, energyCost: 0, cooldown: 35 },
    uppercut: { name: 'Star Finger', duration: 35, hitboxFrame: 15, hitboxSize: { width: 300, height: 40 }, damage: 22, knockback: { x: 5, y: -15 }, energyCost: 25, cooldown: 55 },
    downslam: { name: 'Ora Smash', duration: 35, hitboxFrame: 15, hitboxSize: { width: 150, height: 150 }, damage: 24, knockback: { x: 10, y: 20 }, energyCost: 30, cooldown: 65 },
    special: { name: 'The World: Star Platinum', duration: 100, hitboxFrame: 1, hitboxSize: { width: 1, height: 1 }, damage: 0, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const DIO_CONFIG: CharacterConfig = {
  name: 'The World',
  color: '#FFFF00',
  maxHealth: 105,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 17,
  introQuote: 'MUDA MUDA MUDA!',
  victoryQuote: 'I am the ultimate being!',
  victoryTheme: 'linear-gradient(to bottom, #FFFF00, #000000)',
  passive: {
    name: 'Vampiric Drain',
    description: 'Heals a small amount on every physical hit.'
  },
  moveset: {
    basic: { name: 'Muda Muda Muda', duration: 30, hitboxFrame: 5, hitboxSize: { width: 120, height: 100 }, damage: 16, knockback: { x: 18, y: -2 }, energyCost: 0, cooldown: 35 },
    uppercut: { name: 'Knife Throw', duration: 30, hitboxFrame: 10, hitboxSize: { width: 500, height: 20 }, damage: 18, knockback: { x: 5, y: -5 }, energyCost: 20, cooldown: 40 },
    downslam: { name: 'Steamroller', duration: 60, hitboxFrame: 40, hitboxSize: { width: 400, height: 400 }, damage: 55, knockback: { x: 0, y: 30 }, energyCost: 50, cooldown: 150 },
    special: { name: 'The World: Stop Time', duration: 120, hitboxFrame: 1, hitboxSize: { width: 1, height: 1 }, damage: 0, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const MUZAN_CONFIG: CharacterConfig = {
  name: 'Demon King',
  color: '#4B0082',
  maxHealth: 140,
  maxEnergy: 100,
  speed: 0.75,
  jumpForce: 16,
  introQuote: 'You dare look at me?',
  victoryQuote: 'I am close to perfection.',
  victoryTheme: 'linear-gradient(to bottom, #4B0082, #000000)',
  introType: 'BLOOD',
  passive: {
    name: 'Perfect Body',
    description: 'Regenerates 0.5% health every half second.'
  },
  moveset: {
    basic: { name: 'Whiplash', duration: 25, hitboxFrame: 8, hitboxSize: { width: 350, height: 40 }, damage: 13, knockback: { x: 15, y: 0 }, energyCost: 0, cooldown: 20 },
    uppercut: { name: 'Blood Demon Art', duration: 40, hitboxFrame: 15, hitboxSize: { width: 200, height: 400 }, damage: 28, knockback: { x: 5, y: -20 }, energyCost: 35, cooldown: 75 },
    downslam: { name: 'Tentacle Crush', duration: 35, hitboxFrame: 12, hitboxSize: { width: 250, height: 200 }, damage: 24, knockback: { x: 10, y: 30 }, energyCost: 30, cooldown: 65 },
    special: { name: 'Biwa Mansion Summon', duration: 100, hitboxFrame: 40, hitboxSize: { width: GAME_WIDTH, height: 600 }, damage: 60, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1200 }
  }
};

export const GUTS_CONFIG: CharacterConfig = {
  name: 'The Black Swordsman',
  color: '#2F4F4F',
  maxHealth: 130,
  maxEnergy: 100,
  speed: 0.65,
  jumpForce: 14,
  introQuote: 'I\'ll keep fighting.',
  victoryQuote: 'Another day in hell.',
  victoryTheme: 'linear-gradient(to bottom, #2F4F4F, #000000)',
  introType: 'STEEL',
  passive: {
    name: 'Berserker',
    description: 'Damage increases massively as health drops.'
  },
  moveset: {
    basic: { name: 'Dragonslayer Swing', duration: 40, hitboxFrame: 25, hitboxSize: { width: 200, height: 150 }, damage: 25, knockback: { x: 35, y: -10 }, energyCost: 0, cooldown: 50 },
    uppercut: { name: 'Cannon Blast', duration: 35, hitboxFrame: 20, hitboxSize: { width: 400, height: 100 }, damage: 35, knockback: { x: 40, y: -5 }, energyCost: 40, cooldown: 120 },
    downslam: { name: 'Vertical Slash', duration: 45, hitboxFrame: 25, hitboxSize: { width: 100, height: 250 }, damage: 30, knockback: { x: 10, y: 40 }, energyCost: 30, cooldown: 80 },
    special: { name: 'Berserker Armor', duration: 120, hitboxFrame: 0, hitboxSize: { width: 0, height: 0 }, damage: 0, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1800 }
  }
};

export const ALUCARD_CONFIG: CharacterConfig = {
  name: 'No Life King',
  color: '#800000',
  maxHealth: 100,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 17,
  introQuote: 'Speak to me of your desire.',
  victoryQuote: 'A human should be the one to kill a monster.',
  victoryTheme: 'linear-gradient(to bottom, #800000, #000000)',
  introType: 'BLOOD',
  passive: {
    name: 'Level Zero',
    description: 'Immune to the first fatal blow, staying at 1 HP.'
  },
  moveset: {
    basic: { name: 'Jackal & Casull', duration: 25, hitboxFrame: 5, hitboxSize: { width: 600, height: 20 }, damage: 15, knockback: { x: 10, y: 0 }, energyCost: 0, cooldown: 30 },
    uppercut: { name: 'Release Control', duration: 40, hitboxFrame: 15, hitboxSize: { width: 200, height: 400 }, damage: 30, knockback: { x: 5, y: -20 }, energyCost: 40, cooldown: 100 },
    downslam: { name: 'Hellhound Bite', duration: 35, hitboxFrame: 12, hitboxSize: { width: 200, height: 200 }, damage: 25, knockback: { x: 15, y: 20 }, energyCost: 30, cooldown: 80 },
    special: { name: 'Cromwell Invocation', duration: 150, hitboxFrame: 60, hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, damage: 90, knockback: { x: 0, y: 0 }, energyCost: 100, cooldown: 1800 }
  }
};
