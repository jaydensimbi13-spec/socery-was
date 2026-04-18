import { FighterState, Vector, Hitbox, CharacterConfig, GameMode, Move } from './types';
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, GRAVITY, FRICTION, BLOCK_REDUCTION } from './constants';
import { audioManager } from './AudioManager';

const MEGUMI_SHADOW_SET = {
  basic: {
    name: 'Toad: Tongue Pull',
    duration: 35,
    hitboxFrame: 10,
    hitboxSize: { width: 150, height: 40 },
    damage: 10,
    knockback: { x: -8, y: -2 },
    energyCost: 0,
    cooldown: 0,
    description: 'Summons a toad to pull the opponent closer with its tongue.'
  },
  uppercut: {
    name: 'Rabbit Swarm: Lift',
    duration: 40,
    hitboxFrame: 5,
    hitboxSize: { width: 140, height: 100 },
    damage: 6,
    knockback: { x: 2, y: -14 },
    energyCost: 15,
    cooldown: 35,
    description: 'A flurry of rabbits lifts the opponent into the air.'
  },
  downslam: {
    name: 'Max Elephant: Heavy Drop',
    duration: 65,
    hitboxFrame: 35,
    hitboxSize: { width: 200, height: 150 },
    damage: 35,
    knockback: { x: 0, y: 24 },
    energyCost: 40,
    cooldown: 90,
    description: 'Max Elephant falls from above to crush the foe.'
  }
};

const MEGUMI_DOMAIN_SET = {
  basic: {
     name: 'Piercing Ox',
     duration: 40,
     hitboxFrame: 15,
     hitboxSize: { width: 180, height: 80 },
     damage: 28,
     knockback: { x: 20, y: 0 },
     energyCost: 25,
     cooldown: 50,
     description: 'Summons Piercing Ox to charge forward with unstoppable momentum.'
  },
  uppercut: {
     name: 'Agito: Treading Heavens',
     duration: 50,
     hitboxFrame: 12,
     hitboxSize: { width: 120, height: 200 },
     damage: 30,
     knockback: { x: 5, y: -20 },
     energyCost: 45,
     cooldown: 120,
     description: 'Summons the merged beast Agito for a devastating vertical strike.'
  },
  downslam: {
     name: 'Domain: Burial',
     duration: 70,
     hitboxFrame: 40,
     hitboxSize: { width: 800, height: 60 },
     damage: 40,
     knockback: { x: 0, y: 30 },
     energyCost: 60,
     cooldown: 300,
     description: 'Floods a large area with shadows, burying those caught within.'
  }
};

interface VisualEffect {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: 'SPARK' | 'PARTICLE' | 'TRAIL' | 'IMPACT' | 'BLOOD' | 'RIPPLE' | 'SLASH' | 'SHOCKWAVE';
  alpha?: number;
}

export class Fighter {
  position: Vector;
  velocity: Vector;
  width: number = 60;
  height: number = 120;
  state: FighterState = 'IDLE';
  facing: 'LEFT' | 'RIGHT' = 'RIGHT';
  health: number;
  energy: number = 0;
  config: CharacterConfig;
  gameMode: GameMode;
  
  // State timers
  stateTimer: number = 0;
  hitStun: number = 0;
  knockdownTimer: number = 0;
  frozenTimer: number = 0;
  stunTimer: number = 0;
  poisonTimer: number = 0;
  isShadow: boolean = false;
  shadowTimer: number = 0;
  nueCharge: number = 0;
  isChargingNue: boolean = false;
  barrageCount: number = 0;
  
  // Blood Manipulator specific
  bloodDaggersActive: boolean = false;
  bloodRainTimer: number = 0;
  plasmaWaveCharge: number = 0;
  currentMoveSource: string | null = null;
  
  // Yuta specific
  copiedMove: Move | null = null;
  lastMoveUsed: Move | null = null;
  domainSwords: { x: number, y: number, move: Move }[] = [];
  
  // Uro specific
  isFlying: boolean = false;
  isCountering: boolean = false;
  reflectedDamage: number = 0;
  
  // Higuruma specific
  isConfiscated: boolean = false;
  confiscationTimer: number = 0;
  hasExecutionerSword: boolean = false;
  executionerSwordTimer: number = 0;
  
  // New state variables
  blockDuration: number = 0;
  abilityLockTimer: number = 0;
  hollowNukeTimer: number = 0;
  isBlackHole: boolean = false;
  targetX: number | null = null;
  rikaShield: number = 0;
  sixEyesTimer: number = 0;
  invincibleTimer: number = 0;
  jumpCount: number = 0;
  hasUsedLevelZero: boolean = false;
  
  // Moveset Switching (Megumi specific)
  movesetIndex: number = 0;
  originalMoveset: any = null;
  
  // Regeneration
  lastHitTimer: number = 0;
  readonly REGEN_DELAY: number = 300; // 5 seconds at 60fps
  readonly REGEN_RATE: number = 0.05;
  readonly ENERGY_REGEN_RATE: number = 0.02;
  
  // Cooldowns
  cooldowns: { [key: string]: number } = {
    basic: 0,
    uppercut: 0,
    downslam: 0,
    special: 0,
    special2: 0,
    special3: 0
  };
  
  // Combo system
  comboCount: number = 0;
  comboTimer: number = 0;
  readonly COMBO_WINDOW: number = 110; 

  // Combo Breaker system (Escaping long combos)
  consecutiveHitsTaken: number = 0;
  hitsTakenTimer: number = 0;
  readonly COMBO_BREAKER_THRESHOLD: number = 5;
  readonly COMBO_BREAKER_WINDOW: number = 90; // 1.5s at 60fps
  isComboBreaker: boolean = false;
  
  // Pre-created utterances for instant playback
  utterances: Map<string, SpeechSynthesisUtterance> = new Map();
  
  // Hitbox
  activeHitbox: Hitbox | null = null;
  hitboxActive: boolean = false;
  
  // Input states
  isBlocking: boolean = false;
  canMove: boolean = true;
  effects: VisualEffect[] = [];
  private static readonly MAX_EFFECTS = 150;
  
  private speechIntervalId: any;

  private addEffect(effect: VisualEffect) {
    if (this.effects.length < Fighter.MAX_EFFECTS) {
      this.effects.push(effect);
    }
  }

