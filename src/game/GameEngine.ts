import { Fighter } from './Fighter';
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, KEYS } from './constants';
import { CharacterConfig, GameMode } from './types';
import { audioManager } from './AudioManager';
export * from './ExtraCharacters';

export const GOJO_CONFIG: CharacterConfig = {
  name: 'The Honored One',
  color: '#8A2BE2', // Blue/Purple
  maxHealth: 100,
  maxEnergy: 100,
  speed: 0.8,
  jumpForce: 18,
  lore: 'Satoru Gojo is the strongest jujutsu sorcerer of the modern era. Possessing both the Six Eyes and the Limitless technique, he stands at the absolute pinnacle of the sorcery world. His presence alone is enough to deter most curses from acting. Despite his immense power, he maintains a playful and often nonchalant attitude, though he is deeply committed to fostering a new generation of strong sorcerers who can one day stand alongside him.',
  introQuote: 'Don\'t worry, I\'m the strongest.',
  victoryQuote: 'Throughout Heaven and Earth, I alone am the honored one.',
  victoryTheme: 'linear-gradient(to bottom, #8A2BE2, #000000)',
  introType: 'VOID',
  passive: {
    name: 'Infinity',
    description: '20% chance to completely ignore any incoming damage.'
  },
  moveset: {
    basic: { 
      name: 'Blue (Pull)', 
      duration: 30, 
      hitboxFrame: 10, 
      hitboxSize: { width: 150, height: 200 }, 
      damage: 5, 
      knockback: { x: -10, y: 0 }, 
      energyCost: 0,
      cooldown: 20,
      description: 'Creates a vacuum that pulls opponents toward the user.'
    },
    uppercut: { 
      name: 'Red (Repel)', 
      duration: 30, 
      hitboxFrame: 15, 
      hitboxSize: { width: 200, height: 100 }, 
      damage: 15, 
      knockback: { x: 25, y: -5 }, 
      energyCost: 30,
      cooldown: 60,
      description: 'Reverses the Limitless to create a powerful repelling force.'
    },
    downslam: { 
      name: 'Hollow Purple', 
      duration: 50, 
      hitboxFrame: 20, 
      hitboxSize: { width: 300, height: 200 }, 
      damage: 45, 
      knockback: { x: 30, y: -10 }, 
      energyCost: 60,
      cooldown: 180,
      description: 'Combines Blue and Red to create an imaginary mass that erases everything in its path.'
    },
    special: { 
      name: 'Infinite Void', 
      duration: 100, 
      hitboxFrame: 10, 
      hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, 
      damage: 33, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'A Domain Expansion that traps the opponent in an endless stream of information, stunning them.'
    },
    special2: {
      name: 'Six Eyes',
      duration: 300,
      hitboxFrame: 0,
      hitboxSize: { width: 0, height: 0 },
      damage: 0,
      knockback: { x: 0, y: 0 },
      energyCost: 40,
      cooldown: 900,
      description: 'Enhances perception, increasing speed and energy regeneration for 5 seconds.'
    },
  }
};

export const SUKUNA_CONFIG: CharacterConfig = {
  name: 'King of Curses',
  color: '#FF4500', // Red/Orange
  maxHealth: 120,
  maxEnergy: 100,
  speed: 0.7,
  jumpForce: 16,
  lore: 'Ryomen Sukuna is the undisputed King of Curses, a legendary being from the Heian Era who was so powerful that his soul had to be split into twenty fingers. A ruthless and sadistic entity of immense power, he seeks only his own amusement through destruction and chaos. His mastery over cursed energy is unparalleled, allowing him to dismantle opponents with invisible slashes or incinerate them with devastating flames.',
  introQuote: 'A new era of curses is beginning.',
  victoryQuote: 'Stand proud. You are strong.',
  victoryTheme: 'linear-gradient(to bottom, #FF4500, #000000)',
  introType: 'SLASH',
  passive: {
    name: 'Reverse Cursed Technique',
    description: 'Regenerates health 2x faster than other sorcerers.'
  },
  moveset: {
    basic: { 
      name: 'Dismantle', 
      duration: 25, 
      hitboxFrame: 10, 
      hitboxSize: { width: 400, height: 80 }, 
      damage: 12, 
      knockback: { x: 15, y: -2 }, 
      energyCost: 0,
      cooldown: 15,
      description: 'A standard slashing attack that cuts through opponents from a distance.'
    },
    uppercut: { 
      name: 'Cleave', 
      duration: 20, 
      hitboxFrame: 10, 
      hitboxSize: { width: 40, height: 100 }, 
      damage: 25, 
      knockback: { x: 10, y: -5 }, 
      energyCost: 20,
      cooldown: 45,
      description: 'A precise slash adjusted to the target\'s toughness, dealing heavy damage at close range.'
    },
    downslam: { 
      name: 'Fuga (Fire Arrow)', 
      duration: 45, 
      hitboxFrame: 20, 
      hitboxSize: { width: 500, height: 80 }, 
      damage: 40, 
      knockback: { x: 25, y: -15 }, 
      energyCost: 40,
      cooldown: 120,
      description: 'Unleashes a devastating arrow of intense flames that incinerates everything.'
    },
    special: { 
      name: 'Malevolent Shrine', 
      duration: 120, 
      hitboxFrame: 40, 
      hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, 
      damage: 60, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'A divine Domain Expansion that relentlessly slashes everything within its range.'
    },
    special2: {
      name: 'Spiderweb',
      duration: 40,
      hitboxFrame: 15,
      hitboxSize: { width: 300, height: 100 },
      damage: 20,
      knockback: { x: 0, y: 20 },
      energyCost: 30,
      cooldown: 180,
      description: 'Smashes the ground with a cleave that spreads like a spiderweb, stunning grounded opponents.'
    },
  }
};

export const VESSEL_CONFIG: CharacterConfig = {
  name: 'Vessel',
  color: '#FFD700', // Gold/Yellow
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.9,
  jumpForce: 20,
  lore: 'Yuji Itadori is a young man with extraordinary physical prowess who became the vessel for Ryomen Sukuna after consuming one of his cursed fingers. Despite the burden of hosting the King of Curses, Yuji remains a kind-hearted and selfless individual who fights to protect others and ensure they receive a "proper death." He possesses immense raw strength and has quickly mastered advanced techniques like Black Flash.',
  introQuote: 'I\'m going to save as many people as I can.',
  victoryQuote: 'I don\'t know how I\'ll feel when I\'m dead, but I don\'t want to regret the way I lived.',
  victoryTheme: 'linear-gradient(to bottom, #FFD700, #000000)',
  introType: 'IMPACT',
  moveset: {
    basic: { 
      name: 'Divergent Fist', 
      duration: 30, 
      hitboxFrame: 10, 
      hitboxSize: { width: 80, height: 80 }, 
      damage: 15, 
      knockback: { x: 10, y: -2 }, 
      energyCost: 0,
      cooldown: 20,
      description: 'A punch where cursed energy flows with a delay, creating a second impact.'
    },
    uppercut: { 
      name: 'Black Flash', 
      duration: 35, 
      hitboxFrame: 15, 
      hitboxSize: { width: 100, height: 100 }, 
      damage: 25, 
      knockback: { x: 20, y: -10 }, 
      energyCost: 0,
      cooldown: 60,
      description: 'A distortion in space created when cursed energy is applied within 0.000001 seconds of a physical hit.'
    },
    downslam: { 
      name: 'Piercing Blood', 
      duration: 40, 
      hitboxFrame: 10, 
      hitboxSize: { width: 600, height: 40 }, 
      damage: 20, 
      knockback: { x: 15, y: 0 }, 
      energyCost: 30,
      cooldown: 120,
      description: 'Compresses blood to its limit and fires it as a high-velocity beam.'
    },
    special: { 
      name: 'Benevolent Shrine', 
      duration: 120, 
      hitboxFrame: 40, 
      hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, 
      damage: 50, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'A unique Domain Expansion that reflects the user\'s growth and mastery over cursed energy.'
    },
    special2: {
      name: 'Manji Kick',
      duration: 35,
      hitboxFrame: 10,
      hitboxSize: { width: 120, height: 80 },
      damage: 22,
      knockback: { x: 25, y: -5 },
      energyCost: 25,
      cooldown: 120,
      description: 'A powerful spinning kick that sends opponents flying.'
    },
  }
};

export const SHADOW_VESSEL_CONFIG: CharacterConfig = {
  name: 'Shadow Vessel',
  color: '#2F4F4F', // Dark Slate Gray
  maxHealth: 100,
  maxEnergy: 120,
  speed: 0.85,
  jumpForce: 19,
  lore: 'Megumi Fushiguro is a descendant of the prestigious Zenin clan and a user of the legendary Ten Shadows Technique. He is a stoic and tactical sorcerer who summons various shikigami from shadows to aid him in battle. While he initially struggled with his own potential, he has grown into a formidable sorcerer capable of expanding an incomplete domain and utilizing the full versatility of his shadows.',
  introQuote: 'I\'ll show you the power of the Ten Shadows.',
  victoryQuote: 'With this treasure, I summon...',
  victoryTheme: 'linear-gradient(to bottom, #2F4F4F, #000000)',
  introType: 'SHADOW',
  passive: {
    name: 'Shadow Storage',
    description: 'Increases maximum energy by 50% and speeds up energy regeneration.'
  },
  moveset: {
    basic: { 
      name: 'Divine Dog: Totality', 
      duration: 35, 
      hitboxFrame: 10, 
      hitboxSize: { width: 70, height: 50 }, 
      damage: 12, 
      knockback: { x: 8, y: -2 }, 
      energyCost: 0,
      cooldown: 0,
      description: 'Summons a powerful wolf shikigami to bite the opponent.'
    },
    uppercut: { 
      name: 'Nue', 
      duration: 40, 
      hitboxFrame: 12, 
      hitboxSize: { width: 80, height: 80 }, 
      damage: 18, 
      knockback: { x: 5, y: -12 }, 
      energyCost: 20,
      cooldown: 45,
      description: 'Summons an owl-like shikigami that strikes from above with electricity.'
    },
    downslam: { 
      name: 'Shadow Step', 
      duration: 65, 
      hitboxFrame: 55, 
      hitboxSize: { width: 180, height: 180 }, 
      damage: 32, 
      knockback: { x: 5, y: -18 }, 
      energyCost: 40,
      cooldown: 90,
      description: 'The user sinks into their shadow and emerges underneath the opponent with a massive surprise strike.'
    },
    special: { 
      name: 'Chimera Shadow Garden', 
      duration: 180, 
      hitboxFrame: 10, 
      hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, 
      damage: 0.5, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'An incomplete Domain Expansion that floods the area with shadows, allowing for multiple shikigami summons.'
    },
    special2: {
      name: 'Rabbit Escape',
      duration: 60,
      hitboxFrame: 5,
      hitboxSize: { width: 300, height: 100 },
      damage: 5,
      knockback: { x: 2, y: 0 },
      energyCost: 30,
      cooldown: 90,
      description: 'Summons a swarm of rabbits to distract and overwhelm the opponent.'
    },
    special3: {
      name: 'Orochi',
      duration: 50,
      hitboxFrame: 15,
      hitboxSize: { width: 200, height: 100 },
      damage: 30,
      knockback: { x: 15, y: -5 },
      energyCost: 50,
      cooldown: 180,
      description: 'Summons a giant serpent to strike from the shadows with massive force.'
    },
    special4: {
      name: 'Eight-Handled Wheel: Mahoraga',
      duration: 240,
      hitboxFrame: 60,
      hitboxSize: { width: 150, height: 200 },
      damage: 80,
      knockback: { x: 30, y: -10 },
      energyCost: 100,
      cooldown: 1800,
      description: 'With this treasure, I summon the Divine General Mahoraga to absolute annihilation.'
    }
  }
};

