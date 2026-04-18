export type FighterState = 
  | 'IDLE' 
  | 'WALKING' 
  | 'JUMPING' 
  | 'FALLING' 
  | 'ATTACKING' 
  | 'BLOCKING' 
  | 'HIT' 
  | 'KNOCKDOWN' 
  | 'DASHING'
  | 'UPPERCUT'
  | 'DOWNSLAM'
  | 'SPECIAL_1'
  | 'SPECIAL_2'
  | 'SPECIAL_3'
  | 'SPECIAL_4'
  | 'CLASHING'
  | 'BARRAGE';

export interface Vector {
  x: number;
  y: number;
}

export interface Hitbox {
  x: number;
  y: number;
  width: number;
  height: number;
  damage: number;
  knockback: Vector;
  type: 'NORMAL' | 'UPPERCUT' | 'DOWNSLAM' | 'BLUE' | 'RED' | 'PURPLE' | 'VOID' | 'SHRINE' | 'DIVERGENT' | 'BLACK_FLASH' | 'BLOOD' | 'BLOOD_RAIN' | 'BLOOD_MELEE' | 'BENEVOLENT' | 'NUE' | 'OROCHI' | 'SHADOW_STEP' | 'CHIMERA' | 'RYU_BLAST' | 'RYU_BARRAGE' | 'MELEE' | 'SPECIAL' | 'CURSED_SPEECH' | 'LOVE_BEAM' | 'SWORD_PICKUP' | 'COPY' | 'PROJECTILE' | 'GRAB' | 'EXECUTIONER_SWORD' | 'PURIFICATION' | 'DESTINY' | 'SOUL_STUN' | 'JUDGE';
}

export type GameMode = 'NORMAL' | 'ROULETTE' | 'INFINITE_ENERGY' | 'TRAINING';

export interface CharacterConfig {
  name: string;
  color: string;
  maxHealth: number;
  maxEnergy: number;
  speed: number;
  jumpForce: number;
  lore?: string;
  introQuote: string;
  victoryQuote: string;
  victoryTheme: string;
  passive?: {
    name: string;
    description: string;
  };
  introType?: 'VOID' | 'SLASH' | 'SHADOW' | 'IMPACT' | 'FLAMES' | 'LIGHTNING' | 'BLOOD' | 'NATURE' | 'TECH' | 'DARKNESS' | 'STEEL' | 'HEAVENLY' | 'ICE';
  moveset: {
    basic: Move;
    uppercut: Move;
    downslam: Move;
    special: Move;
    special2?: Move;
    special3?: Move;
    special4?: Move;
  };
}

export interface Move {
  name: string;
  duration: number;
  hitboxFrame: number;
  hitboxSize: { width: number; height: number };
  damage: number;
  knockback: Vector;
  energyCost: number;
  cooldown: number; // in frames
  description?: string;
  sourceCharacter?: string;
}