  createEffect(x: number, y: number, type: VisualEffect['type'], color: string = 'white', count: number = 1) {
    if (this.effects.length >= Fighter.MAX_EFFECTS) return;

    if (type === 'SHOCKWAVE') {
      this.effects.push({
        x, y, vx: 0, vy: 0, life: 30, maxLife: 30, color, size: 10, type: 'SHOCKWAVE', alpha: 1
      });
      return;
    }
    if (type === 'RIPPLE') {
      for (let i = 0; i < count; i++) {
        this.effects.push({
          x, y, vx: 0, vy: 0, life: 20 + i * 5, maxLife: 40, color, size: 5, type: 'RIPPLE', alpha: 1
        });
      }
      return;
    }

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      this.effects.push({
        x,
        y,
        vx: type === 'TRAIL' ? (this.facing === 'RIGHT' ? -2 : 2) : 
            type === 'SLASH' ? (this.facing === 'RIGHT' ? 8 : -8) : Math.cos(angle) * speed,
        vy: type === 'TRAIL' ? (Math.random() - 0.5) * 2 : 
            type === 'SLASH' ? (Math.random() - 0.5) * 4 : Math.sin(angle) * speed,
        life: type === 'TRAIL' ? 10 : type === 'SLASH' ? 15 : 20 + Math.random() * 20,
        maxLife: type === 'TRAIL' ? 10 : type === 'SLASH' ? 15 : 40,
        color,
        size: type === 'IMPACT' ? 10 + Math.random() * 10 : 
              type === 'SLASH' ? 15 + Math.random() * 20 : 2 + Math.random() * 3,
        type,
        alpha: 1
      });
    }
  }

  updateEffects() {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      effect.x += effect.vx;
      effect.y += effect.vy;
      effect.life--;
      effect.alpha = effect.life / effect.maxLife;
      if (effect.life <= 0) {
        this.effects.splice(i, 1);
      }
    }
  }

  constructor(x: number, config: CharacterConfig, facing: 'LEFT' | 'RIGHT', gameMode: GameMode = 'NORMAL') {
    this.position = { x, y: GROUND_Y - this.height };
    this.velocity = { x: 0, y: 0 };
    // Deep copy config to allow per-instance moveset switching
    this.config = JSON.parse(JSON.stringify(config));
    this.originalMoveset = JSON.parse(JSON.stringify(config.moveset));
    this.gameMode = gameMode;
    this.health = config.maxHealth;
    this.facing = facing;
    this.initUtterances();
  }

  initUtterances() {
    const lines = [
      'Jutsushiki Junten: Ao', 'Jutsushiki 反転: Aka', 'Kyoshiki: Murasaki', 'Ryoiki Tenkai: Muryokusho',
      'Kai', 'Hachi', 'Fuga', 'Ryoiki Tenkai: Fukuma Mizushi',
      'Keitai Ken', 'Kokusen', 'Sekiranfushi',
      'Nue', 'Orochi', 'Kage', 'Ryoiki Tenkai: Chimera Shadow Garden'
    ];
    
    lines.forEach(line => {
      const utterance = new SpeechSynthesisUtterance(line);
      utterance.lang = 'ja-JP';
      utterance.rate = 1.2; // Slightly faster for game feel
      if (this.config.name === 'The Honored One') utterance.pitch = 1.1;
      if (this.config.name === 'King of Curses') utterance.pitch = 0.6;
      if (this.config.name === 'Vessel') utterance.pitch = 0.9;
      if (this.config.name === 'Shadow Vessel') utterance.pitch = 0.8;
      this.utterances.set(line, utterance);
    });
    
    // Attempt to warm up the engine immediately
    const warmUp = new SpeechSynthesisUtterance('');
    warmUp.volume = 0;
    window.speechSynthesis.speak(warmUp);
    
    // Keep-alive interval to prevent the engine from going to sleep
    this.speechIntervalId = setInterval(() => {
      if (!window.speechSynthesis.speaking) {
        const silent = new SpeechSynthesisUtterance('');
        silent.volume = 0;
        window.speechSynthesis.speak(silent);
      }
    }, 10000);
    
    // Set voice when ready
    const setVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const jaVoice = voices.find(v => v.lang.startsWith('ja')) || voices.find(v => v.lang.includes('JP'));
      if (jaVoice) {
        this.utterances.forEach(u => u.voice = jaVoice);
      }
    };
    
    setVoice();
    window.speechSynthesis.onvoiceschanged = setVoice;
  }

  destroy() {
    if (this.speechIntervalId) {
      clearInterval(this.speechIntervalId);
    }
  }

  update() {
    if (this.frozenTimer > 0) {
      this.frozenTimer--;
      this.velocity.x = 0;
      this.velocity.y = 0;
      return;
    }

    if (this.comboTimer > 0) {
      this.comboTimer--;
      if (this.comboTimer === 0) {
        this.comboCount = 0;
      }
    }

    if (this.stunTimer > 0) {
      if (this.config.passive?.name === 'Heavenly Restriction') {
        this.stunTimer = 0;
      } else {
        this.stunTimer--;
        this.velocity.x = 0;
        return;
      }
    }

    if (this.poisonTimer > 0) {
      this.poisonTimer--;
      if (this.poisonTimer % 60 === 0) {
        this.health -= 1;
      }
    }

    if (this.isShadow) {
      this.shadowTimer--;
      if (this.shadowTimer <= 0) {
        this.explodeShadow();
      }
    }

    if (this.isChargingNue) {
      this.nueCharge = Math.min(this.nueCharge + 1, 60);
    }

    if (this.bloodRainTimer > 0) {
      this.bloodRainTimer--;
    }

    if (this.invincibleTimer > 0) {
      this.invincibleTimer--;
    }

    if (this.hitsTakenTimer > 0) {
      this.hitsTakenTimer--;
      if (this.hitsTakenTimer === 0) {
        this.consecutiveHitsTaken = 0;
      }
    }

    if (this.state === 'SPECIAL_4' && this.config.name === 'Blood Manipulator') {
      this.plasmaWaveCharge++;
    } else {
      this.plasmaWaveCharge = 0;
    }

    // Update cooldowns
    for (const key in this.cooldowns) {
      if (this.cooldowns[key] > 0) {
        this.cooldowns[key]--;
      }
    }

    // Ability Lock
    if (this.abilityLockTimer > 0) {
      this.abilityLockTimer--;
    }

    // Hollow Nuke Timer
    if (this.hollowNukeTimer > 0) {
      this.hollowNukeTimer--;
    }

    // Health Regeneration (Reverse Cursed Technique)
    if (this.lastHitTimer > 0) {
      this.lastHitTimer--;
    } else if (this.health < this.config.maxHealth && this.config.name !== 'Heavenly Restriction') {
      const regenMult = this.config.passive?.name === 'Reverse Cursed Technique' ? 2.0 : 1.0;
      this.health = Math.min(this.config.maxHealth, this.health + this.REGEN_RATE * regenMult);
    }

    // Passive: Saiyan Pride (Damage scaling)
    // This is handled in the takeDamage and dealDamage logic, but we can update a multiplier here if needed.
    // Actually, it's better to calculate it on the fly during damage calculation.

    // Passive: Rika's Protection Shield Generation
    if (this.config.passive?.name === 'Rika\'s Protection' && this.energy >= 100 && this.rikaShield <= 0) {
      this.rikaShield = 20;
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', '#FFFFFF', 15);
    }

    // Passive: Six Eyes Timer
    if (this.sixEyesTimer > 0) {
      this.sixEyesTimer--;
    }

    // Confiscation Timer
    if (this.confiscationTimer > 0) {
      this.confiscationTimer--;
      if (this.confiscationTimer === 0) this.isConfiscated = false;
    }

    // Blocking limit (5 seconds = 300 frames)
    if (this.state === 'BLOCKING') {
      this.blockDuration++;
      if (this.blockDuration >= 300) {
        this.state = 'IDLE';
        this.blockDuration = 0;
        this.cooldowns.block = 120; // 2s cooldown if forced out
      }
    } else {
      this.blockDuration = Math.max(0, this.blockDuration - 1);
    }

    // Passive Energy Regeneration
    if (this.gameMode === 'INFINITE_ENERGY') {
      this.energy = this.config.maxEnergy;
    } else if (this.energy < this.config.maxEnergy) {
      let regenRate = this.ENERGY_REGEN_RATE;
      if (this.config.passive?.name === 'Shadow Storage') regenRate *= 1.5;
      if (this.sixEyesTimer > 0) regenRate *= 2.0;
      this.energy = Math.min(this.config.maxEnergy, this.energy + regenRate);
    }

    if (this.isFlying) {
      if (this.stateTimer <= 0) {
        this.isFlying = false;
      } else {
        // Flight movement
        this.velocity.y *= 0.9; // Vertical friction
        this.velocity.x *= 0.9; // Horizontal friction
        
        // Levitating effect: if no vertical movement, hover at current height with slight bobbing
        if (Math.abs(this.velocity.y) < 0.1) {
          this.velocity.y = Math.sin(this.stateTimer / 10) * 0.5;
        }

        this.addEffect({
          x: this.position.x + this.width / 2, y: this.position.y + this.height / 2, vx: 0, vy: 0, life: 10, maxLife: 10, color: '#FF69B4', size: 2, type: 'TRAIL', alpha: 1
        });
      }
    }

    if (this.isConfiscated) {
      this.energy = 0;
      this.confiscationTimer--;
      if (this.confiscationTimer <= 0) {
        this.isConfiscated = false;
      }
    }

    if (this.hasExecutionerSword) {
      this.executionerSwordTimer--;
      if (this.executionerSwordTimer <= 0) {
        this.hasExecutionerSword = false;
      }
    }

    if (this.isCountering) {
      if (this.stateTimer <= 0) {
        this.isCountering = false;
      }
    }

    // Apply gravity
    if ((this.position.y + this.height < GROUND_Y || this.velocity.y < 0) && !this.isFlying) {
      this.velocity.y += GRAVITY;
      if (this.velocity.y > 0 && this.state === 'JUMPING') {
        this.state = 'FALLING';
      }
      if (this.state !== 'ATTACKING' && this.state !== 'UPPERCUT' && this.state !== 'DOWNSLAM' && this.state !== 'JUMPING') {
        this.state = 'FALLING';
      }
    } else {
      this.velocity.y = 0;
      this.position.y = GROUND_Y - this.height;
      if (this.state === 'FALLING' || this.state === 'DOWNSLAM') {
        this.state = 'IDLE';
        this.activeHitbox = null;
        this.hitboxActive = false;
      }
    }

    // Apply friction
    this.velocity.x *= FRICTION;

    // Update position
    this.position.x += this.velocity.x;
    this.position.y += this.velocity.y;

    // Boundaries & Wall Bounce
    if (this.position.x < 0) {
      if (Math.abs(this.velocity.x) > 12) {
        this.velocity.x = -this.velocity.x * 0.6;
        this.createEffect(0, this.position.y + this.height/2, 'SHOCKWAVE', 'rgba(255,255,255,0.4)', 1);
      }
      this.position.x = 0;
    }
    if (this.position.x + this.width > GAME_WIDTH) {
      if (Math.abs(this.velocity.x) > 12) {
        this.velocity.x = -this.velocity.x * 0.6;
        this.createEffect(GAME_WIDTH, this.position.y + this.height/2, 'SHOCKWAVE', 'rgba(255,255,255,0.4)', 1);
      }
      this.position.x = GAME_WIDTH - this.width;
    }

    // Special move specific particles
    if (this.config.name === 'The Honored One') {
      if (this.state === 'SPECIAL_1') { // Blue
        const centerX = this.position.x + (this.facing === 'RIGHT' ? this.width + 75 : -75);
        const centerY = this.position.y + 60;
        const angle = Math.random() * Math.PI * 2;
        const dist = 100 + Math.random() * 50;
        const px = centerX + Math.cos(angle) * dist;
        const py = centerY + Math.sin(angle) * dist;
        
        // Particles sucked into the center
        this.addEffect({
          x: px,
          y: py,
          vx: (centerX - px) * 0.1,
          vy: (centerY - py) * 0.1,
          life: 15,
          maxLife: 15,
          color: '#0000ff',
          size: 2 + Math.random() * 2,
          type: 'PARTICLE',
          alpha: 1
        });
      } else if (this.state === 'SPECIAL_3') { // Purple
        const centerX = this.position.x + (this.facing === 'RIGHT' ? this.width + 150 : -150);
        const centerY = this.position.y + 50;
        
        // Chaotic energy particles
        for (let i = 0; i < 2; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 5 + Math.random() * 10;
          this.addEffect({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 20,
            maxLife: 20,
            color: Math.random() > 0.5 ? '#800080' : '#ff00ff',
            size: 3 + Math.random() * 4,
            type: 'TRAIL',
            alpha: 1
          });
        }
      }
    } else if (this.config.name === 'King of Curses') {
      if (this.state === 'SPECIAL_3') { // Fuga
        const progress = (45 - this.stateTimer) / 45;
        const arrowX = this.facing === 'RIGHT' ? this.position.x + this.width + progress * 400 : this.position.x - progress * 400;
        const centerY = this.position.y + 55;
        
        // Fire particles
        for (let i = 0; i < 3; i++) {
          this.addEffect({
            x: arrowX,
            y: centerY + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 2 - (this.facing === 'RIGHT' ? 5 : -5),
            vy: (Math.random() - 0.5) * 5 - 2,
            life: 20,
            maxLife: 20,
            color: Math.random() > 0.3 ? '#FF4500' : '#FFD700',
            size: 2 + Math.random() * 5,
            type: 'PARTICLE',
            alpha: 1
          });
        }
      }
    } else if (this.config.name === 'Canon Guy') {
      if (this.state === 'SPECIAL_1' || this.state === 'SPECIAL_3' || this.state === 'SPECIAL_4') {
        const startX = this.position.x + (this.facing === 'RIGHT' ? this.width : 0);
        const startY = this.position.y + 20;
        
        for (let i = 0; i < 2; i++) {
          this.addEffect({
            x: startX,
            y: startY,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 15,
            maxLife: 15,
            color: '#00BFFF',
            size: 2 + Math.random() * 3,
            type: 'PARTICLE',
            alpha: 1
          });
        }
      }
    }

    if (this.state === 'BARRAGE') {
      // stateTimer is decremented below in the general timer section
      if (this.stateTimer % 10 === 0 && this.barrageCount < 5) {
        this.barrageCount++;
        this.activeHitbox = {
          x: this.position.x + (this.facing === 'RIGHT' ? this.width : -60),
          y: this.position.y + 20,
          width: 80,
          height: 60,
          damage: 5,
          knockback: { x: this.facing === 'RIGHT' ? 2 : -2, y: -1 },
          type: 'RYU_BARRAGE'
        };
      } else {
        this.activeHitbox = null;
      }
    }

    this.updateEffects();

    // Create trails for special moves
    if (this.state.startsWith('SPECIAL') || this.state === 'UPPERCUT' || this.state === 'DOWNSLAM') {
      this.createEffect(this.position.x + Math.random() * this.width, this.position.y + Math.random() * this.height, 'TRAIL', this.config.color, 1);
    }

    // Timers
    if (this.stateTimer > 0) {
      // Yuta Domain Sword Spawning
      if (this.config.name === 'Cursed Child' && this.state === 'SPECIAL_4' && this.stateTimer === 80) {
        this.domainSwords = [];
        const possibleMoves = [
          { name: 'Blue (Pull)', duration: 30, hitboxFrame: 10, hitboxSize: { width: 150, height: 200 }, damage: 5, knockback: { x: -10, y: 0 }, energyCost: 0, cooldown: 20 },
          { name: 'Dismantle', duration: 25, hitboxFrame: 10, hitboxSize: { width: 400, height: 80 }, damage: 12, knockback: { x: 15, y: -2 }, energyCost: 0, cooldown: 15 },
          { name: 'Divergent Fist', duration: 30, hitboxFrame: 10, hitboxSize: { width: 80, height: 80 }, damage: 15, knockback: { x: 10, y: -2 }, energyCost: 0, cooldown: 20 },
          { name: 'Piercing Blood', duration: 40, hitboxFrame: 15, hitboxSize: { width: 600, height: 20 }, damage: 25, knockback: { x: 20, y: -2 }, energyCost: 20, cooldown: 60 },
          { name: 'Granite Blast', duration: 40, hitboxFrame: 15, hitboxSize: { width: 500, height: 60 }, damage: 30, knockback: { x: 25, y: -5 }, energyCost: 30, cooldown: 80 }
        ];
        for (let i = 0; i < 4; i++) { // Reduced from 6 to 4
          const x = Math.random() * (GAME_WIDTH - 200) + 100;
          const y = GROUND_Y - 40;
          const move = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
          this.domainSwords.push({ x, y, move });
        }
      }

      // Generic Hitbox Activation based on hitboxFrame
      if (this.lastMoveUsed && this.stateTimer === this.lastMoveUsed.duration - this.lastMoveUsed.hitboxFrame) {
        this.hitboxActive = false; // Reset so it can hit
      }

      // Divergent Fist logic (double impact)
      const effectSource = this.currentMoveSource || this.config.name;
      if (this.state === 'SPECIAL_1' && effectSource === 'Vessel') {
        if (this.stateTimer === 15) { // Reset hitbox halfway through
          this.hitboxActive = false;
        }
      }
      
      this.stateTimer--;
      if (this.stateTimer === 0) {
        this.onStateEnd();
      }
    }

    if (this.hitStun > 0) {
      this.hitStun--;
      if (this.hitStun === 0 && this.state === 'HIT') {
        this.state = 'IDLE';
      }
    }

    if (this.knockdownTimer > 0) {
      this.knockdownTimer--;
      if (this.knockdownTimer === 0) {
        this.state = 'IDLE';
      }
    }

    // Yuta Sword Pickup Logic
    if (this.config.name === 'Cursed Child' && this.domainSwords.length > 0) {
      for (let i = this.domainSwords.length - 1; i >= 0; i--) {
        const sword = this.domainSwords[i];
        const dist = Math.abs(this.position.x + this.width / 2 - sword.x);
        if (dist < 50 && Math.abs(this.position.y + this.height - sword.y) < 50) {
          this.copiedMove = sword.move;
          this.speak('Sword: ' + sword.move.name);
          this.domainSwords.splice(i, 1);
          this.createEffect(sword.x, sword.y, 'SPARK', 'white', 10);
        }
      }
    }

    // Passive: Nine-Tails Regen (Naruto)
    if (this.config.passive?.name === 'Nine-Tails Regen') {
      this.health = Math.min(this.config.maxHealth, this.health + 0.016);
    }

    // Passive: Perfect Body (Muzan)
    if (this.config.passive?.name === 'Perfect Body') {
      this.health = Math.min(this.config.maxHealth, this.health + 0.04);
    }

    // Passive: Self-Heal (Giorno)
    if (this.config.passive?.name === 'Self-Heal' && this.health < this.config.maxHealth * 0.3) {
      this.health = Math.min(this.config.maxHealth, this.health + 0.03);
    }
    
    // Passive: Total Concentration (Tanjiro)
    if (this.config.passive?.name === 'Total Concentration') {
      this.energy = Math.min(this.config.maxEnergy, this.energy + 0.15);
    }

    // Passive: Six Paths Sage (Madara)
    if (this.config.passive?.name === 'Six Paths Sage') {
      this.energy = Math.min(this.config.maxEnergy, this.energy + 0.1);
    }

    // Passive: Intense Heat (Jogo)
    // This will be handled in GameEngine for dealing damage to nearby enemies

    // Energy regeneration (Passive regeneration removed for Super Meter mechanics)
    // if (this.energy < this.config.maxEnergy) {
    //   this.energy += 0.1;
    // }
  }

  onStateEnd() {
    if (['ATTACKING', 'UPPERCUT', 'DOWNSLAM', 'SPECIAL_1', 'SPECIAL_2', 'SPECIAL_3', 'SPECIAL_4', 'BARRAGE'].includes(this.state)) {
      if (this.state === 'SPECIAL_1') this.isFlying = false;
      if (this.state === 'SPECIAL_2') this.isCountering = false;
      
      this.state = 'IDLE';
      this.activeHitbox = null;
      this.hitboxActive = false;
      this.currentMoveSource = null;
      this.targetX = null;
    }
  }

  move(direction: 'LEFT' | 'RIGHT') {
    if (!this.canMove || this.state === 'HIT' || this.state === 'KNOCKDOWN' || this.state === 'BLOCKING') return;
    
    const dir = direction === 'LEFT' ? -1 : 1;
    this.velocity.x += dir * this.config.speed;
    this.facing = direction;
    this.state = 'WALKING';
  }

  moveUp() {
    if (!this.isFlying) return;
    this.velocity.y -= this.config.speed;
  }

  moveDown() {
    if (!this.isFlying) return;
    this.velocity.y += this.config.speed;
  }

  jump() {
    const maxJumps = this.config.passive?.name === 'Sky Walk' ? 3 : 1;
    if (!this.canMove) return;
    
    if (this.position.y + this.height >= GROUND_Y) {
      this.jumpCount = 1;
      this.velocity.y = -this.config.jumpForce;
      this.state = 'JUMPING';
    } else if (this.jumpCount < maxJumps) {
      this.jumpCount++;
      this.velocity.y = -this.config.jumpForce;
      this.state = 'JUMPING';
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height, 'PARTICLE', 'white', 5);
    }
  }

  block(isPressed: boolean) {
    if (this.cooldowns.block > 0) return;
    this.isBlocking = isPressed;
    if (isPressed && this.position.y + this.height >= GROUND_Y) {
      this.state = 'BLOCKING';
      this.velocity.x = 0;
    } else if (!isPressed && this.state === 'BLOCKING') {
      this.state = 'IDLE';
    }
  }

  performMove(move: Move, targetX?: number) {
    this.lastMoveUsed = move;
    this.currentMoveSource = move.sourceCharacter || this.config.name;
    const name = move.name;

    if (name === 'Blue (Pull)') this.blue();
    else if (name === 'Red (Repel)') this.red();
    else if (name === 'Hollow Purple') this.purple();
    else if (name === 'Infinite Void') this.infiniteVoid();
    else if (name === 'Dismantle') this.dismantle();
    else if (name === 'Cleave') this.cleave();
    else if (name === 'Fuga (Fire Arrow)') this.fuga();
    else if (name === 'Malevolent Shrine') this.malevolentShrine();
    else if (name === 'Divergent Fist') this.divergentFist();
    else if (name === 'Black Flash') this.blackFlash();
    else if (name === 'Piercing Blood') {
      if (this.currentMoveSource === 'Blood Manipulator') this.bloodManipulatorPiercingBlood();
      else this.piercingBlood();
    }
    else if (name === 'Benevolent Shrine') this.benevolentShrine();
    else if (name === 'Nue') this.nue();
    else if (name === 'Orochi') this.orochi();
    else if (name === 'Shadow Step') this.shadowStep();
    else if (name === 'Chimera Shadow Garden') this.chimeraShadowGarden();
    else if (name === 'Blood Daggers') this.bloodDaggers();
    else if (name === 'Blood Rain') this.bloodRain();
    else if (name === 'Plasma Wave') this.plasmaWave();
    else if (name === 'Granite Blast') this.graniteBlast();
    else if (name === 'Barrage') this.barrage();
    else if (name === 'Air Blast') this.airBlast();
    else if (name === 'Maximum Output') this.maximumOutput();
    else if (name === 'Playful Cloud') this.playfulCloud();
    else if (name === 'Dragon Bone') this.dragonBone();
    else if (name === 'Soul Liberation') this.soulLiberation();
    else if (name === 'Zero Cursed Energy') this.zeroCursedEnergy();
    else if (name === 'Copy') this.copy();
    else if (name === 'Cursed Speech') this.cursedSpeech();
    else if (name === 'True Love Beam') this.loveBeam();
    else if (name === 'Authentic Mutual Love') this.authenticMutualLove();
    else if (name === 'Flight') this.uroFlight();
    else if (name === 'Sky Counter') this.uroCounter();
    else if (name === 'Thin Ice Breaker') this.uroThinIceBreaker();
    else if (name === 'Spiderweb') this.spiderweb();
    else if (name === 'Sky Surface') this.uroDomain();
    else if (name === 'Gavel Smash') this.higurumaSmash();
    else if (name === 'Gavel Throw') this.higurumaThrow();
    else if (name === 'Justice Grab') this.higurumaGrab();
    else if (name === 'Deadly Sentencing') this.higurumaDomain();
    else if (name === 'Wing Strike') this.wingStrike();
    else if (name === 'Purification') this.purification();
    else if (name === 'Destiny') this.destiny();
    else if (name === 'Maximum Output') {
      if (this.config.name === 'Angel') this.angelMaximumOutput(targetX);
      else this.maximumOutput();
    }
    else if (name === 'Punch' && this.config.name === 'Star Rage') this.starPunch();
    else if (name === 'Kick' && this.config.name === 'Star Rage') this.starKick();
    else if (name === 'Garuda') this.garuda();
    else if (name === 'Black Hole') this.blackHole();
    else if (name === 'Flying Raijin Level 2') this.flyingRaijinLevel2(targetX);
    else if (name === 'Final Explosion') this.finalExplosion();
    else if (name === 'Gear Fourth: Kong Gun') this.kongGun();
    else {
      this.executeGenericMove(move);
    }
  }

  executeGenericMove(move: Move) {
    this.state = 'ATTACKING';
    this.stateTimer = move.duration;
    this.hitboxActive = true; // Set to true initially so it doesn't hit until hitboxFrame is reached
    
    if (move.energyCost > 0 && !['Attack', 'Uppercut', 'Downslam'].includes(move.name)) {
      this.speak(move.name);
    }

    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - move.hitboxSize.width,
      y: this.position.y + (this.height / 2) - (move.hitboxSize.height / 2),
      width: move.hitboxSize.width,
      height: move.hitboxSize.height,
      damage: move.damage,
      knockback: { 
        x: this.facing === 'RIGHT' ? move.knockback.x : -move.knockback.x, 
        y: move.knockback.y 
      },
      type: 'NORMAL'
    };
  }

  flyingRaijinLevel2(targetX?: number) {
    this.speak('Flying Raijin: Level 2!');
    if (targetX !== undefined) {
      this.position.x = targetX + (this.facing === 'RIGHT' ? -50 : 50);
      this.facing = this.position.x < targetX ? 'RIGHT' : 'LEFT';
    }
    this.executeGenericMove(this.config.moveset.special2!);
  }

  finalExplosion() {
    this.speak('Final Explosion!');
    this.health -= 30;
    this.executeGenericMove(this.config.moveset.special2!);
  }

  kongGun() {
    this.speak('Gear Fourth: Kong Gun!');
    this.executeGenericMove(this.config.moveset.special2!);
  }

  attack() {
    if (this.isConfiscated) {
      this.speak('Confiscated!');
      return;
    }
    if (this.cooldowns.basic > 0 || this.abilityLockTimer > 0) return;
    if (this.config.name === 'The Honored One' && this.cooldowns.uppercut > 0 && this.cooldowns.uppercut > 40) {
      // Check for Hollow Nuke (Simultaneous Blue and Red)
      this.hollowNuke();
      return;
    }
    if (this.config.name === 'Cursed Lawyer' && this.hasExecutionerSword) {
      this.higurumaDestroy();
      this.cooldowns.basic = 40;
      return;
    }
    const move = this.config.moveset.basic;
    if (this.energy < move.energyCost) return;
    this.performMove(move);
    this.cooldowns.basic = move.cooldown;
  }

  uppercut() {
    if (this.cooldowns.uppercut > 0 || this.abilityLockTimer > 0) return;
    const move = this.config.moveset.uppercut;
    if (this.energy < move.energyCost) return;
    this.performMove(move);
    this.cooldowns.uppercut = move.cooldown;
  }

  downslam() {
    if (this.cooldowns.downslam > 0 || this.abilityLockTimer > 0) return;
    const move = this.config.moveset.downslam;
    if (this.energy < move.energyCost) return;
    this.performMove(move);
    this.cooldowns.downslam = move.cooldown;
  }

  special4(targetX?: number) {
    if (this.cooldowns.special > 0 || this.abilityLockTimer > 0) return;
    const move = this.config.moveset.special;
    if (this.energy < move.energyCost) return;
    this.targetX = targetX || null;
    this.performMove(move, targetX);
    this.cooldowns.special = move.cooldown;
  }

  special2(targetX?: number) {
    if (this.cooldowns.special2 > 0 || this.abilityLockTimer > 0) return;
    
    if (this.config.name === 'Cursed Child' && this.copiedMove) {
      if (this.energy < this.copiedMove.energyCost) return;
      this.targetX = targetX || null;
      this.performMove(this.copiedMove, targetX);
      this.cooldowns.special2 = this.copiedMove.cooldown;
      return;
    }

    if (this.config.moveset.special2) {
      const move = this.config.moveset.special2;
      
      // Maki has no energy cost
      const cost = this.config.name === 'Heavenly Restriction' ? 0 : move.energyCost;
      if (this.energy < cost) return;
      
      this.energy -= cost;
      this.targetX = targetX || null;
      
      // Character Specific Special 2 Logic
      if (move.name === 'Six Eyes') {
        this.sixEyesTimer = 300; // 5 seconds
        this.speak('Six Eyes: Full Perception');
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'PARTICLE', '#8A2BE2', 30);
      } else if (move.name === 'Spatial Distortion') {
        this.speak('Spatial Distortion');
        if (targetX !== undefined) {
          this.position.x = targetX + (this.position.x < targetX ? 100 : -100);
          this.facing = this.position.x < targetX ? 'RIGHT' : 'LEFT';
        }
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'PARTICLE', '#FF69B4', 20);
      } else if (move.name === 'Flying Raijin Level 2') {
        this.flyingRaijinLevel2(targetX);
      } else if (move.name === 'Final Explosion') {
        this.finalExplosion();
      } else {
        this.performMove(move, targetX);
      }
      
      this.cooldowns.special2 = move.cooldown;
    }
  }

  special3(targetX?: number) {
    if (this.cooldowns.special3 > 0 || this.abilityLockTimer > 0) return;
    if (this.config.moveset.special3) {
      const move = this.config.moveset.special3;
      if (this.energy < move.energyCost) return;
      this.targetX = targetX || null;
      this.performMove(move, targetX);
      this.cooldowns.special3 = move.cooldown;
    }
  }

  // New Special Moves
  spiderweb() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 40;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.position.x - 150,
      y: GROUND_Y - 50,
      width: 300 + this.width,
      height: 100,
      damage: 20,
      knockback: { x: 0, y: 20 },
      type: 'SHRINE'
    };
    this.createEffect(this.position.x + this.width / 2, GROUND_Y, 'IMPACT', '#FF4500', 10);
  }

  manjiKick() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 35;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 120,
      y: this.position.y + 20,
      width: 120,
      height: 80,
      damage: 22,
      knockback: { x: this.facing === 'RIGHT' ? 25 : -25, y: -5 },
      type: 'NORMAL'
    };
  }

  maxElephant() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 50;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 400,
      y: this.position.y - 50,
      width: 400,
      height: 200,
      damage: 25,
      knockback: { x: this.facing === 'RIGHT' ? 30 : -30, y: 0 },
      type: 'SPECIAL'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#00BFFF', 40);
  }

  supernova() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 40;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.position.x - 100,
      y: this.position.y - 100,
      width: 200 + this.width,
      height: 200 + this.height,
      damage: 30,
      knockback: { x: this.facing === 'RIGHT' ? 15 : -15, y: -15 },
      type: 'BLOOD'
    };
    this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'BLOOD', '#8B0000', 50);
  }

  discharge() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 45;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.position.x - 75,
      y: this.position.y - 75,
      width: 150 + this.width,
      height: 150 + this.height,
      damage: 20,
      knockback: { x: this.facing === 'RIGHT' ? 10 : -10, y: -10 },
      type: 'SPECIAL'
    };
    this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', '#00FFFF', 30);
  }

  splitSoulKatana() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 40;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 180,
      y: this.position.y,
      width: 180,
      height: 100,
      damage: 40,
      knockback: { x: this.facing === 'RIGHT' ? 20 : -20, y: -5 },
      type: 'VOID' // Ignores block in takeDamage
    };
  }

  confiscation() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 40;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.position.x - 50,
      y: this.position.y - 50,
      width: 100 + this.width,
      height: 100 + this.height,
      damage: 10,
      knockback: { x: this.facing === 'RIGHT' ? 5 : -5, y: -5 },
      type: 'JUDGE'
    };
  }

  toggleMoveset() {
    if (this.config.name !== 'Shadow Vessel') return;
    
    this.movesetIndex = (this.movesetIndex + 1) % 3;
    this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'RIPPLE', '#000000', 5);
    this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SHOCKWAVE', '#1a1a2e', 1);
    
    // Play transition sound/voice logic
    const setName = this.movesetIndex === 0 ? 'Divine Set' : (this.movesetIndex === 1 ? 'Shadow Set' : 'Domain Set');
    this.speak(setName);

    // Swap moveset without JSON.parse/stringify
    if (this.movesetIndex === 0) {
      this.config.moveset.basic = { ...this.originalMoveset.basic };
      this.config.moveset.uppercut = { ...this.originalMoveset.uppercut };
      this.config.moveset.downslam = { ...this.originalMoveset.downslam };
    } else if (this.movesetIndex === 1) {
      this.config.moveset.basic = MEGUMI_SHADOW_SET.basic;
      this.config.moveset.uppercut = MEGUMI_SHADOW_SET.uppercut;
      this.config.moveset.downslam = MEGUMI_SHADOW_SET.downslam;
    } else {
      this.config.moveset.basic = MEGUMI_DOMAIN_SET.basic;
      this.config.moveset.uppercut = MEGUMI_DOMAIN_SET.uppercut;
      this.config.moveset.downslam = MEGUMI_DOMAIN_SET.downslam;
    }
  }

  triggerComboBreaker() {
    this.state = 'IDLE';
    this.stunTimer = 0;
    this.stateTimer = 0;
    this.hitStun = 0;
    this.consecutiveHitsTaken = 0;
    this.hitsTakenTimer = 0;
    this.invincibleTimer = 30; // 0.5s i-frames
    this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SHOCKWAVE', 'white', 1);
    this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'RIPPLE', '#00FFFF', 3);
    this.velocity.x = (this.facing === 'RIGHT' ? -18 : 18);
    this.velocity.y = -10;
    this.speak('Combo Breaker!');
  }

  trumpetOfRevelation() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 60;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.position.x - 150,
      y: this.position.y - 150,
      width: 300 + this.width,
      height: 300 + this.height,
      damage: 25,
      knockback: { x: 0, y: 0 },
      type: 'CURSED_SPEECH' // Reusing for stun
    };
    this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'PARTICLE', '#FFD700', 50);
  }

  garudaBall() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 50;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 150,
      y: this.position.y,
      width: 150,
      height: 150,
      damage: 25,
      knockback: { x: this.facing === 'RIGHT' ? 20 : -20, y: -10 },
      type: 'NORMAL'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#FFD700', 20);
  }

  takeDamage(hitbox: Hitbox): boolean {
    // Passive: Infinity (Gojo)
    if (this.config.passive?.name === 'Infinity' && Math.random() < 0.2) {
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'IMPACT', '#ADD8E6', 5);
      return false;
    }

    // Passive: Flying Raijin (Minato)
    if (this.config.passive?.name === 'Flying Raijin' && Math.random() < 0.15) {
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'IMPACT', '#FFD700', 10);
      // Teleport slightly to dodge
      this.position.x += (Math.random() - 0.5) * 200;
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'TRAIL', '#FFD700', 5);
      return false;
    }

    // Passive: Soul Perception (Mahito) - Attacker role handled in Engine, Victim check here
    if (hitbox.type === 'SOUL_STUN' && this.config.passive?.name !== 'Heavenly Restriction') {
      this.stunTimer = 60;
      this.state = 'HIT';
    }
    
    // Passive: Sharingan (Sasuke)
    if (this.config.passive?.name === 'Sharingan' && Math.random() < 0.15) {
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'IMPACT', '#4B0082', 10);
      return false;
    }

    // Passive: Absolute Hypnosis (Aizen)
    if (this.config.passive?.name === 'Absolute Hypnosis' && Math.random() < 0.1) {
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', 'white', 10);
      return false;
    }

    // Passive: Whirlwind (Killua)
    if (this.config.passive?.name === 'Whirlwind' && Math.random() < 0.1) {
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'TRAIL', '#ADD8E6', 10);
      return false;
    }

    // Passive: Rika's Protection (Yuta Shield)
    if (this.rikaShield > 0) {
      const absorbed = Math.min(this.rikaShield, hitbox.damage);
      this.rikaShield -= absorbed;
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', '#FFFFFF', 10);
      if (hitbox.damage <= absorbed) return false;
      hitbox.damage -= absorbed;
    }

    if (hitbox.type === 'EXECUTIONER_SWORD') {
      this.health = 0;
      this.state = 'HIT';
      this.hitStun = 60;
      this.velocity.x = hitbox.knockback.x;
      this.velocity.y = hitbox.knockback.y;
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'IMPACT', 'white', 10);
      return true;
    }

    if (this.isCountering && hitbox.type !== 'CHIMERA' && hitbox.type !== 'VOID') {
      this.reflectedDamage = hitbox.damage;
      this.isCountering = false;
      this.state = 'IDLE';
      this.stateTimer = 0;
      this.speak('Sky Distortion!');
      return false; // Damage will be handled by the engine/clash or manually reflected
    }

    let damage = hitbox.damage;
    
    // Passive: Rubber Body (Luffy)
    if (this.config.passive?.name === 'Rubber Body') {
      damage *= 0.75;
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', '#FF0000', 5);
    }

    // Passive: Ancient Intellect (Kenjaku)
    if (this.config.passive?.name === 'Ancient Intellect') {
      damage *= 0.85;
    }

    // Passive: Dragon Scales (Natsu)
    if (this.config.passive?.name === 'Dragon Scales') {
      damage *= 0.85;
    }

    // Passive: Three Cores (Panda)
    if (this.config.passive?.name === 'Three Cores') {
      const healthRatio = this.health / this.config.maxHealth;
      damage *= (0.7 + 0.3 * healthRatio); // Max 30% reduction at low health
    }

    // Passive: Bushido Spirit (Zoro) - Knockback resistance when high health
    let bushidoResistance = 1.0;
    if (this.config.passive?.name === 'Bushido Spirit' && this.health / this.config.maxHealth > 0.8) {
      bushidoResistance = 0.1;
    }
    
    // Passive: Virtual Mass (Yuki)
    const knockbackMult = (this.config.passive?.name === 'Virtual Mass' ? 0.7 : 1.0) * bushidoResistance * (this.config.passive?.name === 'Absolute Power' ? 0.4 : 1.0);

    if (this.isBlocking && hitbox.type !== 'VOID') {
      damage *= BLOCK_REDUCTION;
      this.velocity.x += hitbox.knockback.x * 0.5 * knockbackMult;
      // Super Meter: Gain a small amount of energy on blocking
      this.energy = Math.min(this.config.maxEnergy, this.energy + damage * 0.2);
      return false;
    } else {
      // Combo Breaker Logic: Check if hit consecutively
      if (this.hitsTakenTimer > 0) {
        this.consecutiveHitsTaken++;
        if (this.consecutiveHitsTaken >= this.COMBO_BREAKER_THRESHOLD) {
          this.triggerComboBreaker();
          return false;
        }
      } else {
        this.consecutiveHitsTaken = 1;
      }
      this.hitsTakenTimer = this.COMBO_BREAKER_WINDOW;

      this.health -= damage;

      // Passive: Level Zero (Alucard) - Second Life
      if (this.health <= 0 && this.config.passive?.name === 'Level Zero' && !this.hasUsedLevelZero) {
        this.health = 1;
        this.hasUsedLevelZero = true;
        this.speak('Level Zero Released...');
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'IMPACT', '#800000', 30);
      }

      this.velocity.x = hitbox.knockback.x * knockbackMult;
      this.velocity.y = hitbox.knockback.y * knockbackMult;
      
      // Passive: Blood Conversion (Choso)
      const energyGainMult = this.config.passive?.name === 'Blood Conversion' ? 1.5 : 1.0;
      this.energy = Math.min(this.config.maxEnergy, this.energy + damage * 0.5 * energyGainMult);
      
      // Reset combo when hit
      this.comboCount = 0;
      this.comboTimer = 0;
      
      // Reset regen timer when hit
      this.lastHitTimer = this.REGEN_DELAY;
      
      if (hitbox.type !== 'SHRINE' && hitbox.type !== 'BENEVOLENT') {
        this.hitStun = 20;
        this.state = 'HIT';
        
        if (hitbox.type === 'UPPERCUT' || hitbox.type === 'DOWNSLAM' || hitbox.type === 'DIVERGENT' || hitbox.type === 'BLACK_FLASH') {
          this.state = 'KNOCKDOWN';
          this.knockdownTimer = 60;
          
          if (hitbox.type === 'BLACK_FLASH') {
            audioManager.playBlackFlash();
          }
        }
      }

      if (hitbox.type === 'VOID') {
        this.health -= this.config.maxHealth / 3;
        this.frozenTimer = 120; // 2 seconds at 60fps
      }

      if (hitbox.type === 'NUE' || hitbox.type === 'PURIFICATION') {
        this.stunTimer = hitbox.type === 'PURIFICATION' ? 120 : 60;
      }

      if (hitbox.type === 'DESTINY') {
        this.abilityLockTimer = 180; // 3 seconds
      }

      if (hitbox.type === 'CURSED_SPEECH') {
        this.stunTimer = 120; // 2 seconds
        this.velocity.x = 0;
        this.velocity.y = 0;
      }

      if (hitbox.type === 'LOVE_BEAM') {
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'IMPACT', '#FFFFFF', 10);
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', '#FFD700', 20);
      }

      if (hitbox.type === 'OROCHI') {
        this.poisonTimer = 300; // 5 seconds
      }

      if (hitbox.type === 'CHIMERA') {
        this.velocity.x *= 0.5;
        this.health -= this.config.maxHealth / 500; // Continuous damage in domain
      }

      if (hitbox.type === 'BLOOD_RAIN') {
        this.health -= this.config.maxHealth / 1000; // Continuous rain damage
        this.stunTimer = 5; // Slight stun to interrupt
      }

      if (hitbox.type === 'BLOOD_MELEE') {
        this.speak('Zaku!');
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'BLOOD', '#8B0000', 15);
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'IMPACT', '#ff0000', 2);
      }

      if (hitbox.type === 'BLOOD' && hitbox.damage > 50) {
        // Plasma Wave (High damage blood attack)
        this.state = 'KNOCKDOWN';
        this.knockdownTimer = 120;
      }
      
      // Create impact effects
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'IMPACT', this.config.color, 1);
      this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', 'white', 15);
      
      if (hitbox.damage > 25) {
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SHOCKWAVE', 'white', 1);
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'RIPPLE', 'rgba(255,255,255,0.5)', 2);
      }

      if (hitbox.type === 'SHRINE' || hitbox.type === 'NORMAL') {
        const slashColor = hitbox.type === 'SHRINE' ? 'rgba(255,0,0,0.5)' : 'rgba(255,255,255,0.3)';
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SLASH', slashColor, 5);
      }
      
      // Character-specific hit effects
      if (this.config.name === 'The Honored One') {
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', '#8A2BE2', 5);
      } else if (this.config.name === 'King of Curses') {
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', '#FF4500', 5);
      } else if (this.config.name === 'Shadow Vessel') {
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'PARTICLE', '#000000', 8);
      } else if (this.config.name === 'Blood Manipulator') {
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'BLOOD', '#8B0000', 10);
      } else if (this.config.name === 'Ryu') {
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'SPARK', '#00FFFF', 8);
      }

      if (hitbox.type === 'BLOOD' || hitbox.type === 'BLOOD_RAIN') {
        this.createEffect(this.position.x + this.width / 2, this.position.y + this.height / 2, 'BLOOD', '#8B0000', 15);
      }

      if (this.health < 0) this.health = 0;
      return true;
    }
  }

  private lastSpeakTime: number = 0;
  speak(text: string) {
    const now = Date.now();
    // Throttle speech to prevent thread blocking (min 150ms between speak calls)
    if (now - this.lastSpeakTime < 150) return;
    this.lastSpeakTime = now;

    // Stop any current speech to avoid overlapping lines
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    
    // Use rAF to ensure speech doesn't interfere with current frame 
    requestAnimationFrame(() => {
      const utterance = this.utterances.get(text);
      if (utterance) {
          window.speechSynthesis.speak(utterance);
      } else {
        const newUtterance = new SpeechSynthesisUtterance(text);
        newUtterance.lang = 'ja-JP';
        newUtterance.rate = 1.3;
        window.speechSynthesis.speak(newUtterance);
      }
    });
  }

  // Gojo Specific Abilities
  blue() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    this.speak('Jutsushiki Junten: Ao');
    this.state = 'SPECIAL_1';
    this.stateTimer = 30;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 150,
      y: this.position.y - 40,
      width: 150,
      height: 200,
      damage: 5,
      knockback: { x: this.facing === 'RIGHT' ? -10 : 10, y: 0 }, // Pull towards Gojo
      type: 'BLUE'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#0000FF', 30);
  }

  red() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    if (this.energy < 30) return;
    this.speak('Jutsushiki 反転: Aka');
    this.energy -= 30;
    this.state = 'SPECIAL_2';
    this.stateTimer = 30;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 200,
      y: this.position.y,
      width: 200,
      height: 100,
      damage: 15,
      knockback: { x: this.facing === 'RIGHT' ? 25 : -25, y: -5 }, // Repel
      type: 'RED'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#FF0000', 30);
  }

  purple() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    if (this.energy < 60) return;
    this.speak('Kyoshiki: Murasaki');
    this.energy -= 60;
    this.state = 'SPECIAL_3';
    this.stateTimer = 50;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 300,
      y: this.position.y - 50,
      width: 300,
      height: 200,
      damage: 45,
      knockback: { x: this.facing === 'RIGHT' ? 30 : -30, y: -10 },
      type: 'PURPLE'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#800080', 50);
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'IMPACT', '#800080', 5);
  }

  infiniteVoid() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING') return;
    if (this.energy < 100) return;
    this.speak('Ryoiki Tenkai: Muryokusho');
    this.energy -= 100;
    this.state = 'SPECIAL_4';
    this.stateTimer = 100;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: 0,
      y: 0,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      damage: 33,
      knockback: { x: 0, y: 0 },
      type: 'VOID'
    };
  }

  // Sukuna Specific Abilities
  dismantle() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    this.speak('Kai');
    this.state = 'SPECIAL_1';
    this.stateTimer = 25;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 400,
      y: this.position.y + 20,
      width: 400, // Long range
      height: 80,
      damage: 12,
      knockback: { x: this.facing === 'RIGHT' ? 15 : -15, y: -2 },
      type: 'NORMAL'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#ffffff', 10);
  }

  cleave() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    if (this.energy < 20) return;
    this.speak('Hachi');
    this.energy -= 20;
    this.state = 'SPECIAL_2';
    this.stateTimer = 20;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 40,
      y: this.position.y + 10,
      width: 40, // Very close range
      height: 100,
      damage: 25,
      knockback: { x: this.facing === 'RIGHT' ? 10 : -10, y: -5 },
      type: 'NORMAL'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'IMPACT', '#ff0000', 2);
  }

  fuga() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    if (this.energy < 40) return;
    this.speak('Fuga');
    this.energy -= 40;
    this.state = 'SPECIAL_3';
    this.stateTimer = 45;
    this.hitboxActive = false;
    // The hitbox will be active later in the animation or just long range
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 500,
      y: this.position.y + 20,
      width: 500,
      height: 80,
      damage: 40,
      knockback: { x: this.facing === 'RIGHT' ? 25 : -25, y: -15 },
      type: 'NORMAL'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#FF4500', 40);
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'IMPACT', '#FF4500', 5);
  }

  malevolentShrine() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING') return;
    if (this.energy < 100) return;
    this.speak('Ryoiki Tenkai: Fukuma Mizushi');
    this.energy -= 100;
    this.state = 'SPECIAL_4';
    this.stateTimer = 120;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: 0,
      y: 0,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      damage: 0.5, // Continuous damage per frame? No, let's make it a big hit or handle multi-hit
      knockback: { x: 0, y: 0 },
      type: 'SHRINE'
    };
  }

  // Vessel Specific Abilities
  divergentFist() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    this.speak('Keitai Ken');
    this.state = 'SPECIAL_1';
    this.stateTimer = 30;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 80,
      y: this.position.y + 20,
      width: 80,
      height: 80,
      damage: 15,
      knockback: { x: this.facing === 'RIGHT' ? 15 : -15, y: -2 },
      type: 'DIVERGENT'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#FFD700', 20);
  }

  blackFlash() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    this.speak('Kokusen');
    this.state = 'SPECIAL_2';
    this.stateTimer = 35;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 100,
      y: this.position.y + 10,
      width: 100,
      height: 100,
      damage: 25,
      knockback: { x: this.facing === 'RIGHT' ? 25 : -25, y: -10 },
      type: 'BLACK_FLASH'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#ff0000', 40);
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'IMPACT', '#000000', 10);
  }

  piercingBlood() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    if (this.energy < 30) return;
    this.speak('Sekiranfushi');
    this.energy -= 30;
    this.state = 'SPECIAL_3';
    this.stateTimer = 40;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 600,
      y: this.position.y + 40,
      width: 600,
      height: 40,
      damage: 20,
      knockback: { x: this.facing === 'RIGHT' ? 20 : -20, y: 0 },
      type: 'BLOOD'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'BLOOD', '#8B0000', 30);
  }

  benevolentShrine() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING') return;
    if (this.energy < 100) return;
    this.speak('Ryoiki Tenkai: Fukuma Mizushi');
    this.energy -= 100;
    this.state = 'SPECIAL_4';
    this.stateTimer = 120;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: 0,
      y: 0,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      damage: 0.4,
      knockback: { x: 0, y: 0 },
      type: 'BENEVOLENT'
    };
  }

  // Shadow Vessel Specific Abilities
  nue() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') {
      this.isChargingNue = false;
      this.nueCharge = 0;
      return;
    }
    if (this.energy < 20) {
      this.isChargingNue = false;
      this.nueCharge = 0;
      return;
    }
    
    this.speak('Nue');
    this.energy -= 20;
    this.state = 'SPECIAL_1';
    this.stateTimer = 40;
    this.hitboxActive = false;
    this.isChargingNue = false;

    const sizeMultiplier = 1 + (this.nueCharge / 60);
    const range = 500 * sizeMultiplier;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - range,
      y: this.position.y,
      width: range,
      height: 60 * sizeMultiplier,
      damage: 10 * sizeMultiplier,
      knockback: { x: this.facing === 'RIGHT' ? 5 : -5, y: -5 },
      type: 'NUE'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#4B0082', 20);
    this.nueCharge = 0;
  }

  orochi() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    if (this.energy < 30) return;
    this.speak('Orochi');
    this.energy -= 30;
    this.state = 'SPECIAL_2';
    this.stateTimer = 45;
    this.hitboxActive = false;
    const range = 600;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - range,
      y: this.position.y,
      width: range,
      height: 120,
      damage: 15,
      knockback: { x: this.facing === 'RIGHT' ? 10 : -10, y: -2 },
      type: 'OROCHI'
    };
    this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'PARTICLE', '#006400', 30);
  }

  shadowStep() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    if (this.energy < 40) return;
    this.speak('Kage');
    this.energy -= 40;
    this.state = 'SPECIAL_3';
    this.stateTimer = 60;
    this.isShadow = true;
    this.shadowTimer = 60;
    this.hitboxActive = false;
    this.canMove = true; // Can move in shadow form
  }

  explodeShadow() {
    this.isShadow = false;
    this.state = 'SPECIAL_3';
    this.stateTimer = 10; // Keep hitbox for 10 frames
    this.activeHitbox = {
      x: this.position.x - 70,
      y: this.position.y - 40,
      width: 200,
      height: 200,
      damage: 30,
      knockback: { x: 0, y: -10 },
      type: 'SHADOW_STEP'
    };
    this.hitboxActive = false;
  }

  chimeraShadowGarden() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING') return;
    if (this.energy < 100) return;
    this.speak('Ryoiki Tenkai: Chimera Shadow Garden');
    this.energy -= 100;
    this.state = 'SPECIAL_4';
    this.stateTimer = 150;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: 0,
      y: 0,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      damage: 0.2, // Continuous damage
      knockback: { x: 0, y: 0 },
      type: 'CHIMERA'
    };
  }

  graniteBlast() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    this.speak('Granite Blast');
    this.state = 'SPECIAL_1';
    this.stateTimer = 35;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 500,
      y: this.position.y + 10,
      width: 500,
      height: 60,
      damage: 18,
      knockback: { x: this.facing === 'RIGHT' ? 20 : -20, y: -2 },
      type: 'RYU_BLAST'
    };
  }

  barrage() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    this.state = 'BARRAGE';
    this.stateTimer = 60;
    this.barrageCount = 0;
    this.hitboxActive = false;
  }

  airBlast() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    this.speak('Air Blast');
    this.velocity.y = -15;
    this.state = 'SPECIAL_3';
    this.stateTimer = 45;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.position.x - 170,
      y: this.position.y + 50,
      width: 400,
      height: 400,
      damage: 30,
      knockback: { x: 0, y: 15 },
      type: 'RYU_BLAST'
    };
  }

  maximumOutput() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING') return;
    if (this.energy < 100) return;
    this.speak('Maximum Output');
    this.energy -= 100;
    this.state = 'SPECIAL_4';
    this.stateTimer = 120;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: 0,
      y: 0,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      damage: 0.5,
      knockback: { x: 0, y: 0 },
      type: 'RYU_BLAST'
    };
  }

  playfulCloud() {
    this.state = 'ATTACKING';
    this.stateTimer = 25;
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -100),
      y: this.position.y + 20,
      width: 150,
      height: 100,
      damage: 18,
      knockback: { x: this.facing === 'RIGHT' ? 15 : -15, y: -5 },
      type: 'MELEE'
    };
    this.hitboxActive = false;
    this.speak('Playful Cloud!');
  }

  dragonBone() {
    this.state = 'UPPERCUT';
    this.stateTimer = 30;
    this.velocity.y = -10;
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -40),
      y: this.position.y - 50,
      width: 120,
      height: 180,
      damage: 22,
      knockback: { x: this.facing === 'RIGHT' ? 10 : -10, y: -15 },
      type: 'UPPERCUT'
    };
    this.hitboxActive = false;
    this.speak('Dragon Bone!');
  }

  soulLiberation() {
    this.state = 'DOWNSLAM';
    this.stateTimer = 40;
    this.velocity.y = 15;
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width - 50 : -100),
      y: this.position.y + this.height - 20,
      width: 200,
      height: 100,
      damage: 35,
      knockback: { x: this.facing === 'RIGHT' ? 20 : -20, y: 10 },
      type: 'DOWNSLAM'
    };
    this.hitboxActive = false;
    this.speak('Soul Liberation Blade!');
  }

  zeroCursedEnergy() {
    this.state = 'SPECIAL_4';
    this.stateTimer = 80;
    this.velocity.x = this.facing === 'RIGHT' ? 25 : -25;
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -350),
      y: this.position.y,
      width: 400,
      height: 150,
      damage: 45,
      knockback: { x: this.facing === 'RIGHT' ? 30 : -30, y: -10 },
      type: 'SPECIAL'
    };
    this.hitboxActive = false;
    this.speak('ZERO CURSED ENERGY!');
  }

  // Yuta Okkotsu (Cursed Child) Moves
  copy() {
    this.state = 'ATTACKING';
    this.stateTimer = 30;
    this.velocity.x = (this.facing === 'RIGHT' ? 1 : -1) * 5;
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -100),
      y: this.position.y + 20,
      width: 100,
      height: 80,
      damage: 10,
      knockback: { x: this.facing === 'RIGHT' ? 10 : -10, y: -2 },
      type: 'COPY'
    };
    this.hitboxActive = false;
    this.speak('Copy!');
  }

  cursedSpeech() {
    this.state = 'SPECIAL_2';
    this.stateTimer = 40;
    this.velocity.x = 0;
    this.energy -= 30;
    this.activeHitbox = {
      x: this.position.x - 100,
      y: this.position.y - 100,
      width: 300,
      height: 300,
      damage: 5,
      knockback: { x: 0, y: 0 },
      type: 'CURSED_SPEECH'
    };
    this.hitboxActive = false;
    this.speak('Don\'t move!');
  }

  loveBeam() {
    this.state = 'SPECIAL_3';
    this.stateTimer = 60;
    this.velocity.x = 0;
    this.energy -= 50;
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -600),
      y: this.position.y + 20,
      width: 600,
      height: 80,
      damage: 40,
      knockback: { x: this.facing === 'RIGHT' ? 20 : -20, y: -5 },
      type: 'LOVE_BEAM'
    };
    this.hitboxActive = false;
    this.speak('Rika, help me!');
  }

  authenticMutualLove() {
    this.state = 'SPECIAL_4';
    this.stateTimer = 100;
    this.velocity.x = 0;
    this.energy -= 100;
    this.activeHitbox = {
      x: 0,
      y: 0,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      damage: 15, // Reduced from 20 to 15
      knockback: { x: 0, y: 0 },
      type: 'CHIMERA' // Use CHIMERA for domain logic
    };
    this.hitboxActive = false;
    this.speak('Domain Expansion: Authentic Mutual Love');
  }

  // Uro Specific Abilities
  uroFlight() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING' && this.state !== 'JUMPING') return;
    this.energy -= 30;
    this.state = 'SPECIAL_1';
    this.stateTimer = 420; // 7 seconds
    this.isFlying = true;
    this.velocity.y = -12; // Increased initial burst for better takeoff
    this.speak('Sora o ayatsuru');
  }

  uroCounter() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING') return;
    this.energy -= 20;
    this.state = 'SPECIAL_2';
    this.stateTimer = 180; // 3 seconds
    this.isCountering = true;
    this.velocity.x = 0;
    this.speak('Sky Counter');
  }

  uroThinIceBreaker() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING' && this.state !== 'JUMPING') return;
    this.energy -= 40;
    this.state = 'SPECIAL_3';
    this.stateTimer = 40;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 300,
      y: this.position.y - 100,
      width: 300,
      height: 300,
      damage: 35,
      knockback: { x: this.facing === 'RIGHT' ? 10 : -10, y: 20 },
      type: 'SPECIAL'
    };
    this.speak('Thin Ice Breaker');
  }

  uroDomain() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING') return;
    this.energy -= 100;
    this.state = 'SPECIAL_4';
    this.stateTimer = 120;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: 0,
      y: 0,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      damage: 40,
      knockback: { x: 0, y: 0 },
      type: 'CHIMERA'
    };
    this.speak('Domain Expansion: Sky Surface');
  }

  higurumaSmash() {
    const move = this.config.moveset.basic;
    this.state = 'ATTACKING';
    this.stateTimer = move.duration;
    this.currentMoveSource = move.name;
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -100),
      y: this.position.y + 20,
      width: 150,
      height: 100,
      damage: 15,
      knockback: { x: this.facing === 'RIGHT' ? 15 : -15, y: -5 },
      type: 'MELEE'
    };
    this.hitboxActive = false;
    this.speak('Gavel Smash!');
  }

  higurumaThrow() {
    const move = this.config.moveset.uppercut;
    this.energy -= move.energyCost;
    this.state = 'UPPERCUT';
    this.stateTimer = move.duration;
    this.currentMoveSource = move.name;
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -400),
      y: this.position.y + 20,
      width: 400,
      height: 80,
      damage: 18,
      knockback: { x: this.facing === 'RIGHT' ? 20 : -20, y: -2 },
      type: 'PROJECTILE'
    };
    this.hitboxActive = false;
    this.speak('Gavel Throw!');
  }

  higurumaGrab() {
    const move = this.config.moveset.downslam;
    this.energy -= move.energyCost;
    this.state = 'ATTACKING'; // Changed from DOWNSLAM to prevent ground-check cancel
    this.stateTimer = move.duration;
    this.currentMoveSource = move.name;
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -150),
      y: this.position.y + 20,
      width: 150,
      height: 100,
      damage: 10,
      knockback: { x: this.facing === 'RIGHT' ? -15 : 15, y: 0 }, // Pulls in
      type: 'GRAB'
    };
    this.hitboxActive = false;
    this.speak('Justice Grab!');
  }

  higurumaDestroy() {
    this.state = 'ATTACKING';
    this.stateTimer = 30;
    this.currentMoveSource = 'Executioner\'s Sword';
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -100),
      y: this.position.y,
      width: 150,
      height: 120,
      damage: 999, // Instant death
      knockback: { x: this.facing === 'RIGHT' ? 30 : -30, y: -10 },
      type: 'EXECUTIONER_SWORD'
    };
    this.hitboxActive = false;
    this.speak('DESTROY!');
  }

  higurumaDomain() {
    if (this.energy < 100) return;
    this.energy = 0;
    this.state = 'SPECIAL_4';
    this.stateTimer = 300;
    this.speak('Ryoiki Tenkai: Deadly Sentencing');
    this.activeHitbox = {
      x: 0,
      y: 0,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      damage: 10,
      knockback: { x: 0, y: 0 },
      type: 'SPECIAL'
    };
    this.hitboxActive = false;
  }

  // Angel Moves
  wingStrike() {
    const move = this.config.moveset.basic;
    this.state = 'ATTACKING';
    this.stateTimer = move.duration;
    this.currentMoveSource = 'Angel';
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -move.hitboxSize.width),
      y: this.position.y + 10,
      width: move.hitboxSize.width,
      height: move.hitboxSize.height,
      damage: move.damage,
      knockback: move.knockback,
      type: 'NORMAL'
    };
    this.hitboxActive = false;
    this.speak('Wing Strike!');
  }

  purification() {
    const move = this.config.moveset.uppercut;
    this.energy -= move.energyCost;
    this.state = 'ATTACKING';
    this.stateTimer = move.duration;
    this.currentMoveSource = 'Angel';
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -move.hitboxSize.width),
      y: this.position.y + 20,
      width: move.hitboxSize.width,
      height: move.hitboxSize.height,
      damage: move.damage,
      knockback: move.knockback,
      type: 'PURIFICATION'
    };
    this.hitboxActive = false;
    this.speak('Purification!');
  }

  destiny() {
    const move = this.config.moveset.downslam;
    this.energy -= move.energyCost;
    this.state = 'DASHING';
    this.stateTimer = move.duration;
    this.velocity.x = this.facing === 'RIGHT' ? 20 : -20;
    this.currentMoveSource = 'Angel';
    this.activeHitbox = {
      x: this.position.x,
      y: this.position.y,
      width: this.width,
      height: this.height,
      damage: move.damage,
      knockback: move.knockback,
      type: 'DESTINY'
    };
    this.hitboxActive = false;
    this.speak('Destiny!');
  }

  angelMaximumOutput(targetX?: number) {
    const move = this.config.moveset.special;
    this.energy -= move.energyCost;
    this.state = 'SPECIAL_4';
    this.stateTimer = move.duration;
    this.isFlying = true;
    this.velocity.y = -15;
    this.currentMoveSource = 'Angel';
    
    // Center the beam on the opponent if targetX is provided, otherwise use default offset
    const beamX = targetX !== undefined ? targetX - 170 : this.position.x + (this.facing === 'RIGHT' ? 100 : -500);
    
    this.activeHitbox = {
      x: beamX,
      y: 0,
      width: move.hitboxSize.width,
      height: GAME_HEIGHT,
      damage: move.damage,
      knockback: move.knockback,
      type: 'SPECIAL'
    };
    this.hitboxActive = false;
    this.speak('Maximum Output: Jacob\'s Ladder!');
  }

  // Star Rage Moves
  starPunch() {
    const move = this.config.moveset.basic;
    this.state = 'ATTACKING';
    this.stateTimer = move.duration;
    this.currentMoveSource = 'Star Rage';
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -move.hitboxSize.width),
      y: this.position.y + 10,
      width: move.hitboxSize.width,
      height: move.hitboxSize.height,
      damage: move.damage,
      knockback: move.knockback,
      type: 'NORMAL'
    };
    this.hitboxActive = false;
    this.speak('Massive Punch!');
  }

  starKick() {
    const move = this.config.moveset.uppercut;
    this.energy -= move.energyCost;
    this.state = 'ATTACKING';
    this.stateTimer = move.duration;
    this.currentMoveSource = 'Star Rage';
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -move.hitboxSize.width),
      y: this.position.y + 20,
      width: move.hitboxSize.width,
      height: move.hitboxSize.height,
      damage: move.damage,
      knockback: move.knockback,
      type: 'NORMAL'
    };
    this.hitboxActive = false;
    this.speak('Massive Kick!');
  }

  garuda() {
    const move = this.config.moveset.downslam;
    this.energy -= move.energyCost;
    this.state = 'ATTACKING';
    this.stateTimer = move.duration;
    this.currentMoveSource = 'Star Rage';
    this.activeHitbox = {
      x: this.position.x + (this.facing === 'RIGHT' ? this.width : -move.hitboxSize.width),
      y: this.position.y + 20,
      width: move.hitboxSize.width,
      height: move.hitboxSize.height,
      damage: move.damage,
      knockback: move.knockback,
      type: 'PROJECTILE'
    };
    this.hitboxActive = false;
    this.speak('Garuda!');
  }

  blackHole() {
    const move = this.config.moveset.special;
    this.energy -= move.energyCost;
    this.state = 'SPECIAL_4';
    this.stateTimer = move.duration;
    this.health = Math.max(1, this.health - (this.config.maxHealth * 0.5));
    this.isBlackHole = true;
    this.currentMoveSource = 'Star Rage';
    this.activeHitbox = {
      x: this.position.x - 270,
      y: this.position.y - 240,
      width: move.hitboxSize.width,
      height: move.hitboxSize.height,
      damage: move.damage,
      knockback: move.knockback,
      type: 'SPECIAL'
    };
    this.hitboxActive = false;
    this.speak('BLACK HOLE!');
  }

  hollowNuke() {
    this.energy -= 50;
    this.state = 'SPECIAL_3';
    this.stateTimer = 60;
    this.currentMoveSource = 'The Honored One';
    this.activeHitbox = {
      x: this.position.x - 200,
      y: this.position.y - 200,
      width: 460,
      height: 460,
      damage: 60,
      knockback: { x: 40, y: -20 },
      type: 'PURPLE'
    };
    this.hitboxActive = false;
    this.speak('Kyoshiki: Hollow Nuke!');
  }

  bloodManipulatorPiercingBlood() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    this.speak('Sekiranfushi');
    this.state = 'SPECIAL_1';
    this.stateTimer = 25;
    this.hitboxActive = false;
    this.activeHitbox = {
      x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 600,
      y: this.position.y + 40,
      width: 600,
      height: 20,
      damage: 12,
      knockback: { x: this.facing === 'RIGHT' ? 15 : -15, y: 0 },
      type: 'BLOOD'
    };
  }

  bloodDaggers() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING' && this.state !== 'UPPERCUT') return;
    
    if (this.bloodDaggersActive) {
      // Throw daggers
      this.speak('Hassha!');
      this.bloodDaggersActive = false;
      this.state = 'SPECIAL_2';
      this.stateTimer = 20;
      this.hitboxActive = false;
      const range = 400;
      this.activeHitbox = {
        x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - range,
        y: this.position.y + 30,
        width: range,
        height: 40,
        damage: 15,
        knockback: { x: this.facing === 'RIGHT' ? 10 : -10, y: -2 },
        type: 'BLOOD'
      };
      this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 40, 'BLOOD', '#8B0000', 30);
      this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 40, 'IMPACT', '#ff0000', 3);
    } else {
      // Melee strike
      this.bloodDaggersActive = true;
      this.energy -= 20;
      this.state = 'UPPERCUT';
      this.stateTimer = 30;
      this.hitboxActive = false;
      this.activeHitbox = {
        x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 100,
        y: this.position.y + 20,
        width: 100,
        height: 100,
        damage: 18,
        knockback: { x: this.facing === 'RIGHT' ? 10 : -10, y: -5 },
        type: 'BLOOD_MELEE'
      };
      
      // Auto-deactivate after some time if not thrown
      setTimeout(() => {
        this.bloodDaggersActive = false;
      }, 2000);
    }
  }

  bloodRain() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING' && this.state !== 'FALLING') return;
    if (this.energy < 40) return;
    this.energy -= 40;
    this.state = 'SPECIAL_3';
    this.stateTimer = 60;
    this.bloodRainTimer = 180; // 3 seconds of rain
    this.hitboxActive = false;
    this.activeHitbox = {
      x: 0,
      y: 0,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      damage: 0.15, // Continuous rain damage
      knockback: { x: 0, y: 0.5 },
      type: 'BLOOD_RAIN'
    };
  }

  plasmaWave() {
    if (this.state !== 'IDLE' && this.state !== 'WALKING') return;
    if (this.energy < 100) return;
    this.energy -= 100;
    this.state = 'SPECIAL_4';
    this.stateTimer = 150; // Total duration
    this.hitboxActive = false;
    // Hitbox is activated in update when plasmaWaveCharge reaches 120
  }

  drawEffects(ctx: CanvasRenderingContext2D) {
    ctx.save();
    for (const effect of this.effects) {
      ctx.globalAlpha = effect.alpha || 1;
      ctx.fillStyle = effect.color;
      ctx.strokeStyle = effect.color;
      
      if (effect.type === 'IMPACT') {
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (effect.type === 'SPARK' || effect.type === 'PARTICLE' || effect.type === 'BLOOD') {
        ctx.fillRect(effect.x, effect.y, effect.size, effect.size);
      } else if (effect.type === 'TRAIL') {
        ctx.fillRect(effect.x, effect.y, effect.size * 2, effect.size);
      } else if (effect.type === 'RIPPLE') {
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, (1 - (effect.life / effect.maxLife)) * 100, 0, Math.PI * 2);
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (effect.type === 'SHOCKWAVE') {
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, (1 - (effect.life / effect.maxLife)) * 200, 0, Math.PI * 2);
        ctx.lineWidth = 5;
        ctx.stroke();
      } else if (effect.type === 'SLASH') {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.x + effect.vx * 3, effect.y + effect.vy * 3);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawWeapon(ctx: CanvasRenderingContext2D) {
    const x = this.position.x;
    const y = this.position.y;
    const w = this.width;
    const h = this.height;
    const center = { x: x + w / 2, y: y + h / 2 };
    const facingMult = this.facing === 'RIGHT' ? 1 : -1;
    const isAttacking = this.state === 'ATTACKING' || 
                      this.state === 'UPPERCUT' || 
                      this.state === 'DOWNSLAM' || 
                      this.state.startsWith('SPECIAL');
    const time = Date.now() / 1000;

    ctx.save();

    // Character Specific Weapons / Items
    if (this.config.name === 'Cursed Lawyer') {
      // Draw Gavel
      ctx.fillStyle = '#4B221B'; // Wood color
      const gavelSize = (this.state === 'SPECIAL_4') ? 2 : 1;
      ctx.translate(center.x + (isAttacking ? 50 : 20) * facingMult, center.y);
      if (isAttacking) ctx.rotate(facingMult * Math.PI / 4 * Math.sin(time * 10));
      // Handle
      ctx.fillRect(-4 * gavelSize, -30 * gavelSize, 8 * gavelSize, 80 * gavelSize);
      // Head
      ctx.fillRect(-22 * gavelSize, -42 * gavelSize, 44 * gavelSize, 30 * gavelSize);
    } else if (this.config.name === 'Heavenly Restriction' || this.config.name === 'Sorcerer Killer') {
      // Spear or Staff
      ctx.strokeStyle = this.config.name === 'Sorcerer Killer' ? '#333' : '#8B0000';
      ctx.lineWidth = 5;
      ctx.translate(center.x + (isAttacking ? 30 : 10) * facingMult, center.y);
      if (isAttacking) ctx.rotate(facingMult * Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(0, 80);
      ctx.stroke();
      if (this.config.name === 'Sorcerer Killer') {
        // Tip of the Spear
        ctx.fillStyle = 'silver';
        ctx.beginPath();
        ctx.moveTo(-5, -40);
        ctx.lineTo(5, -40);
        ctx.lineTo(0, -60);
        ctx.closePath();
        ctx.fill();
      }
    } else if (this.config.name === 'Roronoa Zoro') {
       // Three Swords
       ctx.strokeStyle = '#E0E0E0';
       ctx.lineWidth = 3;
       // Mouth sword
       ctx.beginPath();
       ctx.moveTo(center.x, y + h * 0.15);
       ctx.lineTo(center.x + 45 * facingMult, y + h * 0.15);
       ctx.stroke();
       // Green auras for swords
       ctx.save();
       ctx.globalAlpha = 0.3;
       ctx.fillStyle = '#00FF00';
       ctx.fillRect(center.x + 5 * facingMult, y + h * 0.15 - 5, 40 * facingMult, 10);
       ctx.restore();
    } else if (this.config.name === 'The Black Swordsman') {
      // Dragon Slayer
      ctx.fillStyle = '#2d2e2e';
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 2;
      ctx.translate(center.x + (isAttacking ? 45 : -25) * facingMult, center.y);
      ctx.rotate(isAttacking ? facingMult * Math.PI / 4 : facingMult * -Math.PI / 1.5);
      // Blade
      ctx.beginPath();
      ctx.rect(-18, -130, 36, 170);
      ctx.fill();
      ctx.stroke();
      // Guard
      ctx.fillStyle = '#111';
      ctx.fillRect(-28, 40, 56, 12);
    } else if (this.config.name === 'Cursed Child' || this.config.name === 'Ghost of Uchiha' || this.config.name === 'Forbidden Eye' || this.config.name === 'Sun Breather') {
      // Sword
      ctx.strokeStyle = 'silver';
      ctx.lineWidth = 4;
      ctx.translate(center.x + 20 * facingMult, center.y);
      if (isAttacking) ctx.rotate(facingMult * Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(70 * facingMult, 0);
      ctx.stroke();
      
      if (this.config.name === 'Sun Breather') {
        // Fire effects on sword
        ctx.save();
        ctx.globalAlpha = 0.5 * Math.sin(time * 20);
        ctx.fillStyle = 'orange';
        ctx.fillRect(5 * facingMult, -5, 60 * facingMult, 10);
        ctx.restore();
      }
    } else if (this.config.name === 'Steel Girl') {
      // Hammer
      ctx.fillStyle = '#444';
      ctx.translate(center.x + 30 * facingMult, center.y + 10);
      if (isAttacking) ctx.rotate(facingMult * Math.PI / 4);
      ctx.fillRect(-3, -20, 6, 40); // handle
      ctx.fillRect(-12, -22, 24, 12); // head
    } else if (this.config.name === 'Shadow Vessel') {
      // Shikigami manifestations
      const moveName = this.state === 'ATTACKING' ? this.config.moveset.basic.name :
                       this.state === 'UPPERCUT' ? this.config.moveset.uppercut.name :
                       this.state === 'DOWNSLAM' ? this.config.moveset.downslam.name :
                       this.state === 'SPECIAL_1' ? this.config.moveset.special.name :
                       this.state === 'SPECIAL_2' ? this.config.moveset.special2?.name :
                       this.state === 'SPECIAL_3' ? this.config.moveset.special3?.name :
                       this.state === 'SPECIAL_4' ? this.config.moveset.special4?.name : '';

      if (moveName.includes('Divine Dog')) {
        // DIVINE DOG: TOTALITY
        ctx.save();
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        const dogX = center.x + 40 * facingMult;
        const dogY = center.y;
        // Head
        ctx.ellipse(dogX, dogY, 30, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        // Ears
        ctx.beginPath();
        ctx.moveTo(dogX - 10, dogY - 15);
        ctx.lineTo(dogX, dogY - 35);
        ctx.lineTo(dogX + 10, dogY - 15);
        ctx.fill();
        // Totality Mark (from image)
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(dogX, dogY - 10, 2, 0, Math.PI * 2);
        ctx.arc(dogX - 5, dogY - 5, 2, 0, Math.PI * 2);
        ctx.arc(dogX + 5, dogY - 5, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (moveName.includes('Nue')) {
        // NUE (Bird)
        ctx.save();
        ctx.fillStyle = 'rgba(60, 40, 30, 0.9)';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#FFD700'; // Electric
        const birdX = center.x + 60 * facingMult;
        const birdY = center.y - 30;
        // Body
        ctx.beginPath();
        ctx.ellipse(birdX, birdY, 40, 25, facingMult * 0.2, 0, Math.PI * 2);
        ctx.fill();
        // Wings
        ctx.beginPath();
        const wingFactor = Math.sin(time * 30);
        ctx.ellipse(birdX - 10 * facingMult, birdY, 70, 20 + wingFactor * 15, facingMult * 0.5, 0, Math.PI * 2);
        ctx.fill();
        // Mask (from image trait)
        ctx.fillStyle = '#f0f0f0';
        ctx.beginPath();
        ctx.arc(birdX + 25 * facingMult, birdY, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (moveName.includes('Max Elephant')) {
        // MAX ELEPHANT
        ctx.save();
        ctx.fillStyle = '#708090'; // Slate Gray
        const elX = center.x + 20 * facingMult;
        const elY = y - 50; // Coming from above logic
        // Body (Massive)
        ctx.beginPath();
        ctx.roundRect(elX - 60, elY, 120, 100, 20);
        ctx.fill();
        // Trunk
        ctx.beginPath();
        ctx.lineWidth = 20;
        ctx.strokeStyle = '#708090';
        ctx.moveTo(elX + 40 * facingMult, elY + 20);
        const trunkY = elY + 80 + Math.sin(time * 10) * 20;
        ctx.quadraticCurveTo(elX + 80 * facingMult, elY + 50, elX + 60 * facingMult, trunkY);
        ctx.stroke();
        // Water Blast (Visual Effect)
        ctx.fillStyle = 'rgba(0, 191, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(elX + 60 * facingMult, trunkY, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (moveName.includes('Orochi')) {
        // OROCHI (Snake)
        ctx.save();
        ctx.strokeStyle = '#f5f5f5';
        ctx.lineWidth = 20;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(center.x, center.y);
        for (let i = 0; i < 10; i++) {
          const sx = center.x + (i + 1) * 30 * facingMult;
          const sy = center.y - i * 15 + Math.sin(time * 12 + i) * 25;
          ctx.lineTo(sx, sy);
          // Symbol segments (image trait)
          if (i === 8) {
             ctx.save();
             ctx.fillStyle = 'red';
             ctx.beginPath();
             ctx.arc(sx, sy, 8, 0, Math.PI * 2); // Head/Eye
             ctx.fill();
             ctx.restore();
          }
        }
        ctx.stroke();
        ctx.restore();
      } else if (moveName.includes('Rabbit')) {
        // RABBIT ESCAPE
        ctx.fillStyle = 'white';
        for(let i=0; i<15; i++) {
           const rx = center.x + (Math.cos(time * 7 + i * 1.5) * (80 + i * 5)) * facingMult;
           const ry = center.y + Math.sin(time * 10 + i * 2) * 50;
           ctx.beginPath();
           ctx.ellipse(rx, ry, 8, 12, Math.sin(time * 20 + i) * 0.5, 0, Math.PI * 2);
           ctx.fill();
           // Ears
           ctx.beginPath();
           ctx.ellipse(rx - 3, ry - 10, 3, 8, -0.2, 0, Math.PI * 2);
           ctx.ellipse(rx + 3, ry - 10, 3, 8, 0.2, 0, Math.PI * 2);
           ctx.fill();
        }
      } else if (moveName.includes('Toad')) {
        // TOAD (Gama)
        ctx.save();
        ctx.fillStyle = '#456045'; // Dark green
        const toadX = center.x + 50 * facingMult;
        const toadY = center.y + 20;
        // Body
        ctx.beginPath();
        ctx.ellipse(toadX, toadY, 35, 25, 0, 0, Math.PI * 2);
        ctx.fill();
        // Tongue
        ctx.strokeStyle = '#ff69b4'; // Pink
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(toadX, toadY - 5);
        ctx.lineTo(toadX + 100 * facingMult * Math.sin(time * 20), toadY - 5);
        ctx.stroke();
        ctx.restore();
      } else if (moveName.includes('Piercing Ox')) {
        // PIERCING OX
        ctx.save();
        ctx.fillStyle = '#111';
        ctx.strokeStyle = '#fff';
        const oxX = center.x + 80 * facingMult;
        const oxY = center.y;
        // Body
        ctx.beginPath();
        ctx.roundRect(oxX - 50, oxY - 40, 100, 80, 10);
        ctx.fill();
        ctx.stroke();
        // Horns
        ctx.beginPath();
        ctx.lineWidth = 6;
        ctx.moveTo(oxX + 40 * facingMult, oxY - 20);
        ctx.lineTo(oxX + 80 * facingMult, oxY - 50);
        ctx.moveTo(oxX + 40 * facingMult, oxY + 20);
        ctx.lineTo(oxX + 80 * facingMult, oxY + 50);
        ctx.stroke();
        ctx.restore();
      } else if (moveName.includes('Agito')) {
        // AGITO (Merged Beast)
        ctx.save();
        ctx.fillStyle = '#222';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00ffff';
        const agX = center.x + 50 * facingMult;
        const agY = center.y - 40;
        // Wings (Nue part)
        ctx.beginPath();
        ctx.fillStyle = '#444';
        ctx.ellipse(agX, agY, 100, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        // Body (Totality part)
        ctx.beginPath();
        ctx.fillStyle = '#111';
        ctx.roundRect(agX - 30, agY - 20, 60, 100, 15);
        ctx.fill();
        // Tail (Snake part)
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(agX, agY + 80);
        ctx.quadraticCurveTo(agX - 50 * facingMult, agY + 120, agX, agY + 160);
        ctx.stroke();
        ctx.restore();
      } else if (moveName.includes('Burial')) {
        // CHIMERA SHADOW GARDEN: BURIAL
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.beginPath();
        ctx.rect(0, GROUND_Y, GAME_WIDTH, 100);
        ctx.fill();
        // Emerging hands
        ctx.fillStyle = '#111';
        for (let i = 0; i < 10; i++) {
           const hx = (GAME_WIDTH / 10) * i + Math.sin(time * 5 + i) * 50;
           ctx.fillRect(hx, GROUND_Y - 20 + Math.sin(time * 10 + i) * 20, 20, 40);
        }
        ctx.restore();
      } else if (moveName.includes('Mahoraga')) {
        // MAHORAGA (Divine General)
        ctx.save();
        ctx.fillStyle = '#e0e0e0';
        ctx.strokeStyle = '#333';
        const mX = center.x + 50 * facingMult;
        const mY = center.y - 20;
        // Massive Body
        ctx.beginPath();
        ctx.roundRect(mX - 40, mY - 60, 80, 120, 10);
        ctx.fill();
        ctx.stroke();
        // Eight-Handled Wheel (from image)
        ctx.save();
        ctx.translate(mX, mY - 70);
        ctx.rotate(time * 2);
        ctx.strokeStyle = '#DAA520'; // Gold
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        for(let i=0; i<8; i++) {
           ctx.moveTo(0, 0);
           ctx.lineTo(Math.cos(i * Math.PI/4) * 30, Math.sin(i * Math.PI/4) * 30);
        }
        ctx.stroke();
        ctx.restore();
        // Sword of Extermination on arm
        ctx.fillStyle = 'silver';
        ctx.fillRect(mX + 30 * facingMult, mY, 60 * facingMult, 10);
        ctx.restore();
      } else if (this.state === 'SPECIAL_1') {
        // Chimera Shadow Garden - Floor shadows
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(-GAME_WIDTH, GROUND_Y - 10, GAME_WIDTH * 3, 20);
        ctx.restore();
      }
    } else if (this.config.name === 'Spirit Reaper' || this.config.name === 'Lord of Hueco Mundo') {
      // Katana / Zangetsu
      if (this.config.name === 'Spirit Reaper') {
        ctx.fillStyle = '#000';
        ctx.translate(center.x + (isAttacking ? 40 : 10) * facingMult, center.y);
        if (isAttacking) ctx.rotate(facingMult * Math.PI / 4);
        ctx.fillRect(0, -100, 30 * facingMult, 120); // Massive butcher blade
      } else {
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.translate(center.x + 20 * facingMult, center.y);
        if (isAttacking) ctx.rotate(facingMult * Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -60);
        ctx.lineTo(0, 20);
        ctx.stroke();
      }
    } else if (this.config.name === 'The Magician') {
      // Cards
      ctx.fillStyle = '#fff';
      const spread = 5;
      for (let i = 0; i < spread; i++) {
        const cx = center.x + (25 + i * 5) * facingMult;
        const cy = center.y + Math.sin(time * 15 + i) * 30;
        ctx.fillRect(cx, cy, 10, 15);
        ctx.strokeStyle = 'red';
        ctx.strokeRect(cx, cy, 10, 15);
      }
    } else if (this.config.name === 'Chainsaw Man') {
       // Chainsaws
       ctx.fillStyle = '#C0C0C0';
       ctx.strokeStyle = '#333';
       ctx.lineWidth = 2;
       // Head saw
       const headSawY = y + h * 0.1 - 10;
       ctx.fillRect(center.x - 5, headSawY - 40, 10, 50);
       // Teeth animation
       ctx.lineWidth = 1;
       for (let i = 0; i < 5; i++) {
         const toothY = headSawY - 40 + i * 8 + (time * 100) % 8;
         ctx.beginPath();
         ctx.moveTo(center.x - 10, toothY);
         ctx.lineTo(center.x - 5, toothY + 4);
         ctx.stroke();
         ctx.beginPath();
         ctx.moveTo(center.x + 10, toothY);
         ctx.lineTo(center.x + 5, toothY + 4);
         ctx.stroke();
       }
    }

    ctx.restore();
  }

  draw(ctx: CanvasRenderingContext2D, time: number) {
    if (this.isShadow) {
      this.drawShadow(ctx, time);
      return;
    }

    const t = time / 1000;
    const x = this.position.x;
    const y = this.position.y;

    // Ghosting / Motion Blur effect for fast movements
    if (Math.abs(this.velocity.x) > 10 || this.state === 'DASHING') {
      ctx.save();
      ctx.globalAlpha = 0.2;
      const oldX = this.position.x;
      const ghostOffset = this.velocity.x * 1.5;
      
      this.position.x = oldX - ghostOffset;
      this.drawBody(ctx, t);
      
      this.position.x = oldX - ghostOffset * 0.5;
      this.drawBody(ctx, t);
      
      this.position.x = oldX;
      ctx.restore();
    }

    this.drawBody(ctx, t);
  }

  private drawShadow(ctx: CanvasRenderingContext2D, time: number) {
    const x = this.position.x;
    const y = this.position.y;
    const w = this.width;
    const h = this.height;
    
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h - 5, 40, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawBody(ctx: CanvasRenderingContext2D, time: number) {
    const x = this.position.x;
    const y = this.position.y;
    const w = this.width;
    const h = this.height;
    const isHit = this.state === 'HIT';
    const isBlocking = this.state === 'BLOCKING';
    const isFrozen = this.frozenTimer > 0;
    const facingMult = this.facing === 'RIGHT' ? 1 : -1;

    ctx.save();
    
    let color = this.config.color;
    if (isHit) color = 'white';
    if (isBlocking) color = 'gray';
    if (isFrozen) color = '#00ffff';
    if (this.invincibleTimer > 0 && Math.floor(Date.now() / 50) % 2 === 0) {
      ctx.globalAlpha = 0.3;
    }
    
    const breath = Math.sin(time * 3) * 2;
    const floatY = (this.state === 'IDLE' && this.config.name === 'The Honored One') ? Math.sin(time * 2) * 8 : 0;
    const drawY = y + breath + floatY;

    // Thick Outline Style
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    let torsoColor = color;
    if (this.config.name === 'Vessel' || this.config.name === 'Shadow Vessel' || this.config.name === 'The Honored One' || this.config.name === 'Cursed Lawyer') {
      torsoColor = '#1a1a2e'; 
    } else if (this.config.name === 'Heavenly Restriction') {
      torsoColor = '#2d2d2d';
    }
    
    // 1. CHIBI BODY (Small Torso)
    ctx.save();
    ctx.fillStyle = torsoColor;
    
    // Body Block
    const bodyW = w * 0.5;
    const bodyH = h * 0.35;
    const bodyX = x + w * 0.5 - bodyW / 2;
    const bodyY = drawY + h * 0.5;

    ctx.beginPath();
    ctx.roundRect(bodyX, bodyY, bodyW, bodyH, 10);
    ctx.fill();
    ctx.stroke();

    // 2. ARMS & HANDS
    const armW = 12;
    const armH = 25;
    const armX = this.facing === 'RIGHT' ? bodyX + bodyW - 5 : bodyX - armW + 5;
    const armY = bodyY + 5;

    ctx.fillStyle = torsoColor;
    ctx.beginPath();
    ctx.roundRect(armX, armY, armW, armH, 6);
    ctx.fill();
    ctx.stroke();

    // Small Round Hand
    ctx.fillStyle = color; // Skin tone for hand
    ctx.beginPath();
    ctx.arc(armX + armW / 2, armY + armH, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. LEGS & FEET
    const legW = 15;
    const legH = 15;
    ctx.fillStyle = torsoColor;
    
    // Left Leg
    ctx.beginPath();
    ctx.roundRect(bodyX + 5, bodyY + bodyH - 5, legW, legH, 4);
    ctx.fill();
    ctx.stroke();
    
    // Right Leg
    ctx.beginPath();
    ctx.roundRect(bodyX + bodyW - 20, bodyY + bodyH - 5, legW, legH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // 4. CHIBI HEAD (Large Head)
    const headRadius = w * 0.45;
    const headX = x + w * 0.5;
    const headY = drawY + h * 0.3;

    ctx.fillStyle = color; // Skin tone
    ctx.beginPath();
    ctx.arc(headX, headY, headRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 5. EXPRESSIVE EYES (Angry/Determined like the image)
    ctx.save();
    const eyeOffsetX = 12 * facingMult;
    const eyeY = headY - 2;
    const eyeW = 6;
    const eyeH = 8;

    // Eye Shadows/Brows (Expressiveness)
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 3;
    
    // Left eye (from character perspective, so right when facing right)
    ctx.beginPath();
    const ex1 = headX + eyeOffsetX - 4;
    ctx.moveTo(ex1 - 5, eyeY - 8);
    ctx.lineTo(ex1 + 5, eyeY - 2);
    ctx.stroke();

    // Right eye
    ctx.beginPath();
    const ex2 = headX + eyeOffsetX + 12;
    ctx.moveTo(ex2 + 5, eyeY - 8);
    ctx.lineTo(ex2 - 5, eyeY - 2);
    ctx.stroke();

    // The Pupils (simple dots)
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(headX + eyeOffsetX - 2, eyeY + 2, 3, 0, Math.PI * 2);
    ctx.arc(headX + eyeOffsetX + 10, eyeY + 2, 3, 0, Math.PI * 2);
    ctx.fill();

    // Shine (Expressive)
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(headX + eyeOffsetX - 3, eyeY + 1, 1.5, 0, Math.PI * 2);
    ctx.arc(headX + eyeOffsetX + 9, eyeY + 1, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. HAIR AND HEAD DETAILS
    ctx.save();
    const headR = headRadius;

    if (this.config.name === 'The Honored One') {
      // Spiky White Hair
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        const angle = -Math.PI + (i * Math.PI / 8);
        ctx.beginPath();
        ctx.moveTo(headX + Math.cos(angle) * headR, headY + Math.sin(angle) * headR);
        ctx.lineTo(headX + Math.cos(angle) * (headR + 25), headY + Math.sin(angle) * (headR + 25));
        ctx.lineTo(headX + Math.cos(angle + 0.2) * headR, headY + Math.sin(angle + 0.2) * headR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (this.config.name === 'King of Curses' || this.config.name === 'Vessel') {
      // Spiky Pink Hair
      ctx.fillStyle = '#FFB6C1';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const angle = -Math.PI + (i * Math.PI / 6);
        ctx.beginPath();
        ctx.moveTo(headX + Math.cos(angle) * headR, headY + Math.sin(angle) * headR);
        ctx.lineTo(headX + Math.cos(angle) * (headR + 20), headY + Math.sin(angle) * (headR + 20));
        ctx.lineTo(headX + Math.cos(angle + 0.3) * headR, headY + Math.sin(angle + 0.3) * headR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (this.config.name === 'Shadow Vessel') {
      // Spiky Black Hair
      ctx.fillStyle = '#000000';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      for (let i = 0; i < 11; i++) {
        const angle = -Math.PI + (i * Math.PI / 10);
        ctx.beginPath();
        ctx.moveTo(headX + Math.cos(angle) * headR, headY + Math.sin(angle) * headR);
        ctx.lineTo(headX + Math.cos(angle) * (headR + 30), headY + Math.sin(angle) * (headR + 30));
        ctx.lineTo(headX + Math.cos(angle + 0.1) * headR, headY + Math.sin(angle + 0.1) * headR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (this.config.name === 'Ryu') {
      // Pompadour
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.ellipse(headX + (this.facing === 'RIGHT' ? 25 : -25), headY - 15, 40, 25, this.facing === 'RIGHT' ? -0.5 : 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (this.config.name === 'Heavenly Restriction') {
      // Maki's Ponytail
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(headX, headY - 10, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ponytail
      ctx.beginPath();
      const tailX = headX + (this.facing === 'RIGHT' ? -25 : 25);
      ctx.ellipse(tailX, headY, 15, 35, this.facing === 'RIGHT' ? 0.5 : -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glasses
      ctx.strokeStyle = '#800080'; 
      ctx.lineWidth = 3;
      const eyeX = headX + (this.facing === 'RIGHT' ? 15 : -15);
      ctx.strokeRect(eyeX - 8, headY - 4, 16, 10);
    } else if (this.config.name === 'Roronoa Zoro') {
      // Green Hair
      ctx.fillStyle = '#228B22';
      ctx.beginPath();
      ctx.arc(headX, headY, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (this.config.name === 'Rubber Captain') {
      // Straw Hat
      ctx.fillStyle = '#F4C430';
      ctx.beginPath();
      ctx.ellipse(headX, headY - 20, headR * 1.6, headR * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8B0000'; // Band
      ctx.fillRect(headX - headR, headY - 25, headR * 2, 8);
    } else if (this.config.name === 'Ghost of Uchiha' || this.config.name === 'Forbidden Eye') {
      // Long Spiky Black Hair
      ctx.fillStyle = '#0a0a0a';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      for (let i = 0; i < 13; i++) {
        const angle = -Math.PI * 1.2 + (i * Math.PI * 1.4 / 12);
        ctx.beginPath();
        ctx.moveTo(headX + Math.cos(angle) * headR, headY + Math.sin(angle) * headR);
        ctx.lineTo(headX + Math.cos(angle) * (headR + 40), headY + Math.sin(angle) * (headR + 40));
        ctx.lineTo(headX + Math.cos(angle + 0.1) * headR, headY + Math.sin(angle + 0.1) * headR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (this.config.name.includes('Goku') || this.config.name.includes('Vegeta') || this.config.passive?.name === 'Super Saiyan') {
      // Super Saiyan Hair
      ctx.fillStyle = '#FFD700';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#FFD700';
      for (let i = 0; i < 11; i++) {
        const angle = -Math.PI + (i * Math.PI / 10);
        ctx.beginPath();
        ctx.moveTo(headX + Math.cos(angle) * headR, headY + Math.sin(angle) * headR);
        ctx.lineTo(headX + Math.cos(angle) * (headR + 45), headY + Math.sin(angle) * (headR + 45));
        ctx.lineTo(headX + Math.cos(angle + 0.1) * headR, headY + Math.sin(angle + 0.1) * headR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    } else if (this.config.name === 'Sun Breather') {
      // Reddish-Black Hair + Scar
      ctx.fillStyle = '#2b1b1b';
      ctx.beginPath();
      ctx.arc(headX, headY, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Scar
      ctx.fillStyle = '#8B0000';
      ctx.beginPath();
      ctx.moveTo(headX + 8 * facingMult, headY - 20);
      ctx.lineTo(headX + 20 * facingMult, headY - 28);
      ctx.lineTo(headX + 15 * facingMult, headY - 15);
      ctx.fill();
    } else if (this.config.name === 'Chainsaw Man') {
       // Chainsaw Head
       ctx.fillStyle = '#FFA500';
       ctx.beginPath();
       ctx.roundRect(headX - headR, headY - headR, headR * 2, headR * 2, 10);
       ctx.fill();
       ctx.stroke();
    } else if (this.config.name === 'Angel') {
      // Long Blonde Hair
      ctx.fillStyle = '#FFD700';
      ctx.strokeStyle = '#DAA520';
      ctx.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        const angle = -Math.PI + (i * Math.PI / 8);
        ctx.beginPath();
        ctx.moveTo(headX + Math.cos(angle) * headR, headY + Math.sin(angle) * headR);
        ctx.lineTo(headX + Math.cos(angle) * (headR + 35), headY + Math.sin(angle) * (headR + 35));
        ctx.lineTo(headX + Math.cos(angle + 0.2) * headR, headY + Math.sin(angle + 0.2) * headR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Halo
      ctx.strokeStyle = 'gold';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(headX, headY - 50, 35, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.config.name === 'Star Rage') {
      // Long Blonde Hair
      ctx.fillStyle = '#F0E68C';
      for (let i = 0; i < 12; i++) {
        const angle = -Math.PI + (i * Math.PI / 11);
        ctx.beginPath();
        ctx.moveTo(headX + Math.cos(angle) * headR, headY + Math.sin(angle) * headR);
        ctx.lineTo(headX + Math.cos(angle) * (headR + 50), headY + Math.sin(angle) * (headR + 50));
        ctx.lineTo(headX + Math.cos(angle + 0.1) * headR, headY + Math.sin(angle + 0.1) * headR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();

    // Animation offsets
    let lArmAngles = [0, 0]; // [Upper, Lower]
    let rArmAngles = [0, 0];
    let lLegAngles = [0, 0];
    let rLegAngles = [0, 0];

    if (this.state === 'WALKING') {
      const walkCycle = Math.sin(time * 10);
      lArmAngles = [walkCycle * 0.5, walkCycle * 0.3 + 0.2];
      rArmAngles = [-walkCycle * 0.5, -walkCycle * 0.3 + 0.2];
      lLegAngles = [-walkCycle * 0.6, -Math.abs(walkCycle) * 0.4];
      rLegAngles = [walkCycle * 0.6, -Math.abs(walkCycle) * 0.4];
    } else if (this.state === 'JUMPING' || this.state === 'FALLING') {
      lArmAngles = [-0.5, 0.5];
      rArmAngles = [0.5, 0.5];
      lLegAngles = [0.3, -0.3];
      rLegAngles = [-0.2, -0.4];
    } else if (this.state === 'ATTACKING' || this.state.startsWith('SPECIAL')) {
      const progress = 1 - (this.stateTimer / 30);
      const punchAngle = this.facing === 'RIGHT' ? -1.5 : 1.5;
      rArmAngles = [punchAngle * Math.min(progress * 2, 1), 0.2];
      
      if (this.state === 'SPECIAL_1' && this.config.name === 'Blood Manipulator') {
        lArmAngles = [this.facing === 'RIGHT' ? -1.2 : 1.2, 0.1];
        rArmAngles = [this.facing === 'RIGHT' ? -1.2 : 1.2, 0.1];
      }
    } else if (this.state === 'BLOCKING') {
      const blockAngle = this.facing === 'RIGHT' ? -0.8 : 0.8;
      
      if (this.config.name === 'The Honored One') {
        // Infinity Block: One hand casually raised, other behind back
        lArmAngles = [this.facing === 'RIGHT' ? -0.5 : 0.5, 0.2];
        rArmAngles = [this.facing === 'RIGHT' ? 0.8 : -0.8, 1.5];
      } else if (this.config.name === 'King of Curses') {
        // Crossed Arms Block: Arrogant stance
        lArmAngles = [this.facing === 'RIGHT' ? -1.2 : 1.2, 1.5];
        rArmAngles = [this.facing === 'RIGHT' ? -1.2 : 1.2, 1.5];
      } else if (this.config.name === 'Shadow Vessel') {
        // Shadow Sign Block: Hands together
        lArmAngles = [this.facing === 'RIGHT' ? -1.0 : 1.0, 1.2];
        rArmAngles = [this.facing === 'RIGHT' ? -1.0 : 1.0, 1.2];
      } else if (this.config.name === 'Blood Manipulator') {
        // Blood Shield: Arms guarding face
        lArmAngles = [this.facing === 'RIGHT' ? -1.4 : 1.4, 0.8];
        rArmAngles = [this.facing === 'RIGHT' ? -1.4 : 1.4, 0.8];
      } else {
        // Standard Block
        lArmAngles = [blockAngle, 1.2];
        rArmAngles = [blockAngle, 1.2];
      }
    } else if (this.state === 'HIT') {
      if (this.config.name === 'The Honored One') {
        // Gojo stays relatively composed even when hit
        lArmAngles = [0.5, 0.5];
        rArmAngles = [-0.5, 0.5];
        lLegAngles = [-0.2, -0.1];
        rLegAngles = [0.2, -0.1];
      } else if (this.config.name === 'King of Curses') {
        // Sukuna laughs off the pain, head back
        lArmAngles = [2.0, 0.5];
        rArmAngles = [-2.0, 0.5];
        lLegAngles = [-0.3, -0.2];
        rLegAngles = [0.3, -0.2];
      } else if (this.config.name === 'Ryu') {
        // Ryu's hair/pompadour wobbles (simulated by more extreme pose)
        lArmAngles = [2.5, 1.0];
        rArmAngles = [-2.5, 1.0];
        lLegAngles = [-0.8, -0.5];
        rLegAngles = [0.8, -0.5];
      } else {
        // Standard Hit Stagger
        lArmAngles = [1.5, 0.5];
        rArmAngles = [-1.5, 0.5];
        lLegAngles = [-0.5, -0.2];
        rLegAngles = [0.5, -0.2];
      }
    }

    // Helper to draw articulated limb
    const drawArticulatedLimb = (startX: number, startY: number, upperLen: number, lowerLen: number, width: number, angles: number[], isArm: boolean = false) => {
      ctx.save();
      ctx.translate(startX, startY);
      
      // Clothing color
      let clothingColor = color;
      if (this.config.name === 'Vessel' || this.config.name === 'Shadow Vessel' || this.config.name === 'The Honored One' || this.config.name === 'Cursed Lawyer') {
        clothingColor = '#1a1a2e';
      } else if (this.config.name === 'Heavenly Restriction') {
        clothingColor = '#2d2d2d';
      }
      
      // Upper segment (Sleeve/Pant)
      ctx.save();
      ctx.rotate(angles[0]);
      ctx.fillStyle = clothingColor;
      ctx.fillRect(-width / 2 - 1, 0, width + 2, upperLen);
      // Skin at joint
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, upperLen, width * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      
      // Joint
      ctx.translate(0, upperLen);
      
      // Lower segment (Sleeve/Pant)
      ctx.save();
      ctx.rotate(angles[1]);
      ctx.fillStyle = clothingColor;
      ctx.fillRect(-width / 2 - 1, 0, width + 2, lowerLen * 0.7);
      // Skin at end
      ctx.fillStyle = color;
      ctx.fillRect(-width / 2, lowerLen * 0.7, width, lowerLen * 0.3);
      
      // Hand/Foot
      if (isArm) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, lowerLen, width * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#1a1a1a'; // Shoes
        const footDir = this.facing === 'RIGHT' ? 1 : -1;
        ctx.beginPath();
        ctx.roundRect(-width / 2, lowerLen - 4, width * 2.5 * footDir, 8, 4);
        ctx.fill();
      }
      ctx.restore();
      
      ctx.restore();
      ctx.fillStyle = color; // Reset color
    };

    const shoulderY = drawY + h * 0.35;
    const hipY = drawY + h * 0.7;
    const armSegmentLen = h * 0.18;
    const legSegmentLen = h * 0.18;

    // Draw Limbs (Back limbs first)
    const backLimbOffset = w * 0.1;
    const frontLimbOffset = w * 0.1;

    if (this.facing === 'RIGHT') {
      drawArticulatedLimb(x + w * 0.15, shoulderY, armSegmentLen, armSegmentLen, w * 0.1, lArmAngles, true);
      drawArticulatedLimb(x + w * 0.35, hipY, legSegmentLen, legSegmentLen, w * 0.12, lLegAngles);
      drawArticulatedLimb(x + w * 0.65, hipY, legSegmentLen, legSegmentLen, w * 0.12, rLegAngles);
      drawArticulatedLimb(x + w * 0.85, shoulderY, armSegmentLen, armSegmentLen, w * 0.1, rArmAngles, true);
    } else {
      drawArticulatedLimb(x + w * 0.85, shoulderY, armSegmentLen, armSegmentLen, w * 0.1, rArmAngles, true);
      drawArticulatedLimb(x + w * 0.65, hipY, legSegmentLen, legSegmentLen, w * 0.12, rLegAngles);
      drawArticulatedLimb(x + w * 0.35, hipY, legSegmentLen, legSegmentLen, w * 0.12, lLegAngles);
      drawArticulatedLimb(x + w * 0.15, shoulderY, armSegmentLen, armSegmentLen, w * 0.1, lArmAngles, true);
    }

    // Eyes (Detailed)
    const eyeSize = w * 0.08;
    const eyeOffset = this.facing === 'RIGHT' ? w * 0.1 : -w * 0.1;

    if (this.config.name === 'King of Curses') {
      // Sukuna's 4 eyes
      ctx.fillStyle = '#8B0000'; // Dark red
      // Main eyes
      ctx.beginPath();
      ctx.ellipse(headX + eyeOffset, headY, eyeSize, eyeSize * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Secondary eyes below
      ctx.beginPath();
      ctx.ellipse(headX + eyeOffset * 1.2, headY + 8, eyeSize * 0.8, eyeSize * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.config.name === 'The Honored One' && this.state.startsWith('SPECIAL')) {
      // Six Eyes Glow
      ctx.fillStyle = '#E0FFFF';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00BFFF';
      ctx.beginPath();
      ctx.arc(headX + eyeOffset, headY, eyeSize * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Standard Eyes
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.ellipse(headX + eyeOffset, headY, eyeSize, eyeSize * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Character Specific Details
    if (this.config.name === 'The Honored One') {
      // Blindfold
      const isUsingSpecial = this.state.startsWith('SPECIAL');
      if (!isUsingSpecial) {
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.roundRect(x + w * 0.25, headY - h * 0.05, w * 0.5, h * 0.1, 5);
        ctx.fill();
      }
    } else if (this.config.name === 'King of Curses') {
      // Markings (More detailed)
      ctx.strokeStyle = 'rgba(0,0,0,0.8)';
      ctx.lineWidth = 1.2;
      // Forehead marking
      ctx.beginPath();
      ctx.moveTo(headX - 10, headY - 15);
      ctx.lineTo(headX + 10, headY - 15);
      ctx.moveTo(headX, headY - 20);
      ctx.lineTo(headX, headY - 10);
      ctx.stroke();
      // Cheek markings
      ctx.beginPath();
      ctx.moveTo(headX + eyeOffset - 10, headY + 15);
      ctx.lineTo(headX + eyeOffset + 10, headY + 15);
      ctx.stroke();
    } else if (this.config.name === 'Blood Manipulator') {
      // Face marking (line across nose)
      ctx.fillStyle = '#4A0404';
      ctx.fillRect(x + w * 0.3, drawY + h * 0.16 - breath/2, w * 0.4, 2);
    }

    // Black Flash Effect (Visual only for high damage or specific states)
    if (this.state === 'UPPERCUT' && this.config.name === 'Vessel' && this.stateTimer < 10) {
      ctx.save();
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 10;
      ctx.shadowBlur = 20;
      ctx.shadowColor = 'red';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(x + w/2, drawY + h/2);
        ctx.lineTo(x + w/2 + (Math.random() - 0.5) * 200, drawY + h/2 + (Math.random() - 0.5) * 200);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Domain Expansion Hand Signs
    if (this.state === 'SPECIAL_4' && this.stateTimer > 80) {
      ctx.fillStyle = 'white';
      ctx.font = 'bold 20px Arial';
      ctx.textAlign = 'center';
      const signX = x + w/2;
      const signY = drawY - 20;
      
      const effectSource = this.currentMoveSource || this.config.name;
      if (effectSource === 'The Honored One') ctx.fillText('🤞', signX, signY);
      if (effectSource === 'King of Curses') ctx.fillText('🙏', signX, signY);
      if (effectSource === 'Shadow Vessel') ctx.fillText('👐', signX, signY);
      if (effectSource === 'Blood Manipulator') ctx.fillText('🤲', signX, signY);
      if (effectSource === 'Canon Guy') ctx.fillText('🤟', signX, signY);
      if (effectSource === 'Angel') ctx.fillText('👼', signX, signY);
      if (effectSource === 'Star Rage') ctx.fillText('🐉', signX, signY);
    }

    if (this.state === 'CLASHING') {
      ctx.strokeStyle = this.config.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x + w/2, drawY + h/2, 100 + Math.sin(Date.now()/50) * 20, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (isHit) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillRect(x, drawY, w, h);
    }

    // Special effects
    const effectSource = this.currentMoveSource || this.config.name;
    
    if (this.config.name === 'Angel') {
      // Wings
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'white';
      const wingTime = Date.now() / 200;
      const wingFlap = Math.sin(wingTime) * 0.2;
      
      // Left Wing
      ctx.beginPath();
      ctx.moveTo(x + w * 0.3, drawY + h * 0.4);
      ctx.bezierCurveTo(x - 60, drawY - 20 + wingFlap * 100, x - 80, drawY + 100, x + w * 0.3, drawY + h * 0.6);
      ctx.fill();
      
      // Right Wing
      ctx.beginPath();
      ctx.moveTo(x + w * 0.7, drawY + h * 0.4);
      ctx.bezierCurveTo(x + w + 60, drawY - 20 + wingFlap * 100, x + w + 80, drawY + 100, x + w * 0.7, drawY + h * 0.6);
      ctx.fill();
      ctx.restore();
    }

    if (this.config.name === 'Star Rage') {
      // Garuda (Shikigami)
      ctx.save();
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      const garudaTime = Date.now() / 300;
      ctx.beginPath();
      const gx = x + w/2 + (this.facing === 'RIGHT' ? -40 : 40);
      const gy = drawY + h * 0.4;
      ctx.moveTo(gx, gy);
      for (let i = 0; i < 5; i++) {
        ctx.lineTo(gx + Math.sin(garudaTime + i) * 20, gy + i * 20);
      }
      ctx.stroke();
      // Garuda Head
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(gx + Math.sin(garudaTime) * 20, gy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (effectSource === 'The Honored One') {
      if (this.state === 'SPECIAL_1') {
        // Blue (Cursed Technique Lapse)
        const time = Date.now() / 100;
        const centerX = this.position.x + (this.facing === 'RIGHT' ? this.width + 75 : -75);
        const centerY = this.position.y + 60;
        
        // Swirling circles
        for (let i = 0; i < 3; i++) {
          const radius = 40 + Math.sin(time + i) * 10;
          ctx.strokeStyle = `rgba(0, 0, 255, ${0.4 + i * 0.2})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        // Core
        ctx.fillStyle = 'rgba(0, 0, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 20 + Math.sin(time * 2) * 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Glow
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 60);
        gradient.addColorStop(0, 'rgba(0, 100, 255, 0.5)');
        gradient.addColorStop(1, 'rgba(0, 0, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 60, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.state === 'SPECIAL_2') {
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.fillRect(this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 200, this.position.y, 200, 100);
      }
      if (this.state === 'SPECIAL_3') {
        // Purple (Hollow Technique)
        const time = Date.now() / 50;
        const centerX = this.position.x + (this.facing === 'RIGHT' ? this.width + 150 : -150);
        const centerY = this.position.y + 50;
        
        // Outer sphere
        ctx.fillStyle = 'rgba(128, 0, 128, 0.3)';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 100 + Math.sin(time) * 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Swirling energy
        ctx.strokeStyle = 'rgba(255, 0, 255, 0.5)';
        ctx.lineWidth = 4;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(centerX, centerY, 80 - i * 15, time * (i + 1) * 0.5, time * (i + 1) * 0.5 + Math.PI);
          ctx.stroke();
        }
        
        // Lightning/Cracks
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          let lx = centerX;
          let ly = centerY;
          ctx.moveTo(lx, ly);
          for (let j = 0; j < 5; j++) {
            lx += (Math.random() - 0.5) * 60;
            ly += (Math.random() - 0.5) * 60;
            ctx.lineTo(lx, ly);
          }
          ctx.stroke();
        }
        
        // Core
        ctx.fillStyle = '#4B0082';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 40 + Math.sin(time * 2) * 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Intense glow
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 120);
        gradient.addColorStop(0, 'rgba(148, 0, 211, 0.6)');
        gradient.addColorStop(0.5, 'rgba(128, 0, 128, 0.3)');
        gradient.addColorStop(1, 'rgba(75, 0, 130, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 120, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.state === 'SPECIAL_4') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      }
    } else if (effectSource === 'Angel') {
      if (this.state === 'SPECIAL_4') {
        // Maximum Output: Pillar of Light
        const time = Date.now() / 50;
        const centerX = this.position.x + this.width / 2;
        
        // Main Pillar
        const gradient = ctx.createLinearGradient(centerX - 100, 0, centerX + 100, 0);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(centerX - 150, 0, 300, GAME_HEIGHT);
        
        // Particles
        ctx.fillStyle = 'white';
        for (let i = 0; i < 20; i++) {
          const px = centerX + (Math.random() - 0.5) * 300;
          const py = Math.random() * GAME_HEIGHT;
          const size = Math.random() * 5 + 2;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Glow
        ctx.shadowBlur = 50;
        ctx.shadowColor = 'white';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(centerX - 50, 0, 100, GAME_HEIGHT);
        ctx.shadowBlur = 0;
      }
    } else if (effectSource === 'Star Rage') {
      if (this.state === 'SPECIAL_4') {
        // Black Hole
        const time = Date.now() / 50;
        const centerX = this.position.x + this.width / 2 + (this.facing === 'RIGHT' ? 200 : -200);
        const centerY = this.position.y + this.height / 2;
        
        // Event Horizon
        ctx.fillStyle = 'black';
        ctx.shadowBlur = 100;
        ctx.shadowColor = 'purple';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 80 + Math.sin(time) * 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Accretion Disk
        ctx.strokeStyle = 'rgba(128, 0, 128, 0.5)';
        ctx.lineWidth = 10;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, 150 + i * 20, 40 + i * 10, time + i, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        // Distortion effect
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
          const angle = time * 2 + (i * Math.PI * 2 / 10);
          ctx.beginPath();
          ctx.moveTo(centerX + Math.cos(angle) * 100, centerY + Math.sin(angle) * 100);
          ctx.lineTo(centerX + Math.cos(angle) * 300, centerY + Math.sin(angle) * 300);
          ctx.stroke();
        }
      }
    } else if (effectSource === 'Canon Guy') {
      if (this.state === 'SPECIAL_1') {
        // Granite Blast
        const time = Date.now() / 50;
        const startX = this.position.x + (this.facing === 'RIGHT' ? this.width : 0);
        const startY = this.position.y + 20; // From hair
        const dir = this.facing === 'RIGHT' ? 1 : -1;
        
        const gradient = ctx.createLinearGradient(startX, startY, startX + 500 * dir, startY);
        gradient.addColorStop(0, '#00BFFF');
        gradient.addColorStop(0.5, '#87CEFA');
        gradient.addColorStop(1, 'rgba(0, 191, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(startX, startY - 10);
        ctx.lineTo(startX + 500 * dir, startY - 30 + Math.sin(time) * 10);
        ctx.lineTo(startX + 500 * dir, startY + 30 + Math.cos(time) * 10);
        ctx.lineTo(startX, startY + 10);
        ctx.fill();
      }
      if (this.state === 'BARRAGE') {
        // Barrage
        if (this.stateTimer % 10 < 5) {
          ctx.fillStyle = 'rgba(0, 191, 255, 0.4)';
          const punchX = this.position.x + (this.facing === 'RIGHT' ? this.width : -40);
          ctx.fillRect(punchX, this.position.y + Math.random() * 80, 40, 20);
        }
      }
      if (this.state === 'SPECIAL_3') {
        // Air Blast
        const centerX = this.position.x + this.width / 2;
        const centerY = this.position.y + this.height;
        
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 200);
        gradient.addColorStop(0, '#00BFFF');
        gradient.addColorStop(1, 'rgba(0, 191, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 200, 0, Math.PI, false);
        ctx.fill();
      }
      if (this.state === 'SPECIAL_4') {
        // Maximum Output
        ctx.fillStyle = 'rgba(0, 191, 255, 0.2)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Random blasts falling
        for (let i = 0; i < 5; i++) {
          const bx = Math.random() * GAME_WIDTH;
          const by = Math.random() * GAME_HEIGHT;
          ctx.fillStyle = '#00BFFF';
          ctx.beginPath();
          ctx.arc(bx, by, 10, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (effectSource === 'King of Curses') {
      if (this.state === 'SPECIAL_1') {
        ctx.strokeStyle = '#FF4500';
        ctx.lineWidth = 5;
        ctx.beginPath();
        const startX = this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x;
        const endX = this.facing === 'RIGHT' ? startX + 400 : startX - 400;
        ctx.moveTo(startX, this.position.y + 60);
        ctx.lineTo(endX, this.position.y + 60);
        ctx.stroke();
      }
      if (this.state === 'SPECIAL_2') {
        ctx.fillStyle = 'rgba(255, 69, 0, 0.4)';
        ctx.fillRect(this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 60, this.position.y + 10, 60, 100);
      }
      if (this.state === 'SPECIAL_3') {
        // Fuga (Fire Arrow)
        const progress = (45 - this.stateTimer) / 45;
        const arrowX = this.facing === 'RIGHT' ? this.position.x + this.width + progress * 400 : this.position.x - progress * 400;
        const centerY = this.position.y + 55;
        
        // Intense Fire Arrow
        const gradient = ctx.createLinearGradient(arrowX, centerY, arrowX + (this.facing === 'RIGHT' ? -60 : 60), centerY);
        gradient.addColorStop(0, '#FFFFFF'); // White hot tip
        gradient.addColorStop(0.3, '#FFD700'); // Gold
        gradient.addColorStop(0.6, '#FF4500'); // Orange-red
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0)'); // Fading tail
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        const dir = this.facing === 'RIGHT' ? 1 : -1;
        ctx.moveTo(arrowX, centerY);
        ctx.lineTo(arrowX - 60 * dir, centerY - 15);
        ctx.lineTo(arrowX - 40 * dir, centerY);
        ctx.lineTo(arrowX - 60 * dir, centerY + 15);
        ctx.closePath();
        ctx.fill();
        
        // Trail
        ctx.fillStyle = 'rgba(255, 69, 0, 0.4)';
        const trailX = this.facing === 'RIGHT' ? this.position.x + this.width : arrowX;
        const trailWidth = this.facing === 'RIGHT' ? arrowX - (this.position.x + this.width) : this.position.x - arrowX;
        ctx.fillRect(trailX, centerY - 4, trailWidth, 8);
        
        // Heat distortion/aura
        ctx.fillStyle = 'rgba(255, 140, 0, 0.2)';
        ctx.beginPath();
        ctx.arc(arrowX, centerY, 30, 0, Math.PI * 2);
        ctx.fill();

        // Explosion at the end
        if (progress > 0.8) {
          const expProgress = (progress - 0.8) * 5;
          const expX = this.facing === 'RIGHT' ? this.position.x + this.width + 450 : this.position.x - 450;
          
          // Outer explosion
          ctx.fillStyle = `rgba(255, 69, 0, ${0.6 * (1 - expProgress)})`;
          ctx.beginPath();
          ctx.arc(expX, centerY, 100 * expProgress, 0, Math.PI * 2);
          ctx.fill();
          
          // Inner core
          ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * (1 - expProgress)})`;
          ctx.beginPath();
          ctx.arc(expX, centerY, 40 * expProgress, 0, Math.PI * 2);
          ctx.fill();
          
          // Sparks
          ctx.fillStyle = '#FFD700';
          for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + expProgress * 2;
            const sx = expX + Math.cos(angle) * 80 * expProgress;
            const sy = centerY + Math.sin(angle) * 80 * expProgress;
            ctx.fillRect(sx, sy, 4, 4);
          }
        }
      }
      if (this.state === 'SPECIAL_4') {
        ctx.fillStyle = 'rgba(139, 0, 0, 0.4)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Shrine visual (simple)
        ctx.fillStyle = '#2a0000';
        ctx.fillRect(GAME_WIDTH / 2 - 100, GROUND_Y - 200, 200, 200);

        // Draw some "slashes" randomly
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1;
        for (let i = 0; i < 20; i++) {
          const rx = Math.random() * GAME_WIDTH;
          const ry = Math.random() * GAME_HEIGHT;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + 40, ry + 40);
          ctx.stroke();
        }
      }
    } else if (effectSource === 'Vessel') {
      if (this.state === 'SPECIAL_1') {
        ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.fillRect(this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 80, this.position.y + 20, 80, 80);
      }
      if (this.state === 'SPECIAL_2') {
        const flash = Math.floor(Date.now() / 50) % 2 === 0;
        ctx.fillStyle = flash ? 'rgba(255, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 100, this.position.y + 10, 100, 100);
        
        // Red lightning effect
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          const startX = this.facing === 'RIGHT' ? this.position.x + this.width + 50 : this.position.x - 50;
          ctx.moveTo(startX, this.position.y + 60);
          ctx.lineTo(startX + (Math.random() - 0.5) * 100, this.position.y + 60 + (Math.random() - 0.5) * 100);
          ctx.stroke();
        }
      }
      if (this.state === 'SPECIAL_3') {
        ctx.fillStyle = '#8B0000'; // Dark red blood
        ctx.fillRect(this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 600, this.position.y + 40, 600, 40);
      }
      if (this.state === 'SPECIAL_4') {
        ctx.fillStyle = 'rgba(255, 215, 0, 0.2)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Soul slashes
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        for (let i = 0; i < 15; i++) {
          const rx = Math.random() * GAME_WIDTH;
          const ry = Math.random() * GAME_HEIGHT;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + 60, ry - 20);
          ctx.stroke();
        }
      }
    } else if (effectSource === 'Shadow Vessel') {
      if (this.state === 'SPECIAL_1') {
        ctx.fillStyle = '#4B0082'; // Indigo bird
        const size = this.activeHitbox?.width || 60;
        ctx.fillRect(this.activeHitbox?.x || 0, this.activeHitbox?.y || 0, size, size);
      }
      if (this.state === 'SPECIAL_2') {
        ctx.fillStyle = '#006400'; // Dark green snake
        ctx.fillRect(this.activeHitbox?.x || 0, this.activeHitbox?.y || 0, 120, 120);
      }
      if (this.state === 'SPECIAL_4') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Shadow puddles
        ctx.fillStyle = 'rgba(20, 20, 20, 0.9)';
        for (let i = 0; i < 10; i++) {
          const rx = Math.random() * GAME_WIDTH;
          const ry = GROUND_Y - 10 + Math.random() * 20;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 100, 20, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (this.isChargingNue) {
        // Charging effect handled by particles/glow if needed, removing border
      }
    } else if (effectSource === 'Blood Manipulator') {
      if (this.state === 'SPECIAL_1') {
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 600, this.position.y + 40, 600, 20);
      }
      if (this.state === 'UPPERCUT' && this.bloodDaggersActive) {
        ctx.fillStyle = '#800000';
        const dX = this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 20;
        ctx.fillRect(dX, this.position.y + 40, 20, 10);
        ctx.fillRect(dX, this.position.y + 60, 20, 10);
      }
      if (this.state === 'SPECIAL_2') {
        ctx.fillStyle = '#800000';
        ctx.fillRect(this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 400, this.position.y + 30, 400, 40);
      }
      if (this.bloodRainTimer > 0) {
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        for (let i = 0; i < 30; i++) {
          const rx = Math.random() * GAME_WIDTH;
          const ry = Math.random() * GAME_HEIGHT;
          ctx.fillRect(rx, ry, 2, 10);
        }
      }
      if (this.state === 'SPECIAL_4') {
        const progress = this.plasmaWaveCharge / 120;
        if (progress < 1) {
          // Charging effect
          ctx.fillStyle = `rgba(255, 0, 0, ${progress})`;
          ctx.beginPath();
          ctx.arc(this.position.x + this.width / 2, this.position.y + this.height / 2, 50 * progress, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Unleash
          ctx.fillStyle = '#ff0000';
          ctx.fillRect(this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 800, this.position.y + 20, 800, 150);
          
          // Activate hitbox
          if (!this.hitboxActive) {
            this.activeHitbox = {
              x: this.facing === 'RIGHT' ? this.position.x + this.width : this.position.x - 800,
              y: this.position.y + 20,
              width: 800,
              height: 150,
              damage: 55,
              knockback: { x: this.facing === 'RIGHT' ? 40 : -40, y: -10 },
              type: 'BLOOD'
            };
            this.hitboxActive = true;
            this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'BLOOD', '#ff0000', 100);
            this.createEffect(this.position.x + (this.facing === 'RIGHT' ? this.width : 0), this.position.y + 50, 'IMPACT', '#ff0000', 10);
          }
        }
      }
    } else if (effectSource === 'Heavenly Restriction') {
      if (this.state === 'ATTACKING') {
        // Playful Cloud (Three-section staff)
        ctx.strokeStyle = '#8B4513'; // Brown staff
        ctx.lineWidth = 6;
        const startX = this.position.x + (this.facing === 'RIGHT' ? this.width : 0);
        const startY = this.position.y + 50;
        const dir = this.facing === 'RIGHT' ? 1 : -1;
        const swing = Math.sin(this.stateTimer / 5) * 50;
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX + 60 * dir, startY + swing);
        ctx.lineTo(startX + 120 * dir, startY - swing);
        ctx.stroke();
      }
      if (this.state === 'UPPERCUT') {
        // Dragon Bone (Sword)
        ctx.strokeStyle = '#C0C0C0'; // Silver blade
        ctx.lineWidth = 4;
        const startX = this.position.x + (this.facing === 'RIGHT' ? this.width : 0);
        const startY = this.position.y + 80;
        const dir = this.facing === 'RIGHT' ? 1 : -1;
        const angle = -Math.PI / 2 + (this.stateTimer / 30) * Math.PI;
        
        ctx.save();
        ctx.translate(startX, startY);
        ctx.rotate(this.facing === 'RIGHT' ? angle : -angle);
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(-2, 0, 4, -100);
        ctx.restore();
      }
      if (this.state === 'DOWNSLAM') {
        // Soul Liberation Blade
        ctx.strokeStyle = '#000000'; // Black blade
        ctx.lineWidth = 5;
        const startX = this.position.x + (this.facing === 'RIGHT' ? this.width : 0);
        const startY = this.position.y + 20;
        const dir = this.facing === 'RIGHT' ? 1 : -1;
        
        ctx.save();
        ctx.translate(startX, startY);
        ctx.rotate(this.facing === 'RIGHT' ? Math.PI / 4 : -Math.PI / 4);
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(-3, 0, 6, 120);
        // Glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00ff00';
        ctx.strokeRect(-3, 0, 6, 120);
        ctx.restore();
      }
      if (this.state === 'SPECIAL_4') {
        // Zero Cursed Energy Dash
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        for (let i = 0; i < 5; i++) {
          ctx.fillRect(this.position.x - (i * 20 * (this.facing === 'RIGHT' ? 1 : -1)), this.position.y, this.width, this.height);
        }
        // Speed lines
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
          const ly = this.position.y + Math.random() * this.height;
          const lx = this.position.x + (this.facing === 'RIGHT' ? -100 : this.width);
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 200 * (this.facing === 'RIGHT' ? 1 : -1), ly);
          ctx.stroke();
        }
      }
    } else if (effectSource === 'Sky Manipulator') {
      if (this.state === 'SPECIAL_1') {
        // Flight aura
        ctx.strokeStyle = 'rgba(255, 105, 180, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.position.x + this.width / 2, this.position.y + this.height / 2, 80, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (this.state === 'SPECIAL_2') {
        // Counter stance
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(this.position.x - 10, this.position.y);
        ctx.lineTo(this.position.x + this.width + 10, this.position.y + this.height);
        ctx.stroke();
      }
      if (this.state === 'SPECIAL_3') {
        // Thin Ice Breaker
        const centerX = this.position.x + (this.facing === 'RIGHT' ? this.width + 150 : -150);
        const centerY = this.position.y + 50;
        const time = Date.now() / 100;
        
        ctx.strokeStyle = '#FF69B4';
        ctx.lineWidth = 5;
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 + time;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(centerX + Math.cos(angle) * 150, centerY + Math.sin(angle) * 150);
          ctx.stroke();
        }
      }
      if (this.state === 'SPECIAL_4') {
        // Domain: Sky Surface
        ctx.fillStyle = 'rgba(255, 105, 180, 0.3)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Sky ripples
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          const ry = (Date.now() / 20 + i * 100) % GAME_HEIGHT;
          ctx.beginPath();
          ctx.moveTo(0, ry);
          ctx.bezierCurveTo(GAME_WIDTH / 3, ry - 50, 2 * GAME_WIDTH / 3, ry + 50, GAME_WIDTH, ry);
          ctx.stroke();
        }
      }
    } else if (effectSource === 'Angel') {
      if (this.state === 'ATTACKING' && this.currentMoveSource === 'Angel') {
        // Wing Strike
        ctx.fillStyle = 'white';
        const wingX = this.position.x + (this.facing === 'RIGHT' ? this.width : -40);
        ctx.beginPath();
        ctx.moveTo(wingX, this.position.y + 20);
        ctx.lineTo(wingX + (this.facing === 'RIGHT' ? 60 : -60), this.position.y + 60);
        ctx.lineTo(wingX, this.position.y + 100);
        ctx.fill();
      }
      if (this.state === 'DASHING' && this.currentMoveSource === 'Angel') {
        // Destiny dash
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(this.position.x - (this.facing === 'RIGHT' ? 50 : -50), this.position.y, this.width, this.height);
      }
      if (this.state === 'SPECIAL_4' && this.currentMoveSource === 'Angel') {
        // Maximum Output: Jacob's Ladder
        const beamX = this.targetX !== null ? this.targetX - 170 : this.position.x + (this.facing === 'RIGHT' ? 100 : -500);
        const gradient = ctx.createLinearGradient(beamX, 0, beamX + 400, 0);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(beamX, 0, 400, GAME_HEIGHT);
        
        // Pillar of light
        ctx.shadowBlur = 50;
        ctx.shadowColor = 'white';
        ctx.fillStyle = 'white';
        ctx.fillRect(beamX + 150, 0, 100, GAME_HEIGHT);
      }
    } else if (effectSource === 'Star Rage') {
      if (this.state === 'ATTACKING' && this.currentMoveSource === 'Star Rage') {
        // Massive Punch/Kick impact
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 5;
        const impactX = this.position.x + (this.facing === 'RIGHT' ? this.width + 20 : -20);
        ctx.beginPath();
        ctx.arc(impactX, this.position.y + 60, 40, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (this.state === 'SPECIAL_4' && this.currentMoveSource === 'Star Rage') {
        // Black Hole
        const bhX = this.position.x + this.width / 2;
        const bhY = this.position.y + this.height / 2;
        const gradient = ctx.createRadialGradient(bhX, bhY, 10, bhX, bhY, 300);
        gradient.addColorStop(0, 'black');
        gradient.addColorStop(0.2, '#1a1a1a');
        gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.5)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(bhX, bhY, 300, 0, Math.PI * 2);
        ctx.fill();
        
        // Swirling particles
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1;
        for (let i = 0; i < 20; i++) {
          const angle = (Date.now() / 100) + (i / 20) * Math.PI * 2;
          const r = 50 + Math.random() * 200;
          ctx.beginPath();
          ctx.moveTo(bhX + Math.cos(angle) * r, bhY + Math.sin(angle) * r);
          ctx.lineTo(bhX + Math.cos(angle + 0.5) * (r - 20), bhY + Math.sin(angle + 0.5) * (r - 20));
          ctx.stroke();
        }
      }
    } else if (effectSource === 'Cursed Child') {
      if (this.state === 'SPECIAL_2') {
        // Cursed Speech AOE
        const progress = (40 - this.stateTimer) / 40;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(this.position.x + this.width / 2, this.position.y + this.height / 2, 150 * progress, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = 'white';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('DON\'T MOVE!', this.position.x + this.width / 2, this.position.y - 40);
      }
      if (this.state === 'SPECIAL_3') {
        // True Love Beam (Rika)
        const rikaX = this.position.x + (this.facing === 'RIGHT' ? -100 : this.width + 50);
        const rikaY = this.position.y + 40;
        
        // Draw Rika (Simple silhouette)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(rikaX, rikaY, 50, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'black';
        ctx.fillRect(rikaX - 20, rikaY - 10, 40, 5); // Mouth
        
        // Beam
        if (this.stateTimer < 40) {
          const beamStart = rikaX + (this.facing === 'RIGHT' ? 50 : -50);
          const beamDir = this.facing === 'RIGHT' ? 1 : -1;
          const gradient = ctx.createLinearGradient(beamStart, rikaY, beamStart + 800 * beamDir, rikaY);
          gradient.addColorStop(0, 'white');
          gradient.addColorStop(0.5, '#FFD700');
          gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
          
          ctx.fillStyle = gradient;
          ctx.fillRect(beamStart, rikaY - 40, 800 * beamDir, 80);
          
          // Particles in beam
          for (let i = 0; i < 10; i++) {
            ctx.fillStyle = 'white';
            ctx.fillRect(beamStart + Math.random() * 600 * beamDir, rikaY + (Math.random() - 0.5) * 60, 5, 5);
          }
        }
      }
      if (this.state === 'SPECIAL_4') {
        // Domain: Authentic Mutual Love
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Draw swords on ground
        this.domainSwords.forEach(sword => {
          ctx.save();
          ctx.translate(sword.x, sword.y);
          ctx.rotate(-Math.PI / 6);
          ctx.fillStyle = '#C0C0C0';
          ctx.fillRect(-2, -40, 4, 40); // Blade
          ctx.fillStyle = '#8B4513';
          ctx.fillRect(-5, 0, 10, 5); // Guard
          ctx.fillRect(-2, 0, 4, 10); // Handle
          
          // Glow for sword
          ctx.shadowBlur = 10;
          ctx.shadowColor = 'white';
          ctx.strokeStyle = 'white';
          ctx.strokeRect(-2, -40, 4, 40);
          ctx.restore();
        });
      }
    } else if (effectSource === 'Cursed Lawyer') {
      if (this.state === 'ATTACKING') {
        if (this.currentMoveSource === 'Executioner\'s Sword') {
          // Draw Executioner's Sword swing
          ctx.save();
          const swordX = this.position.x + (this.facing === 'RIGHT' ? this.width + 10 : -10);
          const swordY = this.position.y + this.height * 0.5;
          ctx.translate(swordX, swordY);
          const swingProgress = (30 - this.stateTimer) / 30;
          ctx.rotate(this.facing === 'RIGHT' ? -Math.PI / 4 + swingProgress * Math.PI : Math.PI / 4 - swingProgress * Math.PI);
          
          // Blade (Glowing Gold/Yellow)
          const gradient = ctx.createLinearGradient(0, -100, 0, 0);
          gradient.addColorStop(0, '#FFD700');
          gradient.addColorStop(0.5, '#FFFACD');
          gradient.addColorStop(1, '#FFD700');
          
          ctx.shadowBlur = 30;
          ctx.shadowColor = '#FFD700';
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.moveTo(-15, 0);
          ctx.lineTo(15, 0);
          ctx.lineTo(8, -100);
          ctx.lineTo(-8, -100);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          // Gavel Smash
          ctx.fillStyle = '#8B4513';
          const gavelX = this.position.x + (this.facing === 'RIGHT' ? this.width : -40);
          ctx.fillRect(gavelX, this.position.y + 40, 40, 20);
          ctx.fillRect(gavelX + 15, this.position.y + 10, 10, 30);
        }
      }
      if (this.state === 'UPPERCUT') {
        // Gavel Throw
        ctx.fillStyle = '#8B4513';
        const progress = (40 - this.stateTimer) / 40;
        const gavelX = this.position.x + (this.facing === 'RIGHT' ? this.width + progress * 400 : -progress * 400);
        ctx.save();
        ctx.translate(gavelX, this.position.y + 50);
        ctx.rotate(time * 10);
        ctx.fillRect(-20, -10, 40, 20);
        ctx.fillRect(-5, -25, 10, 15);
        ctx.restore();
      }
      if (this.state === 'DOWNSLAM' || (this.state === 'ATTACKING' && this.currentMoveSource === 'Justice Grab')) {
        // Justice Grab
        ctx.fillStyle = '#8B4513';
        const grabX = this.position.x + (this.facing === 'RIGHT' ? this.width : -150);
        ctx.fillRect(grabX, this.position.y + 50, 150, 10);
        ctx.fillRect(this.facing === 'RIGHT' ? grabX + 140 : grabX, this.position.y + 30, 10, 50);
      }
      if (this.state === 'SPECIAL_4') {
        // Domain: Deadly Sentencing
        ctx.fillStyle = 'rgba(75, 0, 130, 0.4)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Courtroom pillars
        ctx.fillStyle = '#2F4F4F';
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(i * (GAME_WIDTH / 5) - 20, 0, 40, GAME_HEIGHT);
        }
        
        // Judgeman (Simplified)
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(GAME_WIDTH / 2, 100, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.fillRect(GAME_WIDTH / 2 - 30, 100, 60, 5); // Blindfold
      }

      if (this.hasExecutionerSword && this.state !== 'ATTACKING') {
        // Draw Executioner's Sword in hand (Idle/Moving)
        ctx.save();
        const swordX = this.position.x + (this.facing === 'RIGHT' ? this.width + 10 : -10);
        const swordY = this.position.y + this.height * 0.5;
        ctx.translate(swordX, swordY);
        ctx.rotate(this.facing === 'RIGHT' ? -Math.PI / 4 : Math.PI / 4);
        
        // Blade (Glowing Gold/Yellow)
        const gradient = ctx.createLinearGradient(0, -80, 0, 0);
        gradient.addColorStop(0, '#FFD700');
        gradient.addColorStop(0.5, '#FFFACD');
        gradient.addColorStop(1, '#FFD700');
        
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#FFD700';
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        ctx.lineTo(5, -80);
        ctx.lineTo(-5, -80);
        ctx.closePath();
        ctx.fill();
        
        // Guard
        ctx.fillStyle = '#DAA520';
        ctx.fillRect(-15, 0, 30, 8);
        
        // Handle
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-4, 8, 8, 20);
        
        ctx.restore();
      }
    }

    // Combo Aura
    if (this.comboCount > 2) {
      // Aura effect could be replaced with particles later
    }

    // Regeneration Aura (Reverse Cursed Technique)
    if (this.lastHitTimer === 0 && this.health < this.config.maxHealth) {
      // Regeneration effect could be replaced with particles later
    }

    // Copied Move Indicator
    if (this.config.name === 'Cursed Child' && this.copiedMove) {
      ctx.fillStyle = 'white';
      ctx.font = 'bold 10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Copied: ' + this.copiedMove.name, this.position.x + this.width / 2, this.position.y - 30);
    }

    // Health bar above head
    const barWidth = 60;
    const barHeight = 5;
    ctx.fillStyle = 'red';
    ctx.fillRect(this.position.x, this.position.y - 15, barWidth, barHeight);
    ctx.fillStyle = 'green';
    ctx.fillRect(this.position.x, this.position.y - 15, (this.health / this.config.maxHealth) * barWidth, barHeight);

    // Super Meter (Energy bar)
    if (this.config.maxEnergy > 0) {
      const isFull = this.energy >= this.config.maxEnergy;
      const meterColor = isFull ? '#FFD700' : (this.energy > this.config.maxEnergy * 0.5 ? '#FFA500' : '#00BFFF');
      
      // Meter background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(this.position.x, this.position.y - 8, barWidth, barHeight);
      
      // Meter fill
      ctx.fillStyle = meterColor;
      ctx.fillRect(this.position.x, this.position.y - 8, (this.energy / this.config.maxEnergy) * barWidth, barHeight);
      
      // "SUPER" text when full
      if (isFull) {
        ctx.fillStyle = 'white';
        ctx.font = 'bold 8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('SUPER', this.position.x + barWidth / 2, this.position.y - 10);
        ctx.textAlign = 'left';
      }
    }

    this.drawAccessories(ctx);
    this.drawWeapon(ctx);
    this.drawEffects(ctx);
    ctx.restore();
  }

  drawAccessories(ctx: CanvasRenderingContext2D) {
    const name = this.config.name;
    const x = this.position.x;
    const y = this.position.y;
    const w = this.width;
    const h = this.height;
    
    // Consistent stroke style
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;

    if (name === 'The Honored One') {
      // Blindfold
      ctx.fillStyle = 'black';
      const eyeAreaY = y + h * 0.3 - 5;
      ctx.beginPath();
      ctx.roundRect(x + w * 0.5 - 20, eyeAreaY, 40, 12, 4);
      ctx.fill();
      ctx.stroke();
    } else if (name === 'King of Curses') {
      // Tattoos - more visible on large head
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const hX = x + w * 0.5;
      const hY = y + h * 0.3;
      // Cheek tattoos
      ctx.moveTo(hX - 25, hY + 10); ctx.lineTo(hX - 15, hY + 20);
      ctx.moveTo(hX + 25, hY + 10); ctx.lineTo(hX + 15, hY + 20);
      // Forehead tattoo
      ctx.moveTo(hX - 10, hY - 30); ctx.lineTo(hX + 10, hY - 30);
      ctx.stroke();
    } else if (name === 'Vessel') {
      // Hoodie - Red collar area
      ctx.fillStyle = '#8B0000';
      ctx.beginPath();
      ctx.roundRect(x + w * 0.5 - 18, y + h * 0.45, 36, 10, 5);
      ctx.fill();
      ctx.stroke();
    } else if (name === 'Shadow Vessel') {
      // Eye-like scar
      ctx.strokeStyle = '#8B0000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5 + 10, y + h * 0.3 - 10);
      ctx.lineTo(x + w * 0.5 + 20, y + h * 0.3);
      ctx.stroke();
    } else if (name === 'Heavenly Restriction') {
      // Burn marks (optional, keeping it subtle)
    } else if (name === 'Cursed Child') {
      // Sword on back
      ctx.fillStyle = '#C0C0C0';
      ctx.save();
      ctx.translate(x + w * 0.5 + (this.facing === 'RIGHT' ? -15 : 15), y + h * 0.6);
      ctx.rotate(this.facing === 'RIGHT' ? Math.PI / 6 : -Math.PI / 6);
      ctx.beginPath();
      ctx.roundRect(-3, -40, 6, 40, 2);
      ctx.fill();
      ctx.stroke();
      // Guard
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(-10, 0, 20, 5);
      ctx.strokeRect(-10, 0, 20, 5);
      ctx.restore();
    } else if (name === 'Canon Guy') {
      // Handled in head/torso
    }
  }

  getState() {
    return {
      position: { ...this.position },
      velocity: { ...this.velocity },
      state: this.state,
      facing: this.facing,
      health: this.health,
      energy: this.energy,
      stateTimer: this.stateTimer,
      hitStun: this.hitStun,
      knockdownTimer: this.knockdownTimer,
      frozenTimer: this.frozenTimer,
      stunTimer: this.stunTimer,
      poisonTimer: this.poisonTimer,
      isShadow: this.isShadow,
      shadowTimer: this.shadowTimer,
      nueCharge: this.nueCharge,
      isChargingNue: this.isChargingNue,
      barrageCount: this.barrageCount,
      bloodDaggersActive: this.bloodDaggersActive,
      bloodRainTimer: this.bloodRainTimer,
      plasmaWaveCharge: this.plasmaWaveCharge,
      lastHitTimer: this.lastHitTimer,
      isConfiscated: this.isConfiscated,
      confiscationTimer: this.confiscationTimer,
      hasExecutionerSword: this.hasExecutionerSword,
      executionerSwordTimer: this.executionerSwordTimer,
      cooldowns: { ...this.cooldowns },
      comboCount: this.comboCount,
      comboTimer: this.comboTimer,
      isBlocking: this.isBlocking,
      canMove: this.canMove
    };
  }

  applyState(state: any) {
    if (!state) return;
    this.position.x = state.position.x;
    this.position.y = state.position.y;
    this.velocity.x = state.velocity.x;
    this.velocity.y = state.velocity.y;
    this.state = state.state;
    this.facing = state.facing;
    this.health = state.health;
    this.energy = state.energy;
    this.stateTimer = state.stateTimer;
    this.hitStun = state.hitStun;
    this.knockdownTimer = state.knockdownTimer;
    this.frozenTimer = state.frozenTimer;
    this.stunTimer = state.stunTimer;
    this.poisonTimer = state.poisonTimer;
    this.isShadow = state.isShadow;
    this.shadowTimer = state.shadowTimer;
    this.nueCharge = state.nueCharge;
    this.isChargingNue = state.isChargingNue;
    this.barrageCount = state.barrageCount;
    this.bloodDaggersActive = state.bloodDaggersActive;
    this.bloodRainTimer = state.bloodRainTimer;
    this.plasmaWaveCharge = state.plasmaWaveCharge;
    this.lastHitTimer = state.lastHitTimer;
    this.isConfiscated = state.isConfiscated;
    this.confiscationTimer = state.confiscationTimer;
    this.hasExecutionerSword = state.hasExecutionerSword;
    this.executionerSwordTimer = state.executionerSwordTimer;
    this.cooldowns = { ...state.cooldowns };
    this.comboCount = state.comboCount;
    this.comboTimer = state.comboTimer;
    this.isBlocking = state.isBlocking;
    this.canMove = state.canMove;
  }
}