export const BLOOD_MANIPULATOR_CONFIG: CharacterConfig = {
  name: 'Blood Manipulator',
  color: '#800000', // Maroon/Blood Red
  maxHealth: 100,
  maxEnergy: 100,
  speed: 0.75,
  jumpForce: 17,
  lore: 'Choso is the eldest of the Cursed Womb: Death Paintings, a half-human, half-curse entity. He is a master of the Kamo clan\'s Blood Manipulation technique, which he can use without the risk of blood loss due to his unique physiology. Deeply devoted to his younger brothers, Choso fights with a fierce intensity, using his own blood to create devastating projectiles and close-range weapons.',
  introQuote: 'My blood will be your downfall.',
  victoryQuote: 'My blood is my weapon, and your end.',
  victoryTheme: 'linear-gradient(to bottom, #800000, #000000)',
  introType: 'BLOOD',
  passive: {
    name: 'Blood Conversion',
    description: 'Converts 20% of damage taken into cursed energy.'
  },
  moveset: {
    basic: { 
      name: 'Piercing Blood', 
      duration: 25, 
      hitboxFrame: 5, 
      hitboxSize: { width: 600, height: 20 }, 
      damage: 12, 
      knockback: { x: 15, y: 0 }, 
      energyCost: 0,
      cooldown: 30,
      description: 'Fires a high-velocity beam of blood from the hands.'
    },
    uppercut: { 
      name: 'Blood Daggers', 
      duration: 30, 
      hitboxFrame: 10, 
      hitboxSize: { width: 100, height: 100 }, 
      damage: 18, 
      knockback: { x: 10, y: -5 }, 
      energyCost: 20,
      cooldown: 40,
      description: 'Creates blood daggers for melee strikes. Press again to throw them.'
    },
    downslam: { 
      name: 'Blood Rain', 
      duration: 60, 
      hitboxFrame: 10, 
      hitboxSize: { width: 400, height: 400 }, 
      damage: 25, 
      knockback: { x: 0, y: 5 }, 
      energyCost: 40,
      cooldown: 150,
      description: 'Shoots an orb of blood into the sky that rains down on the battlefield.'
    },
    special: { 
      name: 'Plasma Wave', 
      duration: 150, 
      hitboxFrame: 120, // 2 second delay (120 frames)
      hitboxSize: { width: 800, height: 150 }, 
      damage: 55, 
      knockback: { x: 40, y: -10 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'Charges a massive wave of plasma blood for 2 seconds before unleashing it.'
    },
    special2: {
      name: 'Supernova',
      duration: 40,
      hitboxFrame: 10,
      hitboxSize: { width: 250, height: 250 },
      damage: 30,
      knockback: { x: 15, y: -15 },
      energyCost: 45,
      cooldown: 300,
      description: 'Compresses blood orbs that explode in all directions.'
    },
  }
};

export const RYU_CONFIG: CharacterConfig = {
  name: 'Canon Guy',
  color: '#00BFFF', // Deep Sky Blue
  maxHealth: 115,
  maxEnergy: 100,
  speed: 0.7,
  jumpForce: 16,
  lore: 'Ishigori Ryu is a sorcerer from the past who was reincarnated for the Culling Game. He holds the record for the highest cursed energy output in history, which he channels through his unique pompadour-shaped cannon. Ryu is a man who seeks "dessert"—a battle so satisfying and intense that it leaves him completely fulfilled. He fights with overwhelming power and a flamboyant style.',
  introQuote: 'I hope you\'re ready for a high-output battle.',
  victoryQuote: 'I\'m full... that was a great dessert.',
  victoryTheme: 'linear-gradient(to bottom, #00BFFF, #000000)',
  introType: 'VOID',
  passive: {
    name: 'High Output',
    description: 'Special moves cost 20% less energy.'
  },
  moveset: {
    basic: { 
      name: 'Granite Blast', 
      duration: 35, 
      hitboxFrame: 15, 
      hitboxSize: { width: 500, height: 60 }, 
      damage: 18, 
      knockback: { x: 20, y: -2 }, 
      energyCost: 0,
      cooldown: 25,
      description: 'Fires a powerful blast of cursed energy from his hair.'
    },
    uppercut: { 
      name: 'Barrage', 
      duration: 60, 
      hitboxFrame: 10, 
      hitboxSize: { width: 100, height: 100 }, 
      damage: 25, 
      knockback: { x: 15, y: -10 }, 
      energyCost: 25,
      cooldown: 50,
      description: 'Unleashes a flurry of 5 heavy punches on the opponent.'
    },
    downslam: { 
      name: 'Air Blast', 
      duration: 45, 
      hitboxFrame: 20, 
      hitboxSize: { width: 400, height: 400 }, 
      damage: 30, 
      knockback: { x: 0, y: 15 }, 
      energyCost: 35,
      cooldown: 100,
      description: 'Jumps into the air and fires a massive blast downward.'
    },
    special: { 
      name: 'Maximum Output', 
      duration: 120, 
      hitboxFrame: 30, 
      hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, 
      damage: 55, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'A Domain Expansion that floods the area with high-output energy blasts.'
    },
    special2: {
      name: 'Discharge',
      duration: 45,
      hitboxFrame: 10,
      hitboxSize: { width: 150, height: 150 },
      damage: 20,
      knockback: { x: 10, y: -10 },
      energyCost: 30,
      cooldown: 120,
      description: 'A close-range explosion of cursed energy from the entire body.'
    },
  }
};

export const MAKI_CONFIG: CharacterConfig = {
  name: 'Heavenly Restriction',
  color: '#228B22', // Forest Green
  maxHealth: 300,
  maxEnergy: 0, // No cursed energy
  speed: 1.1,
  jumpForce: 22,
  lore: 'Maki Zenin is a sorcerer born into the Zenin clan with zero cursed energy due to a Heavenly Restriction. In exchange, she possesses superhuman physical strength, speed, and senses that far surpass normal humans. After fully realizing her potential, she has become a "demon" on the battlefield, capable of seeing the invisible and wielding cursed tools with lethal precision, proving that strength isn\'t solely defined by cursed energy.',
  introQuote: 'I don\'t need cursed energy to be a sorcerer.',
  victoryQuote: 'Strength isn\'t just about cursed energy.',
  victoryTheme: 'linear-gradient(to bottom, #228B22, #000000)',
  introType: 'HEAVENLY',
  passive: {
    name: 'Heavenly Restriction',
    description: 'No cursed energy, but 25% higher physical damage and 15% faster movement.'
  },
  moveset: {
    basic: { 
      name: 'Playful Cloud', 
      duration: 25, 
      hitboxFrame: 10, 
      hitboxSize: { width: 150, height: 100 }, 
      damage: 18, 
      knockback: { x: 15, y: -5 }, 
      energyCost: 0,
      cooldown: 15,
      description: 'A powerful strike with the cursed tool Playful Cloud.'
    },
    uppercut: { 
      name: 'Dragon Bone', 
      duration: 30, 
      hitboxFrame: 12, 
      hitboxSize: { width: 120, height: 180 }, 
      damage: 22, 
      knockback: { x: 10, y: -15 }, 
      energyCost: 0,
      cooldown: 30,
      description: 'An upward slash with the Dragon Bone sword.'
    },
    downslam: { 
      name: 'Soul Liberation', 
      duration: 40, 
      hitboxFrame: 15, 
      hitboxSize: { width: 200, height: 100 }, 
      damage: 35, 
      knockback: { x: 20, y: 10 }, 
      energyCost: 0,
      cooldown: 60,
      description: 'A devastating downward strike that ignores physical toughness.'
    },
    special: { 
      name: 'Zero Cursed Energy', 
      duration: 80, 
      hitboxFrame: 10, 
      hitboxSize: { width: 400, height: 150 }, 
      damage: 45, 
      knockback: { x: 30, y: -10 }, 
      energyCost: 0,
      cooldown: 300,
      description: 'A high-speed dash and strike that catches opponents off guard.'
    },
    special2: {
      name: 'Split Soul Katana',
      duration: 40,
      hitboxFrame: 15,
      hitboxSize: { width: 180, height: 100 },
      damage: 40,
      knockback: { x: 20, y: -5 },
      energyCost: 0,
      cooldown: 420,
      description: 'A strike that ignores the opponent\'s blocking and physical defenses.'
    },
  }
};

export const YUTA_CONFIG: CharacterConfig = {
  name: 'Cursed Child',
  color: '#FFFFFF', // White/Silver
  maxHealth: 110,
  maxEnergy: 120, // High energy
  speed: 0.85,
  jumpForce: 18,
  lore: 'Yuta Okkotsu is a special grade jujutsu sorcerer who was initially haunted by the vengeful spirit of his childhood friend, Rika Orimoto. He possesses an almost bottomless pool of cursed energy and the rare ability to unconditionally copy other sorcerers\' techniques. After training overseas, Yuta has returned as a calm and incredibly powerful sorcerer, fighting with a combination of expert swordsmanship and Rika\'s overwhelming support.',
  introQuote: 'I\'ll use everything I have to protect my friends.',
  victoryQuote: 'This is pure love.',
  victoryTheme: 'linear-gradient(to bottom, #FFFFFF, #000000)',
  introType: 'DARKNESS',
  passive: {
    name: 'Rika\'s Protection',
    description: 'Gains a temporary shield that absorbs 20 damage when energy reaches 100%.'
  },
  moveset: {
    basic: { 
      name: 'Copy', 
      duration: 30, 
      hitboxFrame: 10, 
      hitboxSize: { width: 100, height: 80 }, 
      damage: 10, 
      knockback: { x: 10, y: -2 }, 
      energyCost: 0,
      cooldown: 60,
      description: 'A slash that copies the opponent\'s last used ability if it hits.'
    },
    uppercut: { 
      name: 'Cursed Speech', 
      duration: 40, 
      hitboxFrame: 10, 
      hitboxSize: { width: 300, height: 300 }, 
      damage: 5, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 30,
      cooldown: 120,
      description: 'A large AOE attack that stuns the opponent.'
    },
    downslam: { 
      name: 'True Love Beam', 
      duration: 60, 
      hitboxFrame: 20, 
      hitboxSize: { width: 600, height: 100 }, 
      damage: 40, 
      knockback: { x: 20, y: -5 }, 
      energyCost: 50,
      cooldown: 180,
      description: 'Summons Rika to fire a massive beam of cursed energy.'
    },
    special: { 
      name: 'Authentic Mutual Love', 
      duration: 100, 
      hitboxFrame: 10, 
      hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, 
      damage: 20, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'A Domain Expansion that leaves swords on the ground with copied techniques.'
    },
    special2: {
      name: 'Thin Ice Breaker',
      duration: 40,
      hitboxFrame: 15,
      hitboxSize: { width: 250, height: 250 },
      damage: 30,
      knockback: { x: 10, y: 20 },
      energyCost: 40,
      cooldown: 180,
      description: 'A copied technique that cracks the sky to create a powerful blast of air.'
    },
  }
};

export const URO_CONFIG: CharacterConfig = {
  name: 'Sky Manipulator',
  color: '#FF69B4', // Hot Pink
  maxHealth: 100,
  maxEnergy: 100,
  speed: 0.8,
  jumpForce: 18,
  lore: 'Takako Uro is a sorcerer from the past who served as the captain of the Sun, Moon, and Stars Squad. She possesses the ability to manipulate the sky as if it were a physical surface, allowing her to fly, distort space, and reflect attacks. Reincarnated for the Culling Game, she is a fierce and experienced warrior who views the world with a cynical perspective, having been betrayed in her previous life.',
  introQuote: 'The sky is my surface.',
  victoryQuote: 'You couldn\'t even touch the sky.',
  victoryTheme: 'linear-gradient(to bottom, #FF69B4, #000000)',
  introType: 'VOID',
  passive: {
    name: 'Sky Walk',
    description: 'Can perform up to 3 jumps in mid-air.'
  },
  moveset: {
    basic: { 
      name: 'Flight', 
      duration: 420, // 7 seconds at 60fps
      hitboxFrame: 1, 
      hitboxSize: { width: 80, height: 80 }, 
      damage: 15, 
      knockback: { x: 20, y: -5 }, 
      energyCost: 30,
      cooldown: 600,
      description: 'Fly through the air for 7 seconds. Ramming into opponents deals damage and ends flight.'
    },
    uppercut: { 
      name: 'Sky Counter', 
      duration: 180, // 3 seconds at 60fps
      hitboxFrame: 1, 
      hitboxSize: { width: 100, height: 150 }, 
      damage: 0, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 20,
      cooldown: 300,
      description: 'Enter a defensive stance. If hit, reflect the damage back to the opponent.'
    },
    downslam: { 
      name: 'Thin Ice Breaker', 
      duration: 40, 
      hitboxFrame: 15, 
      hitboxSize: { width: 300, height: 300 }, 
      damage: 35, 
      knockback: { x: 10, y: 20 }, 
      energyCost: 40,
      cooldown: 120,
      description: 'Cracks the sky to create a powerful blast of air.'
    },
    special: { 
      name: 'Sky Surface', 
      duration: 120, 
      hitboxFrame: 10, 
      hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, 
      damage: 40, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'A Domain Expansion where the sky acts like a surface, crushing the opponent.'
    },
    special2: {
      name: 'Spatial Distortion',
      duration: 30,
      hitboxFrame: 0,
      hitboxSize: { width: 0, height: 0 },
      damage: 0,
      knockback: { x: 0, y: 0 },
      energyCost: 30,
      cooldown: 300,
      description: 'Distorts space to instantly teleport behind the opponent.'
    },
  }
};

export const HIGURUMA_CONFIG: CharacterConfig = {
  name: 'Cursed Lawyer',
  color: '#4B0082', // Indigo/Dark Purple
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.75,
  jumpForce: 17,
  lore: 'Hiromi Higuruma is a genius lawyer who awakened to sorcery during the Culling Game. In just twelve days, he reached the level of a grade 1 sorcerer through sheer talent and intellect. His technique involves a shikigami named Judgeman and a domain that enforces a non-violent trial. Depending on the verdict, Higuruma can confiscate an opponent\'s technique or even sentence them to death with the Executioner\'s Sword.',
  introQuote: 'Court is now in session.',
  victoryQuote: 'The verdict is guilty.',
  victoryTheme: 'linear-gradient(to bottom, #4B0082, #000000)',
  introType: 'DARKNESS',
  passive: {
    name: 'Legal Precedent',
    description: 'Basic attacks drain 5 energy from the opponent on hit.'
  },
  moveset: {
    basic: { 
      name: 'Gavel Smash', 
      duration: 30, 
      hitboxFrame: 15, 
      hitboxSize: { width: 120, height: 120 }, 
      damage: 15, 
      knockback: { x: 5, y: 15 }, 
      energyCost: 0,
      cooldown: 20,
      description: 'Smashes the gavel into the ground, dealing damage to nearby opponents.'
    },
    uppercut: { 
      name: 'Gavel Throw', 
      duration: 40, 
      hitboxFrame: 10, 
      hitboxSize: { width: 400, height: 40 }, 
      damage: 18, 
      knockback: { x: 20, y: -2 }, 
      energyCost: 20,
      cooldown: 60,
      description: 'Throws the gavel horizontally as a projectile.'
    },
    downslam: { 
      name: 'Justice Grab', 
      duration: 45, 
      hitboxFrame: 15, 
      hitboxSize: { width: 150, height: 100 }, 
      damage: 10, 
      knockback: { x: -15, y: 0 }, 
      energyCost: 30,
      cooldown: 90,
      description: 'Extends the gavel to grab and pull the opponent closer.'
    },
    special: { 
      name: 'Deadly Sentencing', 
      duration: 150, 
      hitboxFrame: 10, 
      hitboxSize: { width: GAME_WIDTH, height: GAME_HEIGHT }, 
      damage: 10, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'A Domain Expansion that puts the opponent on trial, potentially confiscating their cursed energy.'
    },
    special2: {
      name: 'Confiscation',
      duration: 40,
      hitboxFrame: 10,
      hitboxSize: { width: 150, height: 100 },
      damage: 5,
      knockback: { x: 5, y: 0 },
      energyCost: 40,
      cooldown: 480,
      description: 'Judgeman declares a minor crime, disabling the opponent\'s basic attacks for 4 seconds.'
    },
  }
};

export const ANGEL_CONFIG: CharacterConfig = {
  name: 'Angel',
  color: '#F0F8FF', // Alice Blue
  maxHealth: 100,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 20,
  lore: 'Angel is an ancient sorcerer from the Heian era who coexists within the body of Hana Kurusu. Her primary goal is the total elimination of all reincarnated sorcerers, whom she views as "fallen" beings who defy the natural order. She wields the power of "Jacob\'s Ladder," a technique capable of nullifying any and all cursed techniques and seals, making her a direct counter to even the most powerful entities.',
  introQuote: 'We shall purify all that is cursed.',
  victoryQuote: 'The light has prevailed.',
  victoryTheme: 'linear-gradient(to bottom, #F0F8FF, #FFD700)',
  introType: 'VOID',
  passive: {
    name: 'Nullification',
    description: 'Special moves have a 15% chance to lock the opponent\'s abilities for 2 seconds.'
  },
  moveset: {
    basic: { 
      name: 'Wing Strike', 
      duration: 30, 
      hitboxFrame: 10, 
      hitboxSize: { width: 120, height: 100 }, 
      damage: 12, 
      knockback: { x: 15, y: -5 }, 
      energyCost: 0,
      cooldown: 20,
      description: 'Strikes the opponent with powerful angelic wings.'
    },
    uppercut: { 
      name: 'Purification', 
      duration: 40, 
      hitboxFrame: 15, 
      hitboxSize: { width: 80, height: 80 }, 
      damage: 15, 
      knockback: { x: 5, y: -5 }, 
      energyCost: 30,
      cooldown: 180, // 3 seconds
      description: 'A punch that stuns the opponent for 2 seconds.'
    },
    downslam: { 
      name: 'Destiny', 
      duration: 50, 
      hitboxFrame: 10, 
      hitboxSize: { width: 150, height: 100 }, 
      damage: 20, 
      knockback: { x: 20, y: -5 }, 
      energyCost: 40,
      cooldown: 240, // 4 seconds
      description: 'Dashes into the opponent, locking their abilities for 3 seconds.'
    },
    special: { 
      name: 'Maximum Output', 
      duration: 150, 
      hitboxFrame: 60, 
      hitboxSize: { width: 400, height: GAME_HEIGHT }, 
      damage: 50, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 600,
      description: 'Flies into the air and unleashes a massive pillar of light.'
    },
    special2: {
      name: 'Trumpet of Revelation',
      duration: 60,
      hitboxFrame: 20,
      hitboxSize: { width: 300, height: 300 },
      damage: 25,
      knockback: { x: 0, y: 0 },
      energyCost: 50,
      cooldown: 360,
      description: 'A holy sound that stuns and damages all nearby enemies.'
    },
  }
};

export const STAR_RAGE_CONFIG: CharacterConfig = {
  name: 'Star Rage',
  color: '#FFD700', // Gold
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.8,
  jumpForce: 18,
  lore: 'Yuki Tsukumo, a special grade sorcerer who can add virtual mass to herself and her shikigami, Garuda.',
  introQuote: 'What kind of girls do you like?',
  victoryQuote: 'Mass is power.',
  victoryTheme: 'linear-gradient(to bottom, #FFD700, #000000)',
  moveset: {
    basic: { 
      name: 'Punch', 
      duration: 35, 
      hitboxFrame: 15, 
      hitboxSize: { width: 100, height: 100 }, 
      damage: 20, 
      knockback: { x: 30, y: -10 }, 
      energyCost: 0,
      cooldown: 30,
      description: 'A massive punch with virtual mass that has large knockback.'
    },
    uppercut: { 
      name: 'Kick', 
      duration: 40, 
      hitboxFrame: 15, 
      hitboxSize: { width: 120, height: 120 }, 
      damage: 25, 
      knockback: { x: 35, y: -15 }, 
      energyCost: 20,
      cooldown: 45,
      description: 'A powerful kick with virtual mass that has large knockback.'
    },
    downslam: { 
      name: 'Garuda', 
      duration: 45, 
      hitboxFrame: 10, 
      hitboxSize: { width: 150, height: 100 }, 
      damage: 18, 
      knockback: { x: 25, y: -5 }, 
      energyCost: 30,
      cooldown: 90,
      description: 'Kicks her shikigami, Garuda, towards the opponent at high speeds.'
    },
    special: { 
      name: 'Black Hole', 
      duration: 180, 
      hitboxFrame: 60, 
      hitboxSize: { width: 600, height: 600 }, 
      damage: 500, 
      knockback: { x: 0, y: 0 }, 
      energyCost: 100,
      cooldown: 1200,
      description: 'Turns into a black hole, absorbing everything. Costs 50% of max health.'
    },
    special2: {
      name: 'Garuda Ball',
      duration: 50,
      hitboxFrame: 10,
      hitboxSize: { width: 150, height: 150 },
      damage: 25,
      knockback: { x: 20, y: -10 },
      energyCost: 35,
      cooldown: 180,
      description: 'Kicks Garuda who turns into a heavy ball, bouncing off walls and opponents.'
    },
  }
};

export const GOLDEN_FLASH_CONFIG: CharacterConfig = {
  name: 'Golden Flash',
  color: '#FFD700',
  maxHealth: 100,
  maxEnergy: 120,
  speed: 1.2,
  jumpForce: 20,
  lore: 'The Fourth Hokage, known for his unmatched speed and the Flying Raijin technique. He can teleport instantly to his marked kunai.',
  introQuote: 'I\'ll finish this in a flash.',
  victoryQuote: 'Speed is the ultimate weapon.',
  victoryTheme: 'linear-gradient(to bottom, #FFD700, #FFFFFF)',
  passive: {
    name: 'Flying Raijin',
    description: '15% chance to dodge any attack and instantly counter-attack.'
  },
  moveset: {
    basic: {
      name: 'Kunai Strike',
      duration: 25,
      hitboxFrame: 10,
      hitboxSize: { width: 80, height: 60 },
      damage: 12,
      knockback: { x: 15, y: -5 },
      energyCost: 0,
      cooldown: 20,
      description: 'A lightning-fast strike with a three-pronged kunai.'
    },
    uppercut: {
      name: 'Teleport Kick',
      duration: 35,
      hitboxFrame: 12,
      hitboxSize: { width: 90, height: 100 },
      damage: 18,
      knockback: { x: 10, y: -25 },
      energyCost: 15,
      cooldown: 40,
      description: 'Teleports above the opponent and delivers a powerful downward kick.'
    },
    downslam: {
      name: 'Raijin Slam',
      duration: 40,
      hitboxFrame: 15,
      hitboxSize: { width: 120, height: 80 },
      damage: 20,
      knockback: { x: 20, y: 15 },
      energyCost: 25,
      cooldown: 60,
      description: 'Slams a kunai into the ground, creating a shockwave of yellow lightning.'
    },
    special: {
      name: 'Rasengan',
      duration: 60,
      hitboxFrame: 30,
      hitboxSize: { width: 150, height: 150 },
      damage: 35,
      knockback: { x: 40, y: -20 },
      energyCost: 50,
      cooldown: 240,
      description: 'Forms a spinning ball of chakra that deals massive damage and knockback.'
    },
    special2: {
      name: 'Flying Raijin Level 2',
      duration: 50,
      hitboxFrame: 10,
      hitboxSize: { width: 200, height: 200 },
      damage: 45,
      knockback: { x: 50, y: -30 },
      energyCost: 80,
      cooldown: 480,
      description: 'Teleports behind the enemy and slams a Rasengan into their back.'
    }
  }
};

export const RUBBER_CAPTAIN_CONFIG: CharacterConfig = {
  name: 'Rubber Captain',
  color: '#FF0000',
  maxHealth: 130,
  maxEnergy: 100,
  speed: 0.9,
  jumpForce: 22,
  lore: 'A pirate who ate the Gomu Gomu no Mi, turning his body into rubber. He dreams of finding the ultimate treasure and becoming the Pirate King.',
  introQuote: 'I\'m gonna be the Pirate King!',
  victoryQuote: 'That was a great fight! I\'m hungry now.',
  victoryTheme: 'linear-gradient(to bottom, #FF0000, #FFFF00)',
  passive: {
    name: 'Rubber Body',
    description: 'Takes 25% less damage from physical strikes and projectiles.'
  },
  moveset: {
    basic: {
      name: 'Gomu Gomu no Pistol',
      duration: 35,
      hitboxFrame: 15,
      hitboxSize: { width: 200, height: 50 },
      damage: 15,
      knockback: { x: 25, y: -5 },
      energyCost: 0,
      cooldown: 30,
      description: 'Stretches his arm for a long-range punch.'
    },
    uppercut: {
      name: 'Gomu Gomu no Gatling',
      duration: 60,
      hitboxFrame: 10,
      hitboxSize: { width: 150, height: 150 },
      damage: 25,
      knockback: { x: 20, y: -10 },
      energyCost: 20,
      cooldown: 90,
      description: 'Unleashes a barrage of rapid-fire punches.'
    },
    downslam: {
      name: 'Gomu Gomu no Stamp',
      duration: 45,
      hitboxFrame: 20,
      hitboxSize: { width: 100, height: 150 },
      damage: 22,
      knockback: { x: 10, y: 30 },
      energyCost: 25,
      cooldown: 75,
      description: 'Stretches his leg high and slams it down on the opponent.'
    },
    special: {
      name: 'Gomu Gomu no Bazooka',
      duration: 70,
      hitboxFrame: 40,
      hitboxSize: { width: 250, height: 100 },
      damage: 40,
      knockback: { x: 60, y: -10 },
      energyCost: 45,
      cooldown: 300,
      description: 'Stretches both arms back and launches a devastating double-palm strike.'
    },
    special2: {
      name: 'Gear Fourth: Kong Gun',
      duration: 90,
      hitboxFrame: 50,
      hitboxSize: { width: 300, height: 300 },
      damage: 55,
      knockback: { x: 80, y: -40 },
      energyCost: 90,
      cooldown: 600,
      description: 'Compresses his arm and releases a massive, explosive punch.'
    }
  }
};

export const PRINCE_OF_PRIDE_CONFIG: CharacterConfig = {
  name: 'Prince of Pride',
  color: '#0000FF',
  maxHealth: 115,
  maxEnergy: 150,
  speed: 1.0,
  jumpForce: 19,
  lore: 'The prince of a fallen warrior race. His pride is his greatest strength and his greatest weakness. He never stops training to surpass his rival.',
  introQuote: 'You\'re fighting a Saiyan Prince!',
  victoryQuote: 'Hmph. Just as I expected.',
  victoryTheme: 'linear-gradient(to bottom, #0000FF, #000000)',
  passive: {
    name: 'Saiyan Pride',
    description: 'Damage dealt increases by up to 50% as health decreases.'
  },
  moveset: {
    basic: {
      name: 'Rapid Ki Blast',
      duration: 30,
      hitboxFrame: 10,
      hitboxSize: { width: 150, height: 40 },
      damage: 14,
      knockback: { x: 15, y: -5 },
      energyCost: 5,
      cooldown: 20,
      description: 'Fires a quick succession of energy blasts.'
    },
    uppercut: {
      name: 'Galick Gun',
      duration: 50,
      hitboxFrame: 25,
      hitboxSize: { width: 200, height: 120 },
      damage: 28,
      knockback: { x: 30, y: -20 },
      energyCost: 30,
      cooldown: 120,
      description: 'Charges a purple energy beam and fires it at the opponent.'
    },
    downslam: {
      name: 'Big Bang Attack',
      duration: 60,
      hitboxFrame: 30,
      hitboxSize: { width: 180, height: 180 },
      damage: 32,
      knockback: { x: 20, y: 40 },
      energyCost: 40,
      cooldown: 180,
      description: 'Launches a powerful sphere of energy that explodes on impact.'
    },
    special: {
      name: 'Final Flash',
      duration: 120,
      hitboxFrame: 60,
      hitboxSize: { width: 800, height: 200 },
      damage: 50,
      knockback: { x: 100, y: -10 },
      energyCost: 80,
      cooldown: 600,
      description: 'Unleashes a massive, screen-wide yellow energy beam.'
    },
    special2: {
      name: 'Final Explosion',
      duration: 150,
      hitboxFrame: 40,
      hitboxSize: { width: 600, height: 600 },
      damage: 80,
      knockback: { x: 0, y: 0 },
      energyCost: 150,
      cooldown: 1200,
      description: 'Releases all energy in a massive explosion. Deals damage to self.'
    }
  }
};

export const NANAMI_CONFIG: CharacterConfig = {
  name: 'Ratio Sorcerer',
  color: '#FFD700',
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.75,
  jumpForce: 17,
  lore: 'A former salaryman turned Grade 1 Jujutsu Sorcerer. He adheres to a strict schedule and uses his Ratio Technique to find weak points in his enemies.',
  introQuote: 'I hate overtime.',
  victoryQuote: 'I\'m going home now.',
  victoryTheme: 'linear-gradient(to bottom, #FFD700, #000000)',
  passive: {
    name: 'Ratio Technique',
    description: '30% chance to deal 70% extra damage on any hit (7:3 ratio).'
  },
  moveset: {
    basic: {
      name: 'Ratio Strike',
      duration: 25,
      hitboxFrame: 8,
      hitboxSize: { width: 80, height: 60 },
      damage: 15,
      knockback: { x: 15, y: -2 },
      energyCost: 0,
      cooldown: 15
    },
    uppercut: {
      name: '7:3 Vertical',
      duration: 35,
      hitboxFrame: 12,
      hitboxSize: { width: 70, height: 120 },
      damage: 20,
      knockback: { x: 5, y: -20 },
      energyCost: 15,
      cooldown: 40
    },
    downslam: {
      name: 'Overtime Smash',
      duration: 45,
      hitboxFrame: 20,
      hitboxSize: { width: 100, height: 80 },
      damage: 25,
      knockback: { x: 10, y: 30 },
      energyCost: 20,
      cooldown: 60
    },
    special: {
      name: 'Collapse',
      duration: 60,
      hitboxFrame: 30,
      hitboxSize: { width: 200, height: 200 },
      damage: 40,
      knockback: { x: 40, y: -5 },
      energyCost: 50,
      cooldown: 300
    }
  }
};

export const MAHITO_CONFIG: CharacterConfig = {
  name: 'Idle Curse',
  color: '#ADD8E6',
  maxHealth: 130,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 20,
  lore: 'A curse born from human hatred. He can reshape souls and manipulate his own body at will.',
  introQuote: 'Humans are just sacks of flesh.',
  victoryQuote: 'Your soul was delicious.',
  victoryTheme: 'linear-gradient(to bottom, #ADD8E6, #800080)',
  passive: {
    name: 'Soul Perception',
    description: 'Attacks have a 10% chance to stun the opponent for 1 second.'
  },
  moveset: {
    basic: {
      name: 'Soul Swipe',
      duration: 30,
      hitboxFrame: 10,
      hitboxSize: { width: 100, height: 60 },
      damage: 12,
      knockback: { x: 10, y: -2 },
      energyCost: 0,
      cooldown: 20
    },
    uppercut: {
      name: 'Body Repel',
      duration: 40,
      hitboxFrame: 15,
      hitboxSize: { width: 80, height: 150 },
      damage: 18,
      knockback: { x: 5, y: -25 },
      energyCost: 20,
      cooldown: 50
    },
    downslam: {
      name: 'Multi-Soul Smash',
      duration: 50,
      hitboxFrame: 25,
      hitboxSize: { width: 150, height: 100 },
      damage: 22,
      knockback: { x: 0, y: 35 },
      energyCost: 30,
      cooldown: 80
    },
    special: {
      name: 'Idle Transfiguration',
      duration: 70,
      hitboxFrame: 10,
      hitboxSize: { width: 300, height: 300 },
      damage: 45,
      knockback: { x: 20, y: -20 },
      energyCost: 80,
      cooldown: 400
    }
  }
};

export const JOGO_CONFIG: CharacterConfig = {
  name: 'Volcanic Spirit',
  color: '#FF4500',
  maxHealth: 90,
  maxEnergy: 120,
  speed: 0.8,
  jumpForce: 18,
  lore: 'The disaster curse of fire and earth. He believes curses are the true humans.',
  introQuote: 'Everything will burn!',
  victoryQuote: 'Ashes to ashes.',
  victoryTheme: 'linear-gradient(to bottom, #FF4500, #FFFF00)',
  passive: {
    name: 'Intense Heat',
    description: 'Deals 2 damage per second to nearby opponents.'
  },
  moveset: {
    basic: {
      name: 'Fire Bolt',
      duration: 30,
      hitboxFrame: 12,
      hitboxSize: { width: 250, height: 40 },
      damage: 18,
      knockback: { x: 15, y: -2 },
      energyCost: 5,
      cooldown: 20
    },
    uppercut: {
      name: 'Ember Insect',
      duration: 40,
      hitboxFrame: 15,
      hitboxSize: { width: 120, height: 120 },
      damage: 24,
      knockback: { x: 10, y: -20 },
      energyCost: 25,
      cooldown: 60
    },
    downslam: {
      name: 'Disaster Flame',
      duration: 50,
      hitboxFrame: 20,
      hitboxSize: { width: 200, height: 80 },
      damage: 28,
      knockback: { x: 15, y: 25 },
      energyCost: 35,
      cooldown: 90
    },
    special: {
      name: 'Maximum Meteor',
      duration: 90,
      hitboxFrame: 60,
      hitboxSize: { width: 400, height: 400 },
      damage: 60,
      knockback: { x: 50, y: -30 },
      energyCost: 100,
      cooldown: 600
    }
  }
};

export const TOJI_CONFIG: CharacterConfig = {
  name: 'The Sorcerer Killer',
  color: '#333333',
  maxHealth: 110,
  maxEnergy: 50, // Low energy because he doesn't use cursed energy
  speed: 1.2,
  jumpForce: 24,
  lore: 'A man born with zero cursed energy. He uses his peak physical prowess and specialized tools to hunt the strongest sorcerers.',
  introQuote: 'I\'ll work for free this time.',
  victoryQuote: 'Don\'t take it personally.',
  victoryTheme: 'linear-gradient(to bottom, #333333, #00FF00)',
  passive: {
    name: 'Heavenly Restriction',
    description: 'Insane speed and jump height. Immune to domain stuns.'
  },
  moveset: {
    basic: {
      name: 'Inverted Spear Strike',
      duration: 20,
      hitboxFrame: 6,
      hitboxSize: { width: 90, height: 60 },
      damage: 16,
      knockback: { x: 20, y: -2 },
      energyCost: 0,
      cooldown: 10
    },
    uppercut: {
      name: 'Split Soul Upper',
      duration: 30,
      hitboxFrame: 10,
      hitboxSize: { width: 100, height: 120 },
      damage: 22,
      knockback: { x: 10, y: -25 },
      energyCost: 0,
      cooldown: 30
    },
    downslam: {
      name: 'Playful Cloud Slam',
      duration: 40,
      hitboxFrame: 15,
      hitboxSize: { width: 120, height: 100 },
      damage: 30,
      knockback: { x: 15, y: 35 },
      energyCost: 0,
      cooldown: 50
    },
    special: {
      name: 'Worm Cursed Spirit',
      duration: 50,
      hitboxFrame: 20,
      hitboxSize: { width: 300, height: 150 },
      damage: 35,
      knockback: { x: 40, y: -10 },
      energyCost: 40,
      cooldown: 200
    }
  }
};

export const ICHIGO_CONFIG: CharacterConfig = {
  name: 'Soul Reaper',
  color: '#FFA500',
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.9,
  jumpForce: 20,
  lore: 'A human with the powers of a Soul Reaper. He fights to protect his friends and his hometown.',
  introQuote: 'Bankai!',
  victoryQuote: 'Protecting everyone is my job.',
  victoryTheme: 'linear-gradient(to bottom, #FFA500, #000000)',
  passive: {
    name: 'Inner Hollow',
    description: 'Damage increases by 30% when health is below 40%.'
  },
  moveset: {
    basic: {
      name: 'Zangetsu Slash',
      duration: 25,
      hitboxFrame: 8,
      hitboxSize: { width: 100, height: 80 },
      damage: 15,
      knockback: { x: 10, y: -2 },
      energyCost: 0,
      cooldown: 20
    },
    uppercut: {
      name: 'Getsuga Rising',
      duration: 35,
      hitboxFrame: 12,
      hitboxSize: { width: 120, height: 150 },
      damage: 22,
      knockback: { x: 5, y: -25 },
      energyCost: 20,
      cooldown: 50
    },
    downslam: {
      name: 'Heavy Cleave',
      duration: 45,
      hitboxFrame: 20,
      hitboxSize: { width: 150, height: 100 },
      damage: 28,
      knockback: { x: 15, y: 35 },
      energyCost: 30,
      cooldown: 80
    },
    special: {
      name: 'Getsuga Tensho',
      duration: 70,
      hitboxFrame: 40,
      hitboxSize: { width: 600, height: 100 },
      damage: 45,
      knockback: { x: 50, y: -10 },
      energyCost: 70,
      cooldown: 400
    }
  }
};

export const NARUTO_CONFIG: CharacterConfig = {
  name: 'Hidden Leaf Hero',
  color: '#FFA500',
  maxHealth: 120,
  maxEnergy: 120,
  speed: 0.95,
  jumpForce: 22,
  lore: 'A ninja who dreams of becoming Hokage. He carries the spirit of the Nine-Tailed Fox within him.',
  introQuote: 'Believe it!',
  victoryQuote: 'I never go back on my word.',
  victoryTheme: 'linear-gradient(to bottom, #FFA500, #FF0000)',
  passive: {
    name: 'Nine-Tails Regen',
    description: 'Regenerates 1 health per second.'
  },
  moveset: {
    basic: {
      name: 'Shadow Clone Strike',
      duration: 30,
      hitboxFrame: 10,
      hitboxSize: { width: 100, height: 80 },
      damage: 14,
      knockback: { x: 10, y: -2 },
      energyCost: 0,
      cooldown: 25
    },
    uppercut: {
      name: 'Uzumaki Barrage',
      duration: 50,
      hitboxFrame: 10,
      hitboxSize: { width: 120, height: 180 },
      damage: 24,
      knockback: { x: 5, y: -30 },
      energyCost: 25,
      cooldown: 70
    },
    downslam: {
      name: 'Rasengan Slam',
      duration: 45,
      hitboxFrame: 20,
      hitboxSize: { width: 150, height: 150 },
      damage: 32,
      knockback: { x: 20, y: 40 },
      energyCost: 40,
      cooldown: 120
    },
    special: {
      name: 'Tailed Beast Bomb',
      duration: 100,
      hitboxFrame: 70,
      hitboxSize: { width: 500, height: 500 },
      damage: 55,
      knockback: { x: 70, y: -20 },
      energyCost: 90,
      cooldown: 500
    }
  }
};

export const SASUKE_CONFIG: CharacterConfig = {
  name: 'Forbidden Eye',
  color: '#4B0082',
  maxHealth: 100,
  maxEnergy: 110,
  speed: 1.1,
  jumpForce: 21,
  lore: 'The last survivor of the Uchiha clan. He seeks power at any cost to avenge his people.',
  introQuote: 'You don\'t understand my pain.',
  victoryQuote: 'My eyes see everything.',
  victoryTheme: 'linear-gradient(to bottom, #4B0082, #000000)',
  passive: {
    name: 'Sharingan',
    description: '15% chance to dodge any attack.'
  },
  moveset: {
    basic: {
      name: 'Kusanagi Slash',
      duration: 22,
      hitboxFrame: 6,
      hitboxSize: { width: 110, height: 40 },
      damage: 13,
      knockback: { x: 15, y: -2 },
      energyCost: 0,
      cooldown: 15
    },
    uppercut: {
      name: 'Chidori Stream',
      duration: 40,
      hitboxFrame: 15,
      hitboxSize: { width: 150, height: 150 },
      damage: 26,
      knockback: { x: 10, y: -20 },
      energyCost: 30,
      cooldown: 80
    },
    downslam: {
      name: 'Fire Style: Fireball',
      duration: 50,
      hitboxFrame: 20,
      hitboxSize: { width: 250, height: 200 },
      damage: 30,
      knockback: { x: 20, y: 15 },
      energyCost: 45,
      cooldown: 140
    },
    special: {
      name: 'Kirin',
      duration: 120,
      hitboxFrame: 90,
      hitboxSize: { width: 600, height: 800 },
      damage: 65,
      knockback: { x: 0, y: 50 },
      energyCost: 100,
      cooldown: 700
    }
  }
};

export const TANJIRO_CONFIG: CharacterConfig = {
  name: 'Sun Breather',
  color: '#008080',
  maxHealth: 110,
  maxEnergy: 100,
  speed: 0.88,
  jumpForce: 19,
  lore: 'A kind-hearted boy who became a demon slayer to save his sister. He masters the breathing of the sun.',
  introQuote: 'I will find a way to save Nezuko!',
  victoryQuote: 'May your soul rest in peace.',
  victoryTheme: 'linear-gradient(to bottom, #008080, #FF0000)',
  passive: {
    name: 'Total Concentration',
    description: 'Energy regenerates 50% faster.'
  },
  moveset: {
    basic: {
      name: 'Water Wheel',
      duration: 30,
      hitboxFrame: 10,
      hitboxSize: { width: 120, height: 120 },
      damage: 15,
      knockback: { x: 10, y: 10 },
      energyCost: 0,
      cooldown: 25
    },
    uppercut: {
      name: 'Constant Flux',
      duration: 45,
      hitboxFrame: 15,
      hitboxSize: { width: 100, height: 200 },
      damage: 25,
      knockback: { x: 5, y: -25 },
      energyCost: 30,
      cooldown: 90
    },
    downslam: {
      name: 'Waterfall Basin',
      duration: 40,
      hitboxFrame: 18,
      hitboxSize: { width: 180, height: 80 },
      damage: 22,
      knockback: { x: 0, y: 40 },
      energyCost: 20,
      cooldown: 60
    },
    special: {
      name: 'Hinokami Kagura',
      duration: 80,
      hitboxFrame: 20,
      hitboxSize: { width: 300, height: 300 },
      damage: 50,
      knockback: { x: 30, y: -15 },
      energyCost: 90,
      cooldown: 500
    }
  }
};

export const ZORO_CONFIG: CharacterConfig = {
  name: 'Three-Sword Master',
  color: '#006400',
  maxHealth: 125,
  maxEnergy: 100,
  speed: 0.8,
  jumpForce: 18,
  lore: 'The swordsman of the Straw Hat Pirates. He seeks to become the world\'s greatest swordsman.',
  introQuote: 'Nine mountains and eight seas...',
  victoryQuote: 'No more words needed.',
  victoryTheme: 'linear-gradient(to bottom, #006400, #000000)',
  passive: {
    name: 'Bushido Spirit',
    description: 'Immune to knockback when health is above 80%.'
  },
  moveset: {
    basic: {
      name: 'Oni Giri',
      duration: 25,
      hitboxFrame: 10,
      hitboxSize: { width: 150, height: 100 },
      damage: 18,
      knockback: { x: 25, y: -2 },
      energyCost: 5,
      cooldown: 30
    },
    uppercut: {
      name: 'Tatsumaki',
      duration: 45,
      hitboxFrame: 10,
      hitboxSize: { width: 180, height: 300 },
      damage: 28,
      knockback: { x: 5, y: -35 },
      energyCost: 35,
      cooldown: 100
    },
    downslam: {
      name: '36 Pound Ho',
      duration: 40,
      hitboxFrame: 15,
      hitboxSize: { width: 200, height: 100 },
      damage: 24,
      knockback: { x: 30, y: 10 },
      energyCost: 20,
      cooldown: 70
    },
    special: {
      name: 'Asura: Silver Mist',
      duration: 70,
      hitboxFrame: 20,
      hitboxSize: { width: 400, height: 400 },
      damage: 55,
      knockback: { x: 60, y: -20 },
      energyCost: 90,
      cooldown: 600
    }
  }
};

export const DENJI_CONFIG: CharacterConfig = {
  name: 'Chainsaw Man',
  color: '#FFA500',
  maxHealth: 140,
  maxEnergy: 100,
  speed: 0.85,
  jumpForce: 21,
  lore: 'A young man who makes a contract with the Chainsaw Devil. He fights for a better life and... other things.',
  introQuote: 'I just want to hold a girl!',
  victoryQuote: 'That was close! Time for bread!',
  victoryTheme: 'linear-gradient(to bottom, #FFA500, #8B0000)',
  passive: {
    name: 'Bloodlust Heals',
    description: 'Restores 3% health on every successful hit.'
  },
  moveset: {
    basic: {
      name: 'Saw Swipe',
      duration: 30,
      hitboxFrame: 10,
      hitboxSize: { width: 100, height: 80 },
      damage: 16,
      knockback: { x: 12, y: -2 },
      energyCost: 0,
      cooldown: 20
    },
    uppercut: {
      name: 'Ripper Upper',
      duration: 40,
      hitboxFrame: 12,
      hitboxSize: { width: 100, height: 200 },
      damage: 22,
      knockback: { x: 5, y: -25 },
      energyCost: 15,
      cooldown: 50
    },
    downslam: {
      name: 'Leaping Shred',
      duration: 45,
      hitboxFrame: 20,
      hitboxSize: { width: 150, height: 150 },
      damage: 28,
      knockback: { x: 10, y: 35 },
      energyCost: 25,
      cooldown: 80
    },
    special: {
      name: 'Full Chainsaw Mode',
      duration: 100,
      hitboxFrame: 10,
      hitboxSize: { width: 400, height: 400 },
      damage: 60,
      knockback: { x: 20, y: -10 },
      energyCost: 100,
      cooldown: 800
    }
  }
};

export class GameEngine {
  p1: Fighter;
  p2: Fighter;
  ctx: CanvasRenderingContext2D;
  keysPressed: Set<string> = new Set();
  onGameOver: (winner: string) => void;
  gameOver: boolean = false;
  isNPCMode: boolean = false;
  isTutorial: boolean = false;
  gameMode: GameMode;
  shakeIntensity: number = 0;
  
  // Network state
  isNetworkMode: boolean = false;
  playerIndex: number = 1;
  roomId: string | null = null;
  socket: any = null;
  opponentKeysPressed: Set<string> = new Set();
  
  // Clash state
  isClashing: boolean = false;
  clashTimer: number = 0;
  p1ClashScore: number = 0;
  p2ClashScore: number = 0;
  readonly CLASH_DURATION: number = 180; // 3 seconds
  hitLagTimer: number = 0;
  p1SwitchPressed: boolean = false;
  p2SwitchPressed: boolean = false;
  private pendingActions: { frames: number; action: () => void }[] = [];

  constructor(
    ctx: CanvasRenderingContext2D, 
    p1Config: CharacterConfig, 
    p2Config: CharacterConfig, 
    onGameOver: (winner: string) => void, 
    isNPCMode: boolean = false, 
    isTutorial: boolean = false, 
    gameMode: GameMode = 'NORMAL',
    networkOptions?: { socket: any, roomId: string, playerIndex: number }
  ) {
    this.ctx = ctx;
    this.onGameOver = onGameOver;
    this.isNPCMode = isNPCMode;
    this.isTutorial = isTutorial;
    this.gameMode = gameMode;

    if (networkOptions) {
      this.isNetworkMode = true;
      this.socket = networkOptions.socket;
      this.roomId = networkOptions.roomId;
      this.playerIndex = networkOptions.playerIndex;

      this.socket.on('opponent-input', ({ input, playerIndex }: { input: string[], playerIndex: number }) => {
        this.opponentKeysPressed = new Set(input);
      });

      this.socket.on('state-sync', (state: any) => {
        if (this.playerIndex === 2) {
          this.applyState(state);
        }
      });
    }

    let finalP1Config = this.addSourceToMoves(p1Config);
    let finalP2Config = this.addSourceToMoves(p2Config);

    if (this.gameMode === 'ROULETTE') {
      finalP1Config = this.randomizeMoves(p1Config);
      finalP2Config = this.randomizeMoves(p2Config);
    }

    this.p1 = new Fighter(100, finalP1Config, 'RIGHT', this.gameMode);
    this.p2 = new Fighter(GAME_WIDTH - 160, finalP2Config, 'LEFT', this.gameMode);
    
    if (this.isTutorial) {
      this.p2.health = 999999;
    }
    
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  handleKeyDown = (e: KeyboardEvent) => {
    this.keysPressed.add(e.key);

    if (this.gameMode === 'TRAINING' && (e.key === 'r' || e.key === 'R')) {
      this.p1.position = { x: 100, y: GROUND_Y - this.p1.height };
      this.p1.velocity = { x: 0, y: 0 };
      this.p1.health = this.p1.config.maxHealth;
      this.p1.energy = this.p1.config.maxEnergy;
      this.p1.state = 'IDLE';
      this.p1.stunTimer = 0;
      this.p1.knockdownTimer = 0;
      this.p1.hitStun = 0;

      this.p2.position = { x: GAME_WIDTH - 160, y: GROUND_Y - this.p2.height };
      this.p2.velocity = { x: 0, y: 0 };
      this.p2.health = this.p2.config.maxHealth;
      this.p2.state = 'IDLE';
      this.p2.stunTimer = 0;
      this.p2.knockdownTimer = 0;
      this.p2.hitStun = 0;
      this.shakeIntensity = 0;
      audioManager.playConfirm();
    }
    
    if (this.isNetworkMode) {
      this.socket.emit('game-input', {
        roomId: this.roomId,
        input: Array.from(this.keysPressed),
        playerIndex: this.playerIndex
      });
    }

    if (this.isClashing) {
      if (e.key === KEYS.P1.ATTACK || e.key === '1') {
        this.p1ClashScore++;
        this.shakeIntensity = Math.min(this.shakeIntensity + 2, 10);
      }
      if (e.key === KEYS.P2.ATTACK || e.key === 'j' || e.key === 'J') {
        this.p2ClashScore++;
        this.shakeIntensity = Math.min(this.shakeIntensity + 2, 10);
      }
    }
  };
  handleKeyUp = (e: KeyboardEvent) => {
    this.keysPressed.delete(e.key);
    if (this.isNetworkMode) {
      this.socket.emit('game-input', {
        roomId: this.roomId,
        input: Array.from(this.keysPressed),
        playerIndex: this.playerIndex
      });
    }
  };

  setKeyState(key: string, pressed: boolean) {
    if (pressed) {
      this.keysPressed.add(key);
    } else {
      this.keysPressed.delete(key);
    }
    
    if (this.isNetworkMode) {
      this.socket.emit('game-input', {
        roomId: this.roomId,
        input: Array.from(this.keysPressed),
        playerIndex: this.playerIndex
      });
    }

    if (pressed && this.isClashing) {
      if (key === KEYS.P1.ATTACK || key === '1') {
        this.p1ClashScore++;
        this.shakeIntensity = Math.min(this.shakeIntensity + 2, 10);
      }
      if (key === KEYS.P2.ATTACK || key === 'j' || key === 'J') {
        this.p2ClashScore++;
        this.shakeIntensity = Math.min(this.shakeIntensity + 2, 10);
      }
    }
  }

  isPressed(key: string, isOpponent: boolean = false) {
    const keys = isOpponent ? this.opponentKeysPressed : this.keysPressed;
    // Check both original and lowercase for letter keys
    return keys.has(key) || 
           (key.length === 1 && keys.has(key.toUpperCase())) ||
           (key.length === 1 && keys.has(key.toLowerCase()));
  }

  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.p1.destroy();
    this.p2.destroy();
  }

  update() {
    if (this.gameOver) return;

    // Shadow Step Logic (Megumi specific improvement)
    [this.p1, this.p2].forEach(p => {
      if (p.config.name === 'Shadow Vessel' && p.state === 'DOWNSLAM') {
        const timer = p.stateTimer;
        const total = p.config.moveset.downslam.duration;
        const progress = timer / total;
        
        if (progress > 0.7) {
          // Sinking
          p.canMove = false;
          p.invincibleTimer = 2;
        } else if (progress > 0.3) {
          // Under the ground
          p.invincibleTimer = 2;
          const target = p === this.p1 ? this.p2 : this.p1;
          p.position.x += (target.position.x - p.position.x) * 0.1;
        } else {
          p.canMove = true;
        }
      }
    });
    
    // Hitlag pause: freezes game briefly on impact for "punchy" feel
    if (this.hitLagTimer > 0) {
      this.hitLagTimer--;
      return;
    }

    if (this.isClashing) {
      this.updateClash();
      return;
    }

    this.handleInput();
    if (this.isNPCMode && !this.isTutorial && this.gameMode !== 'TRAINING') this.updateNPC();
    
    if (this.isNetworkMode && this.playerIndex === 1 && Math.random() < 0.1) {
      this.socket.emit('game-state-sync', {
        roomId: this.roomId,
        state: this.getState(),
        playerIndex: this.playerIndex
      });
    }

    this.p1.update();
    this.p2.update();

    // Process pending actions (replacement for setTimeout)
    for (let i = this.pendingActions.length - 1; i >= 0; i--) {
      this.pendingActions[i].frames--;
      if (this.pendingActions[i].frames <= 0) {
        this.pendingActions[i].action();
        this.pendingActions.splice(i, 1);
      }
    }

    // Passives Logic - Intense Heat (Jogo)
    const dist = Math.abs(this.p1.position.x - this.p2.position.x);
    if (dist < 150) {
      if (this.p1.config.passive?.name === 'Intense Heat') {
        this.p2.health -= 0.05; // ~3 damage per second
      }
      if (this.p2.config.passive?.name === 'Intense Heat') {
        this.p1.health -= 0.05;
      }
    }

    if (this.gameMode === 'TRAINING') {
      // Player gets infinite energy in training
      this.p1.energy = this.p1.config.maxEnergy;
      // Dummy gets infinite health
      this.p2.health = this.p2.config.maxHealth;
      // Dummy doesn't move (already handled by not calling handleInput for P2)
    }

    // Check for Domain Clash
    if (this.p1.state === 'SPECIAL_4' && this.p2.state === 'SPECIAL_4' && this.p1.stateTimer > 40 && this.p2.stateTimer > 40) {
      this.startClash();
    }
    
    if (this.shakeIntensity > 0) {
      this.shakeIntensity *= 0.9;
      if (this.shakeIntensity < 0.1) this.shakeIntensity = 0;
    }
    
    if (this.isTutorial && this.p2.health < 100000) {
      this.p2.health = 999999;
    }
    
    this.checkCollisions();

    if (this.p1.health <= 0) {
      if (this.isTutorial || this.gameMode === 'TRAINING') {
        this.p1.health = this.p1.config.maxHealth; // Reset health
      } else {
        this.gameOver = true;
        this.onGameOver(this.p2.config.name);
      }
    } else if (this.p2.health <= 0) {
      if (this.gameMode === 'TRAINING') {
        this.p2.health = this.p2.config.maxHealth;
      } else {
        this.gameOver = true;
        this.onGameOver(this.p1.config.name);
      }
    }
  }

  handleInput() {
    const isHigurumaDomainActive = 
      (this.p1.state === 'SPECIAL_4' && this.p1.config.name === 'Cursed Lawyer') ||
      (this.p2.state === 'SPECIAL_4' && this.p2.config.name === 'Cursed Lawyer');

    if (isHigurumaDomainActive) return;

    // Player 1
    const p1IsOpponent = this.isNetworkMode && this.playerIndex === 2;
    const p2IsOpponent = this.isNetworkMode && this.playerIndex === 1;

    if (this.isPressed(KEYS.P1.LEFT, p1IsOpponent)) this.p1.move('LEFT');
    if (this.isPressed(KEYS.P1.RIGHT, p1IsOpponent)) this.p1.move('RIGHT');
    if (this.isPressed(KEYS.P1.JUMP, p1IsOpponent)) {
      if (this.p1.isFlying) this.p1.moveUp();
      else this.p1.jump();
    }
    if (this.isPressed(KEYS.P1.BLOCK, p1IsOpponent)) {
      if (this.p1.isFlying) this.p1.moveDown();
      else this.p1.block(true);
    } else {
      this.p1.block(false);
    }
    
    if (this.p1.config.name === 'Shadow Vessel') {
      if (this.isPressed(KEYS.P1.ATTACK, p1IsOpponent)) {
        this.p1.isChargingNue = true;
      } else if (this.p1.isChargingNue) {
        this.p1.nue();
      }
    } else {
      if (this.isPressed(KEYS.P1.ATTACK, p1IsOpponent)) this.p1.attack();
    }

    if (this.isPressed(KEYS.P1.UPPERCUT, p1IsOpponent)) this.p1.uppercut();
    if (this.isPressed(KEYS.P1.DOWNSLAM, p1IsOpponent)) this.p1.downslam();
    
    // Moveset Switch P1 (Megumi Only)
    if (this.p1.config.name === 'Shadow Vessel' && (this.isPressed(KEYS.P1.SWITCH, p1IsOpponent) || this.isPressed('Shift', p1IsOpponent))) {
      if (!this.p1SwitchPressed) {
        this.p1.toggleMoveset();
        this.p1SwitchPressed = true;
      }
    } else {
      this.p1SwitchPressed = false;
    }

    if (this.isPressed(KEYS.P1.SPECIAL_4, p1IsOpponent)) {
      this.p1.special4(this.p2.position.x);
    }
    if (this.isPressed(KEYS.P1.SPECIAL_2, p1IsOpponent)) {
      this.p1.special2(this.p2.position.x);
    }
    if (this.isPressed(KEYS.P1.SPECIAL_3, p1IsOpponent)) {
      this.p1.special3(this.p2.position.x);
    }

    // Player 2
    if (!this.isNPCMode && !this.isTutorial) {
      if (this.isPressed(KEYS.P2.LEFT, p2IsOpponent)) this.p2.move('LEFT');
      if (this.isPressed(KEYS.P2.RIGHT, p2IsOpponent)) this.p2.move('RIGHT');
      if (this.isPressed(KEYS.P2.JUMP, p2IsOpponent)) {
        if (this.p2.isFlying) this.p2.moveUp();
        else this.p2.jump();
      }
      if (this.isPressed(KEYS.P2.BLOCK, p2IsOpponent)) {
        if (this.p2.isFlying) this.p2.moveDown();
        else this.p2.block(true);
      } else {
        this.p2.block(false);
      }
      
      if (this.p2.config.name === 'Shadow Vessel') {
        if (this.isPressed(KEYS.P2.ATTACK, p2IsOpponent)) {
          this.p2.isChargingNue = true;
        } else if (this.p2.isChargingNue) {
          this.p2.nue();
        }
      } else {
        if (this.isPressed(KEYS.P2.ATTACK, p2IsOpponent)) this.p2.attack();
      }

      if (this.isPressed(KEYS.P2.UPPERCUT, p2IsOpponent)) this.p2.uppercut();
      if (this.isPressed(KEYS.P2.DOWNSLAM, p2IsOpponent)) this.p2.downslam();
      
      // Moveset Switch P2 (Megumi Only)
      if (this.p2.config.name === 'Shadow Vessel' && this.isPressed(KEYS.P2.SWITCH, p2IsOpponent)) {
        if (!this.p2SwitchPressed) {
          this.p2.toggleMoveset();
          this.p2SwitchPressed = true;
        }
      } else {
        this.p2SwitchPressed = false;
      }

      if (this.isPressed(KEYS.P2.SPECIAL_4, p2IsOpponent)) {
        this.p2.special4(this.p1.position.x);
      }
      if (this.isPressed(KEYS.P2.SPECIAL_2, p2IsOpponent)) {
        this.p2.special2(this.p1.position.x);
      }
      if (this.isPressed(KEYS.P2.SPECIAL_3, p2IsOpponent)) {
        this.p2.special3(this.p1.position.x);
      }
    }
  }

  getState() {
    return {
      p1: this.p1.getState(),
      p2: this.p2.getState()
    };
  }

  applyState(state: any) {
    this.p1.applyState(state.p1);
    this.p2.applyState(state.p2);
  }

  updateNPC() {
    const dist = Math.abs(this.p1.position.x - this.p2.position.x);
    
    if (dist > 200) {
      if (this.p1.position.x < this.p2.position.x) this.p2.move('LEFT');
      else this.p2.move('RIGHT');
    } else {
      if (Math.random() < 0.05) this.p2.attack();
      if (Math.random() < 0.02) this.p2.uppercut();
      if (Math.random() < 0.01) this.p2.downslam();
      if (Math.random() < 0.005) this.p2.special4();
      if (Math.random() < 0.05) this.p2.block(true);
      else this.p2.block(false);
    }
    
    if (Math.random() < 0.01) this.p2.jump();
  }

  checkCollisions() {
    const isHigurumaDomainActive = 
      (this.p1.state === 'SPECIAL_4' && this.p1.config.name === 'Cursed Lawyer') ||
      (this.p2.state === 'SPECIAL_4' && this.p2.config.name === 'Cursed Lawyer');

    // Uro Flight Ramming
    if (this.p1.isFlying && !isHigurumaDomainActive && !(this.p1.config.name === 'Angel' && this.p1.state === 'SPECIAL_4')) {
      if (this.rectIntersect({ x: this.p1.position.x, y: this.p1.position.y, width: this.p1.width, height: this.p1.height },
                             { x: this.p2.position.x, y: this.p2.position.y, width: this.p2.width, height: this.p2.height })) {
        this.p2.takeDamage({
          x: this.p1.position.x,
          y: this.p1.position.y,
          width: this.p1.width,
          height: this.p1.height,
          damage: 15,
          knockback: { x: this.p1.facing === 'RIGHT' ? 20 : -20, y: -5 },
          type: 'SPECIAL'
        });
        this.p1.isFlying = false;
        this.p1.state = 'IDLE';
        this.p1.stateTimer = 0;
        this.p1.onStateEnd();
      }
    }
    if (this.p2.isFlying && !isHigurumaDomainActive && !(this.p2.config.name === 'Angel' && this.p2.state === 'SPECIAL_4')) {
      if (this.rectIntersect({ x: this.p2.position.x, y: this.p2.position.y, width: this.p2.width, height: this.p2.height },
                             { x: this.p1.position.x, y: this.p1.position.y, width: this.p1.width, height: this.p1.height })) {
        this.p1.takeDamage({
          x: this.p2.position.x,
          y: this.p2.position.y,
          width: this.p2.width,
          height: this.p2.height,
          damage: 15,
          knockback: { x: this.p2.facing === 'RIGHT' ? 20 : -20, y: -5 },
          type: 'SPECIAL'
        });
        this.p2.isFlying = false;
        this.p2.state = 'IDLE';
        this.p2.stateTimer = 0;
        this.p2.onStateEnd();
      }
    }

    // P1 attacking P2
    if (this.p1.activeHitbox && (!this.p1.hitboxActive || this.p1.activeHitbox.type === 'SHRINE' || this.p1.activeHitbox.type === 'BENEVOLENT' || this.p1.activeHitbox.type === 'CHIMERA')) {
      const isP1DomainHit = this.p1.config.name === 'Cursed Lawyer' && this.p1.state === 'SPECIAL_4';
      if (isHigurumaDomainActive && !isP1DomainHit) {
        // Skip other attacks during domain
      } else if (this.rectIntersect(this.p1.activeHitbox, { 
        x: this.p2.position.x, 
        y: this.p2.position.y, 
        width: this.p2.width, 
        height: this.p2.height 
      })) {
        // Uro Counter Logic
        if (this.p2.reflectedDamage > 0) {
          this.p1.takeDamage({
            ...this.p1.activeHitbox,
            damage: this.p2.reflectedDamage,
            knockback: { x: this.p2.facing === 'RIGHT' ? 20 : -20, y: -5 }
          });
          this.p2.reflectedDamage = 0;
          return;
        }

        // Combo logic
        this.p1.comboCount++;
        this.p1.comboTimer = this.p1.COMBO_WINDOW;
        
        // Damage multiplier based on combo (e.g., 5% more damage per hit, up to 50%)
        const comboMultiplier = 1 + Math.min(this.p1.comboCount * 0.05, 0.5);
        let finalDamage = this.p1.activeHitbox.damage * comboMultiplier;

        // Passive: Saiyan Pride (Vegeta)
        if (this.p1.config.passive?.name === 'Saiyan Pride') {
          const healthRatio = 1 - (this.p1.health / this.p1.config.maxHealth);
          finalDamage *= (1 + 0.5 * healthRatio);
        }

        // Passive: Ratio Technique (Nanami)
        if (this.p1.config.passive?.name === 'Ratio Technique' && Math.random() < 0.3) {
          finalDamage *= 1.7;
          this.shakeIntensity = Math.min(this.shakeIntensity + 5, 20);
        }

        // Passive: Inner Hollow (Ichigo)
        if (this.p1.config.passive?.name === 'Inner Hollow' && this.p1.health / this.p1.config.maxHealth < 0.4) {
          finalDamage *= 1.3;
        }

        // Passive: Zenkai Boost (Goku)
        if (this.p1.config.passive?.name === 'Zenkai Boost' && this.p1.health / this.p1.config.maxHealth < 0.5) {
          finalDamage *= 1.4;
        }

        // Passive: Berserker (Guts)
        if (this.p1.config.passive?.name === 'Berserker') {
          const healthRatio = 1 - (this.p1.health / this.p1.config.maxHealth);
          finalDamage *= (1 + healthRatio); // Up to 2x damage at 1 HP
        }

        // Passive: Bird Strike (Mei Mei)
        if (this.p1.config.passive?.name === 'Bird Strike' && this.p2.stunTimer > 0) {
          finalDamage *= 1.5;
        }
        
        // Domain damage scaling based on attacker's health
        if (this.p1.activeHitbox.type === 'VOID' || this.p1.activeHitbox.type === 'SHRINE' || this.p1.activeHitbox.type === 'CHIMERA' || this.p1.activeHitbox.type === 'BENEVOLENT' || this.p1.activeHitbox.type === 'SPECIAL') {
          const healthRatio = this.p1.health / this.p1.config.maxHealth;
          finalDamage *= (0.5 + 0.5 * healthRatio);
        }
        
        // Combo Bonus: Gain extra energy for high combos
        if (this.p1.comboCount % 5 === 0) {
          this.p1.energy = Math.min(this.p1.config.maxEnergy, this.p1.energy + 10);
        }
        
        const hit = this.p2.takeDamage({ ...this.p1.activeHitbox, damage: finalDamage });
        if (hit) {
          this.hitLagTimer = 4; // Brief pause on hit for impact
          // Passive: Soul Perception (Mahito)
          if (this.p1.config.passive?.name === 'Soul Perception' && Math.random() < 0.1) {
            this.p2.takeDamage({ ...this.p1.activeHitbox, damage: 0, type: 'SOUL_STUN' });
          }

          // Passive: Bloodlust Heals (Denji)
          if (this.p1.config.passive?.name === 'Bloodlust Heals') {
            this.p1.health = Math.min(this.p1.config.maxHealth, this.p1.health + finalDamage * 0.1);
          }

          // Passive: Vampiric Drain (Dio)
          if (this.p1.config.passive?.name === 'Vampiric Drain') {
            this.p1.health = Math.min(this.p1.config.maxHealth, this.p1.health + finalDamage * 0.08);
          }

          // Passive: Electric Discharge (Kashimo)
          if (this.p1.config.passive?.name === 'Electric Discharge' && Math.random() < 0.05) {
            this.p2.takeDamage({ ...this.p1.activeHitbox, damage: 0, type: 'SOUL_STUN' });
          }

          // Passive: Cursed Speech (Inumaki)
          if (this.p1.config.passive?.name === 'Cursed Speech' && Math.random() < 0.1) {
            this.p2.takeDamage({ ...this.p1.activeHitbox, damage: 0, type: 'SOUL_STUN' });
          }

          // Passive: Gluttony (Rimuru)
          if (this.p1.config.passive?.name === 'Gluttony' && this.p1.state.startsWith('SPECIAL')) {
            this.p1.health = Math.min(this.p1.config.maxHealth, this.p1.health + 5);
          }

          // Passive: Fever Mode (Hakari)
          if (this.p1.config.passive?.name === 'Fever Mode' && this.p1.state.startsWith('SPECIAL') && Math.random() < 0.05) {
            this.p1.health = this.p1.config.maxHealth;
            this.p1.speak('JACKPOT!');
          }

          // Passive: Legal Precedent (Higuruma)
          if (this.p1.config.passive?.name === 'Legal Precedent') {
            this.p2.energy = Math.max(0, this.p2.energy - 5);
          }

          // Passive: Nullification (Angel)
          if (this.p1.config.passive?.name === 'Nullification' && this.p1.state.startsWith('SPECIAL') && Math.random() < 0.15) {
            this.p2.abilityLockTimer = 120;
            this.p1.createEffect(this.p2.position.x + this.p2.width / 2, this.p2.position.y + this.p2.height / 2, 'SPARK', 'gold', 10);
          }

          // Passive: Divergent Fist (Itadori)
          if (this.p1.config.passive?.name === 'Divergent Fist' && this.p1.state === 'ATTACKING' && Math.random() < 0.3) {
            this.pendingActions.push({
              frames: 15,
              action: () => {
                if (!this.gameOver) {
                  this.p2.takeDamage({ ...this.p1.activeHitbox!, damage: finalDamage * 0.5, type: 'DIVERGENT' });
                  this.p1.createEffect(this.p2.position.x + this.p2.width / 2, this.p2.position.y + this.p2.height / 2, 'IMPACT', '#FFD700', 5);
                }
              }
            });
          }

          // Higuruma Domain Effect
          if (this.p1.config.name === 'Cursed Lawyer' && this.p1.state === 'SPECIAL_4') {
            const rand = Math.random();
            if (rand < 0.33) {
              // Executioner's Sword
              this.p1.hasExecutionerSword = true;
              this.p1.executionerSwordTimer = 600; // 10 seconds
              this.p1.speak('Executioner\'s Sword!');
            } else if (rand < 0.66) {
              // Confiscation (Extended)
              this.p2.isConfiscated = true;
              this.p2.confiscationTimer = 3600; // 60 seconds
              this.p2.speak('Confiscation: 60 Seconds!');
            } else {
              // Nothing
              this.p1.speak('Not Guilty.');
            }
          }

          // Yuta Copy Logic
          if (this.p1.config.name === 'Cursed Child' && this.p1.state === 'ATTACKING' && this.p1.activeHitbox.type === 'COPY') {
            if (this.p2.lastMoveUsed && 
                this.p2.lastMoveUsed.name !== 'Infinite Void' && 
                this.p2.lastMoveUsed.name !== 'Malevolent Shrine' && 
                this.p2.lastMoveUsed.name !== 'Authentic Mutual Love' &&
                this.p2.lastMoveUsed.name !== 'Chimera Shadow Garden') {
              this.p1.copiedMove = this.p2.lastMoveUsed;
              this.p1.speak('Copied: ' + this.p1.copiedMove.name);
              this.p1.createEffect(this.p2.position.x + this.p2.width / 2, this.p2.position.y + this.p2.height / 2, 'IMPACT', 'white', 10);
            }
          }

          this.shakeIntensity = Math.min(this.shakeIntensity + finalDamage * 0.5, 15);
          // Super Meter: Gain energy on dealing damage
          this.p1.energy = Math.min(this.p1.config.maxEnergy, this.p1.energy + finalDamage * 0.8);
          
          if (this.p1.activeHitbox.type === 'BLACK_FLASH') {
            this.p1.energy = Math.min(this.p1.config.maxEnergy, this.p1.energy + this.p1.config.maxEnergy / 3);
          }
        } else {
          // Reset combo if blocked
          this.p1.comboCount = 0;
          this.p1.comboTimer = 0;
          
          // Super Meter: Gain a small amount of energy even if blocked
          this.p1.energy = Math.min(this.p1.config.maxEnergy, this.p1.energy + this.p1.activeHitbox.damage * 0.3);
        }
        if (this.p1.activeHitbox.type !== 'SHRINE' && this.p1.activeHitbox.type !== 'BENEVOLENT' && this.p1.activeHitbox.type !== 'CHIMERA') {
          this.p1.hitboxActive = true;
        }
      }
    }

    // P2 attacking P1
    if (this.p2.activeHitbox && (!this.p2.hitboxActive || this.p2.activeHitbox.type === 'SHRINE' || this.p2.activeHitbox.type === 'BENEVOLENT' || this.p2.activeHitbox.type === 'CHIMERA')) {
      const isP2DomainHit = this.p2.config.name === 'Cursed Lawyer' && this.p2.state === 'SPECIAL_4';
      if (isHigurumaDomainActive && !isP2DomainHit) {
        // Skip other attacks during domain
      } else if (this.rectIntersect(this.p2.activeHitbox, { 
        x: this.p1.position.x, 
        y: this.p1.position.y, 
        width: this.p1.width, 
        height: this.p1.height 
      })) {
        // Uro Counter Logic
        if (this.p1.reflectedDamage > 0) {
          this.p2.takeDamage({
            ...this.p2.activeHitbox,
            damage: this.p1.reflectedDamage,
            knockback: { x: this.p1.facing === 'RIGHT' ? 20 : -20, y: -5 }
          });
          this.p1.reflectedDamage = 0;
          return;
        }

        // Combo logic
        this.p2.comboCount++;
        this.p2.comboTimer = this.p2.COMBO_WINDOW;
        
        // Damage multiplier based on combo
        const comboMultiplier = 1 + Math.min(this.p2.comboCount * 0.05, 0.5);
        let finalDamage = this.p2.activeHitbox.damage * comboMultiplier;

        // Passive: Saiyan Pride (Vegeta)
        if (this.p2.config.passive?.name === 'Saiyan Pride') {
          const healthRatio = 1 - (this.p2.health / this.p2.config.maxHealth);
          finalDamage *= (1 + 0.5 * healthRatio);
        }

        // Passive: Ratio Technique (Nanami)
        if (this.p2.config.passive?.name === 'Ratio Technique' && Math.random() < 0.3) {
          finalDamage *= 1.7;
          this.shakeIntensity = Math.min(this.shakeIntensity + 5, 20);
        }

        // Passive: Inner Hollow (Ichigo)
        if (this.p2.config.passive?.name === 'Inner Hollow' && this.p2.health / this.p2.config.maxHealth < 0.4) {
          finalDamage *= 1.3;
        }

        // Passive: Zenkai Boost (Goku)
        if (this.p2.config.passive?.name === 'Zenkai Boost' && this.p2.health / this.p2.config.maxHealth < 0.5) {
          finalDamage *= 1.4;
        }

        // Passive: Berserker (Guts)
        if (this.p2.config.passive?.name === 'Berserker') {
          const healthRatio = 1 - (this.p2.health / this.p2.config.maxHealth);
          finalDamage *= (1 + healthRatio); // Up to 2x damage at 1 HP
        }

        // Passive: Bird Strike (Mei Mei)
        if (this.p2.config.passive?.name === 'Bird Strike' && this.p1.stunTimer > 0) {
          finalDamage *= 1.5;
        }
        
        // Domain damage scaling based on attacker's health
        if (this.p2.activeHitbox.type === 'VOID' || this.p2.activeHitbox.type === 'SHRINE' || this.p2.activeHitbox.type === 'CHIMERA' || this.p2.activeHitbox.type === 'BENEVOLENT' || this.p2.activeHitbox.type === 'SPECIAL') {
          const healthRatio = this.p2.health / this.p2.config.maxHealth;
          finalDamage *= (0.5 + 0.5 * healthRatio);
        }
        
        // Combo Bonus: Gain extra energy for high combos
        if (this.p2.comboCount % 5 === 0) {
          this.p2.energy = Math.min(this.p2.config.maxEnergy, this.p2.energy + 10);
        }
        
        const hit = this.p1.takeDamage({ ...this.p2.activeHitbox, damage: finalDamage });
        if (hit) {
          this.hitLagTimer = 4; // Brief pause on hit for impact
          // Passive: Soul Perception (Mahito)
          if (this.p2.config.passive?.name === 'Soul Perception' && Math.random() < 0.1) {
            this.p1.takeDamage({ ...this.p2.activeHitbox, damage: 0, type: 'SOUL_STUN' });
          }

          // Passive: Bloodlust Heals (Denji)
          if (this.p2.config.passive?.name === 'Bloodlust Heals') {
            this.p2.health = Math.min(this.p2.config.maxHealth, this.p2.health + finalDamage * 0.1);
          }

          // Passive: Vampiric Drain (Dio)
          if (this.p2.config.passive?.name === 'Vampiric Drain') {
            this.p2.health = Math.min(this.p2.config.maxHealth, this.p2.health + finalDamage * 0.08);
          }

          // Passive: Electric Discharge (Kashimo)
          if (this.p2.config.passive?.name === 'Electric Discharge' && Math.random() < 0.05) {
            this.p1.takeDamage({ ...this.p2.activeHitbox, damage: 0, type: 'SOUL_STUN' });
          }

          // Passive: Cursed Speech (Inumaki)
          if (this.p2.config.passive?.name === 'Cursed Speech' && Math.random() < 0.1) {
            this.p1.takeDamage({ ...this.p2.activeHitbox, damage: 0, type: 'SOUL_STUN' });
          }

          // Passive: Gluttony (Rimuru)
          if (this.p2.config.passive?.name === 'Gluttony' && this.p2.state.startsWith('SPECIAL')) {
            this.p2.health = Math.min(this.p2.config.maxHealth, this.p2.health + 5);
          }

          // Passive: Fever Mode (Hakari)
          if (this.p2.config.passive?.name === 'Fever Mode' && this.p2.state.startsWith('SPECIAL') && Math.random() < 0.05) {
            this.p2.health = this.p2.config.maxHealth;
            this.p2.speak('JACKPOT!');
          }

          // Passive: Legal Precedent (Higuruma)
          if (this.p2.config.passive?.name === 'Legal Precedent') {
            this.p1.energy = Math.max(0, this.p1.energy - 5);
          }

          // Passive: Nullification (Angel)
          if (this.p2.config.passive?.name === 'Nullification' && this.p2.state.startsWith('SPECIAL') && Math.random() < 0.15) {
            this.p1.abilityLockTimer = 120;
            this.p2.createEffect(this.p1.position.x + this.p1.width / 2, this.p1.position.y + this.p1.height / 2, 'SPARK', 'gold', 10);
          }

          // Passive: Divergent Fist (Itadori)
          if (this.p2.config.passive?.name === 'Divergent Fist' && this.p2.state === 'ATTACKING' && Math.random() < 0.3) {
            this.pendingActions.push({
              frames: 15,
              action: () => {
                if (!this.gameOver) {
                  this.p1.takeDamage({ ...this.p2.activeHitbox!, damage: finalDamage * 0.5, type: 'DIVERGENT' });
                  this.p2.createEffect(this.p1.position.x + this.p1.width / 2, this.p1.position.y + this.p1.height / 2, 'IMPACT', '#FFD700', 5);
                }
              }
            });
          }

          // Higuruma Domain Effect
          if (this.p2.config.name === 'Cursed Lawyer' && this.p2.state === 'SPECIAL_4') {
            const rand = Math.random();
            if (rand < 0.33) {
              // Executioner's Sword
              this.p2.hasExecutionerSword = true;
              this.p2.executionerSwordTimer = 600; // 10 seconds
              this.p2.speak('Executioner\'s Sword!');
            } else if (rand < 0.66) {
              // Confiscation (Extended)
              this.p1.isConfiscated = true;
              this.p1.confiscationTimer = 3600; // 60 seconds
              this.p1.speak('Confiscation: 60 Seconds!');
            } else {
              // Nothing
              this.p2.speak('Not Guilty.');
            }
          }

          // Yuta Copy Logic
          if (this.p2.config.name === 'Cursed Child' && this.p2.state === 'ATTACKING' && this.p2.activeHitbox.type === 'COPY') {
            if (this.p1.lastMoveUsed && 
                this.p1.lastMoveUsed.name !== 'Infinite Void' && 
                this.p1.lastMoveUsed.name !== 'Malevolent Shrine' && 
                this.p1.lastMoveUsed.name !== 'Authentic Mutual Love' &&
                this.p1.lastMoveUsed.name !== 'Chimera Shadow Garden') {
              this.p2.copiedMove = this.p1.lastMoveUsed;
              this.p2.speak('Copied: ' + this.p2.copiedMove.name);
              this.p2.createEffect(this.p1.position.x + this.p1.width / 2, this.p1.position.y + this.p1.height / 2, 'IMPACT', 'white', 10);
            }
          }

          this.shakeIntensity = Math.min(this.shakeIntensity + finalDamage * 0.5, 15);
          // Super Meter: Gain energy on dealing damage
          this.p2.energy = Math.min(this.p2.config.maxEnergy, this.p2.energy + finalDamage * 0.8);
          
          if (this.p2.activeHitbox.type === 'BLACK_FLASH') {
            this.p2.energy = Math.min(this.p2.config.maxEnergy, this.p2.energy + this.p2.config.maxEnergy / 3);
          }
        } else {
          // Reset combo if blocked
          this.p2.comboCount = 0;
          this.p2.comboTimer = 0;
          
          // Super Meter: Gain a small amount of energy even if blocked
          this.p2.energy = Math.min(this.p2.config.maxEnergy, this.p2.energy + this.p2.activeHitbox.damage * 0.3);
        }
        if (this.p2.activeHitbox.type !== 'SHRINE' && this.p2.activeHitbox.type !== 'BENEVOLENT' && this.p2.activeHitbox.type !== 'CHIMERA') {
          this.p2.hitboxActive = true;
        }
      }
    }
  }

  startClash() {
    this.isClashing = true;
    this.clashTimer = this.CLASH_DURATION;
    
    // Domain Refinement: Give a head start based on current health and energy
    const p1Refinement = (this.p1.health / this.p1.config.maxHealth) * 10 + (this.p1.energy / this.p1.config.maxEnergy) * 5;
    const p2Refinement = (this.p2.health / this.p2.config.maxHealth) * 10 + (this.p2.energy / this.p2.config.maxEnergy) * 5;
    
    this.p1ClashScore = Math.floor(p1Refinement);
    this.p2ClashScore = Math.floor(p2Refinement);
    
    this.p1.state = 'CLASHING';
    this.p2.state = 'CLASHING';
    this.shakeIntensity = 15;
    
    // Reset energy after domain use
    this.p1.energy = 0;
    this.p2.energy = 0;
  }

  updateClash() {
    this.clashTimer--;
    
    if (this.isNPCMode) {
      // NPC mashing speed based on difficulty or randomness
      const npcMashingSpeed = 0.08 + Math.random() * 0.05;
      if (Math.random() < npcMashingSpeed) this.p2ClashScore++;
    }

    // Tug of war effect: scores decay slightly to keep it intense
    if (this.clashTimer % 60 === 0) {
      this.p1ClashScore = Math.max(0, this.p1ClashScore - 1);
      this.p2ClashScore = Math.max(0, this.p2ClashScore - 1);
    }

    this.shakeIntensity = Math.min(this.shakeIntensity + 0.1, 25);

    if (this.clashTimer <= 0) {
      this.isClashing = false;
      const winner = this.p1ClashScore >= this.p2ClashScore ? this.p1 : this.p2;
      const loser = winner === this.p1 ? this.p2 : this.p1;
      
      // Winner gets a massive boost, loser takes heavy damage and long stun
      const scoreDiff = Math.abs(this.p1ClashScore - this.p2ClashScore);
      const damageBonus = Math.min(scoreDiff * 2, 40);
      
      loser.health -= (50 + damageBonus);
      loser.stunTimer = 180;
      loser.state = 'KNOCKDOWN';
      loser.knockdownTimer = 180;
      
      winner.state = 'SPECIAL_4';
      winner.stateTimer = 150; // Longer domain for winner
      winner.energy = 50; // Refund some energy to the winner
      this.shakeIntensity = 30;
    }
  }

  rectIntersect(r1: any, r2: any) {
    return !(r2.x > r1.x + r1.width || 
             r2.x + r2.width < r1.x || 
             r2.y > r1.y + r1.height ||
             r2.y + r2.height < r1.y);
  }

  addSourceToMoves(config: CharacterConfig): CharacterConfig {
    return {
      ...config,
      moveset: {
        basic: { ...config.moveset.basic, sourceCharacter: config.name },
        uppercut: { ...config.moveset.uppercut, sourceCharacter: config.name },
        downslam: { ...config.moveset.downslam, sourceCharacter: config.name },
        special: { ...config.moveset.special, sourceCharacter: config.name },
      }
    };
  }

  randomizeMoves(config: CharacterConfig): CharacterConfig {
    const allConfigs = [GOJO_CONFIG, SUKUNA_CONFIG, VESSEL_CONFIG, SHADOW_VESSEL_CONFIG, BLOOD_MANIPULATOR_CONFIG, RYU_CONFIG, MAKI_CONFIG, YUTA_CONFIG, URO_CONFIG, HIGURUMA_CONFIG, ANGEL_CONFIG, STAR_RAGE_CONFIG];
    
    // Shuffle configs to ensure different characters for each move if possible
    const shuffled = [...allConfigs].sort(() => Math.random() - 0.5);

    return {
      ...config,
      moveset: {
        basic: { ...shuffled[0].moveset.basic, sourceCharacter: shuffled[0].name },
        uppercut: { ...shuffled[1].moveset.uppercut, sourceCharacter: shuffled[1].name },
        downslam: { ...shuffled[2].moveset.downslam, sourceCharacter: shuffled[2].name },
        special: { ...shuffled[3].moveset.special, sourceCharacter: shuffled[3].name },
      }
    };
  }

  draw() {
    this.ctx.save();
    if (this.shakeIntensity > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.ctx.translate(sx, sy);
    }
    
    this.ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Background
    this.ctx.fillStyle = '#1a1a1a';
    this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Ground
    this.ctx.fillStyle = '#333';
    this.ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);

    // Domain Expansion Darkening
    const p1Domain = (this.p1.state === 'SPECIAL_4' && this.p1.stateTimer > 0);
    const p2Domain = (this.p2.state === 'SPECIAL_4' && this.p2.stateTimer > 0);
    if (p1Domain || p2Domain) {
      this.ctx.save();
      const domainColor = p1Domain ? this.p1.config.color : this.p2.config.color;
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      
      // Domain Pulse
      this.ctx.strokeStyle = domainColor;
      this.ctx.lineWidth = 2;
      this.ctx.globalAlpha = 0.2;
      const time = Date.now() / 1000;
      for (let i = 0; i < 5; i++) {
        const r = (time * 200 + i * 200) % 1000;
        this.ctx.beginPath();
        this.ctx.arc(GAME_WIDTH / 2, GAME_HEIGHT / 2, r, 0, Math.PI * 2);
        this.ctx.stroke();
      }
      this.ctx.restore();
    }

    // Fighters
    const now = Date.now();
    this.p1.draw(this.ctx, now);
    this.p2.draw(this.ctx, now);

    // HUD
    this.drawHUD();
    this.drawCooldowns();

    if (this.isClashing) {
      this.drawClashUI();
    }

    this.ctx.restore();
  }

  drawClashUI() {
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;

    // Background overlay with pulsing effect
    const pulse = Math.sin(Date.now() / 100) * 0.1;
    this.ctx.fillStyle = `rgba(0, 0, 0, ${0.7 + pulse})`;
    this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Clash Text with glow
    this.ctx.shadowBlur = 20;
    this.ctx.shadowColor = 'white';
    this.ctx.fillStyle = 'white';
    this.ctx.font = 'bold 80px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('DOMAIN CLASH!', centerX, centerY - 150);
    this.ctx.shadowBlur = 0;

    this.ctx.font = 'bold 30px Arial';
    this.ctx.fillStyle = '#aaa';
    this.ctx.fillText('MASH ATTACK TO OVERPOWER!', centerX, centerY - 100);

    // Progress Bar (Tug of War)
    const barWidth = 600;
    const barHeight = 50;
    const barX = centerX - barWidth / 2;
    const barY = centerY - 25;

    // Bar Background
    this.ctx.fillStyle = '#111';
    this.ctx.fillRect(barX - 5, barY - 5, barWidth + 10, barHeight + 10);
    this.ctx.strokeStyle = '#444';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(barX - 5, barY - 5, barWidth + 10, barHeight + 10);

    const totalScore = this.p1ClashScore + this.p2ClashScore || 1;
    const p1Ratio = this.p1ClashScore / totalScore;
    
    // P1 Section
    this.ctx.fillStyle = this.p1.config.color;
    this.ctx.fillRect(barX, barY, barWidth * p1Ratio, barHeight);
    
    // P2 Section
    this.ctx.fillStyle = this.p2.config.color;
    this.ctx.fillRect(barX + barWidth * p1Ratio, barY, barWidth * (1 - p1Ratio), barHeight);

    // Center Marker (The "Clash Point")
    this.ctx.fillStyle = 'white';
    const markerX = barX + barWidth * p1Ratio;
    this.ctx.fillRect(markerX - 2, barY - 10, 4, barHeight + 20);
    
    // Sparks at the clash point
    for (let i = 0; i < 5; i++) {
      const sx = markerX + (Math.random() - 0.5) * 40;
      const sy = barY + Math.random() * barHeight;
      this.ctx.fillStyle = Math.random() > 0.5 ? this.p1.config.color : this.p2.config.color;
      this.ctx.fillRect(sx, sy, 4, 4);
    }

    // Timer Circle
    const timerRadius = 40;
    const timerX = centerX;
    const timerY = centerY + 120;
    
    this.ctx.beginPath();
    this.ctx.arc(timerX, timerY, timerRadius, -Math.PI / 2, -Math.PI / 2 + (this.clashTimer / this.CLASH_DURATION) * Math.PI * 2);
    this.ctx.strokeStyle = 'white';
    this.ctx.lineWidth = 8;
    this.ctx.stroke();
    
    this.ctx.fillStyle = 'white';
    this.ctx.font = 'bold 30px Arial';
    this.ctx.fillText(Math.ceil(this.clashTimer / 60).toString(), timerX, timerY + 10);

    // Player Names and Scores
    this.ctx.font = 'bold 20px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillStyle = this.p1.config.color;
    this.ctx.fillText(this.p1.config.name, barX, barY - 20);
    
    this.ctx.textAlign = 'right';
    this.ctx.fillStyle = this.p2.config.color;
    this.ctx.fillText(this.p2.config.name, barX + barWidth, barY - 20);
  }

  drawCooldowns() {
    const boxSize = 25;
    const gap = 5;
    const y = 105;

    // P1 Cooldowns
    const p1Moves = ['basic', 'uppercut', 'downslam', 'special'];
    if (this.p1.config.name === 'Cursed Child') {
      p1Moves.push('special2');
    }
    p1Moves.forEach((move, i) => {
      const x = 20 + i * (boxSize + gap);
      const cooldown = this.p1.cooldowns[move];
      const moveConfig = (this.p1.config.moveset as any)[move] || (move === 'special2' ? this.p1.copiedMove : null);
      if (!moveConfig) return;
      const maxCooldown = moveConfig.cooldown;
      
      // Box background
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      this.ctx.fillRect(x, y, boxSize, boxSize);
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      this.ctx.strokeRect(x, y, boxSize, boxSize);
      
      // Label
      this.ctx.fillStyle = 'white';
      this.ctx.font = '10px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText((i + 1).toString(), x + boxSize / 2, y + boxSize / 2 + 4);
      
      // Cooldown overlay
      if (cooldown > 0) {
        this.ctx.fillStyle = 'rgba(255, 0, 0, 0.4)';
        const height = (cooldown / maxCooldown) * boxSize;
        this.ctx.fillRect(x, y + boxSize - height, boxSize, height);
      }
    });

    // P2 Cooldowns
    const p2Moves = ['basic', 'uppercut', 'downslam', 'special'];
    if (this.p2.config.name === 'Cursed Child') {
      p2Moves.push('special2');
    }
    p2Moves.forEach((move, i) => {
      const x = GAME_WIDTH - 20 - (p2Moves.length - i) * (boxSize + gap);
      const cooldown = this.p2.cooldowns[move];
      const moveConfig = (this.p2.config.moveset as any)[move] || (move === 'special2' ? this.p2.copiedMove : null);
      if (!moveConfig) return;
      const maxCooldown = moveConfig.cooldown;
      
      // Box background
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      this.ctx.fillRect(x, y, boxSize, boxSize);
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      this.ctx.strokeRect(x, y, boxSize, boxSize);
      
      // Label
      this.ctx.fillStyle = 'white';
      this.ctx.font = '10px Arial';
      this.ctx.textAlign = 'center';
      const label = this.p2.config.name === 'King of Curses' ? (i + 1).toString() : ['J', 'K', 'L', ';'][i];
      this.ctx.fillText(label, x + boxSize / 2, y + boxSize / 2 + 4);
      
      // Cooldown overlay
      if (cooldown > 0) {
        this.ctx.fillStyle = 'rgba(255, 0, 0, 0.4)';
        const height = (cooldown / maxCooldown) * boxSize;
        this.ctx.fillRect(x, y + boxSize - height, boxSize, height);
      }
    });
    
    this.ctx.textAlign = 'left';
  }

  drawHUD() {
    // P1 Name
    this.ctx.fillStyle = 'white';
    this.ctx.font = '20px Arial';
    this.ctx.fillText(this.p1.config.name, 20, 30);
    
    if (this.isTutorial) {
      this.ctx.fillStyle = '#FFD700';
      this.ctx.font = 'bold 14px Arial';
      this.ctx.fillText('TUTORIAL MODE', 20, 135);
    }

    if (this.gameMode === 'TRAINING') {
      this.ctx.fillStyle = '#00FF00';
      this.ctx.font = 'bold 14px Arial';
      this.ctx.fillText('TRAINING MODE (DUMMY)', 20, 135);
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.font = '10px Arial';
      this.ctx.fillText('PRESS [R] TO RESET DUMMY', 20, 150);
    }
    
    if (this.p1.lastHitTimer === 0 && this.p1.health < this.p1.config.maxHealth) {
      this.ctx.fillStyle = '#00FF00';
      this.ctx.font = 'bold 10px Arial';
      this.ctx.fillText('RCT ACTIVE', 20, 45);
    }

    // P1 Health Bar
    const p1HealthWidth = (this.p1.health / this.p1.config.maxHealth) * 400;
    this.ctx.fillStyle = '#333';
    this.ctx.fillRect(20, 50, 400, 30);
    this.ctx.fillStyle = this.p1.health < 30 ? '#ff0000' : '#00ff00';
    if (this.p1.lastHitTimer === 0 && this.p1.health < this.p1.config.maxHealth) {
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#00FF00';
    }
    this.ctx.fillRect(20, 50, p1HealthWidth, 30);
    this.ctx.shadowBlur = 0;

    // P1 Energy Bar
    if (this.p1.config.maxEnergy > 0) {
      const p1EnergyWidth = (this.p1.energy / this.p1.config.maxEnergy) * 400;
      this.ctx.fillStyle = '#333';
      this.ctx.fillRect(20, 85, 400, 10);
      this.ctx.fillStyle = '#00BFFF';
      this.ctx.fillRect(20, 85, p1EnergyWidth, 10);
    } else {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      this.ctx.fillRect(20, 85, 400, 10);
      this.ctx.fillStyle = 'white';
      this.ctx.font = 'bold 8px Arial';
      this.ctx.fillText('HEAVENLY RESTRICTION: ZERO CURSED ENERGY', 25, 93);
    }

    // P2 Name
    this.ctx.textAlign = 'right';
    this.ctx.fillText(this.p2.config.name, GAME_WIDTH - 20, 30);
    
    if (this.p2.lastHitTimer === 0 && this.p2.health < this.p2.config.maxHealth) {
      this.ctx.fillStyle = '#00FF00';
      this.ctx.font = 'bold 10px Arial';
      this.ctx.fillText('RCT ACTIVE', GAME_WIDTH - 20, 45);
    }

    // P2 Health Bar
    const p2HealthWidth = (this.p2.health / this.p2.config.maxHealth) * 400;
    this.ctx.fillStyle = '#333';
    this.ctx.fillRect(GAME_WIDTH - 420, 50, 400, 30);
    this.ctx.fillStyle = this.p2.health < 30 ? '#ff0000' : '#00ff00';
    if (this.p2.lastHitTimer === 0 && this.p2.health < this.p2.config.maxHealth) {
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#00FF00';
    }
    this.ctx.fillRect(GAME_WIDTH - 20 - p2HealthWidth, 50, p2HealthWidth, 30);
    this.ctx.shadowBlur = 0;

    // P2 Energy Bar
    if (this.p2.config.maxEnergy > 0) {
      const p2EnergyWidth = (this.p2.energy / this.p2.config.maxEnergy) * 400;
      this.ctx.fillStyle = '#333';
      this.ctx.fillRect(GAME_WIDTH - 420, 85, 400, 10);
      this.ctx.fillStyle = '#00BFFF';
      this.ctx.fillRect(GAME_WIDTH - 20 - p2EnergyWidth, 85, p2EnergyWidth, 10);
    } else {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      this.ctx.fillRect(GAME_WIDTH - 420, 85, 400, 10);
      this.ctx.fillStyle = 'white';
      this.ctx.font = 'bold 8px Arial';
      this.ctx.textAlign = 'right';
      this.ctx.fillText('HEAVENLY RESTRICTION: ZERO CURSED ENERGY', GAME_WIDTH - 25, 93);
      this.ctx.textAlign = 'left';
    }
    
    // Copied Move Display
    if (this.p1.config.name === 'Cursed Child' && this.p1.copiedMove) {
      this.ctx.fillStyle = 'white';
      this.ctx.font = 'bold 10px Arial';
      this.ctx.fillText('COPIED: ' + this.p1.copiedMove.name + ' (Key 5)', 20, 150);
    }
    if (this.p2.config.name === 'Cursed Child' && this.p2.copiedMove) {
      this.ctx.fillStyle = 'white';
      this.ctx.font = 'bold 10px Arial';
      this.ctx.textAlign = 'right';
      this.ctx.fillText('COPIED: ' + this.p2.copiedMove.name + ' (Key I)', GAME_WIDTH - 20, 150);
      this.ctx.textAlign = 'left';
    }
    
    this.ctx.textAlign = 'left';

    // Controls Help
    this.ctx.font = '12px Arial';
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    
    const getHelpText = (fighter: Fighter, playerNum: number) => {
      const prefix = playerNum === 1 ? 'P1: WASD' : 'P2: Arrows';
      const keys = playerNum === 1 ? '1, 2, 3, 4' : 'J, K, L, ;';
      
      if (fighter.config.name === 'The Honored One') {
        return `${prefix}, ${keys} (Blue, Red, Purple, Void)`;
      } else if (fighter.config.name === 'King of Curses') {
        return `${prefix}, ${keys} (Dismantle, Cleave, Fuga, Shrine)`;
      } else if (fighter.config.name === 'Vessel') {
        return `${prefix}, ${keys} (Divergent, Black Flash, Blood, Benevolent)`;
      } else if (fighter.config.name === 'Shadow Vessel') {
        return `${prefix}, ${keys} (Nue, Orochi, Shadow Step, Chimera)`;
      } else if (fighter.config.name === 'Blood Manipulator') {
        return `${prefix}, ${keys} (Piercing, Daggers, Rain, Plasma)`;
      } else if (fighter.config.name === 'Canon Guy') {
        return `${prefix}, ${keys} (Granite, Barrage, Air, Maximum)`;
      } else if (fighter.config.name === 'Heavenly Restriction') {
        return `${prefix}, ${keys} (Cloud, Bone, Soul, Speed)`;
      } else if (fighter.config.name === 'Angel') {
        return `${prefix}, ${keys} (Strike, Purify, Destiny, Output)`;
      } else if (fighter.config.name === 'Star Rage') {
        return `${prefix}, ${keys} (Punch, Kick, Garuda, Black Hole)`;
      }
      return `${prefix}, ${keys}`;
    };
    
    this.ctx.fillText(getHelpText(this.p1, 1), 20, GAME_HEIGHT - 20);
    
    // Super Ready Indicators
    if (this.p1.energy >= this.p1.config.maxEnergy) {
      this.ctx.fillStyle = '#FFD700';
      this.ctx.font = 'bold 14px Arial';
      this.ctx.fillText('SUPER READY!', 20, 55);
    }
    
    this.ctx.textAlign = 'right';
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    this.ctx.font = '12px Arial';
    this.ctx.fillText(getHelpText(this.p2, 2), GAME_WIDTH - 20, GAME_HEIGHT - 20);
    
    if (this.p2.energy >= this.p2.config.maxEnergy) {
      this.ctx.fillStyle = '#FFD700';
      this.ctx.font = 'bold 14px Arial';
      this.ctx.fillText('SUPER READY!', GAME_WIDTH - 20, 55);
    }
    
    // Combo Display
    if (this.p1.comboCount > 1) {
      this.ctx.textAlign = 'left';
      this.ctx.fillStyle = '#FF4500';
      this.ctx.font = 'bold 32px Arial';
      this.ctx.fillText(`${this.p1.comboCount} HIT COMBO!`, 20, 160);
      
      // Combo timer bar
      const timerWidth = 100;
      this.ctx.fillStyle = 'rgba(255, 69, 0, 0.3)';
      this.ctx.fillRect(20, 170, timerWidth, 4);
      this.ctx.fillStyle = '#FF4500';
      this.ctx.fillRect(20, 170, (this.p1.comboTimer / this.p1.COMBO_WINDOW) * timerWidth, 4);
    }

    if (this.p2.comboCount > 1) {
      this.ctx.textAlign = 'right';
      this.ctx.fillStyle = '#FF4500';
      this.ctx.font = 'bold 32px Arial';
      this.ctx.fillText(`${this.p2.comboCount} HIT COMBO!`, GAME_WIDTH - 20, 160);
      
      // Combo timer bar
      const timerWidth = 100;
      this.ctx.fillStyle = 'rgba(255, 69, 0, 0.3)';
      this.ctx.fillRect(GAME_WIDTH - 20 - timerWidth, 170, timerWidth, 4);
      this.ctx.fillStyle = '#FF4500';
      this.ctx.fillRect(GAME_WIDTH - 20 - timerWidth, 170, (this.p2.comboTimer / this.p2.COMBO_WINDOW) * timerWidth, 4);
    }
    
    this.ctx.textAlign = 'left';
  }
}
