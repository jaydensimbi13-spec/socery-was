import { useEffect, useRef, useState, useMemo, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Info, X, Zap, Heart, Move as MoveIcon, Users, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Circle, User, Edit, ArrowLeft } from 'lucide-react';
import { io } from 'socket.io-client';
import { audioManager } from './game/AudioManager';
import { GameEngine, GOJO_CONFIG, SUKUNA_CONFIG, VESSEL_CONFIG } from './game/GameEngine';
import { ALL_CHARACTERS } from './game/CharacterPool';
import { GAME_WIDTH, GAME_HEIGHT, KEYS } from './game/constants';
import { CharacterConfig, GameMode } from './game/types';

const TUTORIAL_STEPS = [
  {
    title: "Welcome to jjk battles",
    description: "In this game, you take control of powerful sorcerers. Let's learn the basics.",
    action: "Click Next to start"
  },
  {
    title: "Movement",
    description: "Use the A and D keys to move left and right. Try moving around now.",
    action: "Move left and right"
  },
  {
    title: "Jumping",
    description: "Press W to jump. You can use this to dodge low attacks or close the distance.",
    action: "Press W to jump"
  },
  {
    title: "Blocking",
    description: "Hold S to block. Blocking reduces incoming damage significantly, but you can't move while doing it.",
    action: "Hold S to block"
  },
  {
    title: "Basic Attacks",
    description: "Press 1 to perform a basic attack. These are fast and don't cost energy.",
    action: "Press 1 to attack"
  },
  {
    title: "Special Moves",
    description: "Press 2, 3, 5, or 6 for powerful special moves. These consume energy (the blue bar).",
    action: "Press 2, 3, 5 or 6"
  },
  {
    title: "RCT (Regeneration)",
    description: "If you avoid taking damage for 5 seconds, you'll start regenerating health (RCT). A green aura will appear.",
    action: "Wait for RCT"
  },
  {
    title: "Domain Expansion",
    description: "When your energy bar is full, press 4 to unleash your Domain Expansion—the ultimate technique!",
    action: "Press 4 when ready"
  },
  {
    title: "Ready to Fight",
    description: "You've mastered the basics. Now go out there and show them what it means to be a sorcerer!",
    action: "Finish Tutorial"
  }
];

const DynamicIntroAnimation = ({ type, color }: { type?: string, color: string }) => {
  switch (type) {
    case 'VOID':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0.5, opacity: 0, rotate: 0 }}
              animate={{ 
                scale: [0.5, 2, 4], 
                opacity: [0, 0.3, 0],
                rotate: 360 
              }}
              transition={{ duration: 4, repeat: Infinity, delay: i * 1, ease: "linear" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border-[1px] rounded-full"
              style={{ borderColor: color, boxShadow: `0 0 100px ${color}30` }}
            />
          ))}
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-[120px]"
            style={{ backgroundColor: color }}
          />
        </div>
      );
    case 'SLASH':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -500, y: Math.random() * 1000 - 500, rotate: Math.random() * 360 }}
              animate={{ opacity: [0, 1, 0], x: 500 }}
              transition={{ duration: 0.15, repeat: Infinity, repeatDelay: Math.random() * 1, delay: i * 0.1 }}
              className="absolute top-1/2 left-1/2 w-[1000px] h-[1px] bg-white"
              style={{ boxShadow: `0 0 20px ${color}` }}
            />
          ))}
        </div>
      );
    case 'SHADOW':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: 200, opacity: 0, scaleY: 0 }}
              animate={{ y: -600, opacity: [0, 0.6, 0], scaleY: [0, 1.5, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.1, ease: "easeOut" }}
              className="absolute bottom-0 w-8 h-[400px] origin-bottom"
              style={{ 
                left: `${(i / 20) * 100}%`,
                background: `linear-gradient(to top, #000, ${color})`,
                clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'
              }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
        </div>
      );
    case 'IMPACT':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 3], opacity: [0, 1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.4 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full"
            >
              <div className="absolute inset-0 border-[20px] border-white/20 rounded-full" />
              <div className="absolute inset-0 border-[2px] border-white/40 rounded-full scale-95" />
            </motion.div>
          ))}
        </div>
      );
    case 'FLAMES':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: 0, opacity: 0, x: (Math.random() - 0.5) * 400 }}
              animate={{ y: -800, opacity: [0, 0.8, 0], x: (Math.random() - 0.5) * 600, scale: [1, 2, 0.5] }}
              transition={{ duration: 1.5 + Math.random(), repeat: Infinity, delay: Math.random() * 2 }}
              className="absolute bottom-0 left-1/2 w-12 h-12 rounded-full blur-xl"
              style={{ backgroundColor: i % 2 === 0 ? color : '#FF8C00' }}
            />
          ))}
        </div>
      );
    case 'LIGHTNING':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0, 1, 0] }}
              transition={{ duration: 0.1, repeat: Infinity, repeatDelay: Math.random() * 1 }}
              className="absolute top-0 left-1/2 w-1"
              style={{ height: '100%', backgroundColor: color, boxShadow: `0 0 20px ${color}` }}
            >
               <div className="absolute top-1/2 left-0 w-32 h-1 bg-white blur-sm rotate-45" />
               <div className="absolute top-1/3 left-0 w-32 h-1 bg-white blur-sm -rotate-45" />
            </motion.div>
          ))}
        </div>
      );
    case 'BLOOD':
       return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -100, x: Math.random() * 100 + '%' }}
              animate={{ y: 1000 }}
              transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: i * 0.3 }}
              className="absolute w-2 h-8 rounded-full"
              style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }}
            />
          ))}
          <motion.div 
            animate={{ opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute inset-0 bg-red-950/20 mix-blend-multiply"
          />
        </div>
      );
    case 'NATURE':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
           {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, rotate: 0, x: Math.random() * 100 + '%', y: 1000 }}
              animate={{ scale: [1, 1.5, 0], rotate: 360, y: -200 }}
              transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: i * 0.2 }}
              className="absolute w-6 h-6 flex items-center justify-center"
            >
              <div 
                className="w-full h-full" 
                style={{ 
                  backgroundColor: color, 
                  clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                  boxShadow: `0 0 10px ${color}`
                }} 
              />
            </motion.div>
          ))}
        </div>
      );
    case 'STEEL':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(10)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 1200, opacity: [0, 1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1, delay: i * 0.5 }}
              className="absolute top-1/2 w-48 h-1 bg-zinc-400 blur-[1px]"
              style={{ top: `${(i / 10) * 100}%`, transform: 'rotate(-45deg)', boxShadow: '0 0 20px rgba(255,255,255,0.5)' }}
            />
          ))}
        </div>
      );
    case 'TECH':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]" />
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 0.8, 0], scale: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
              className="absolute w-8 h-8 border border-zinc-500/30 flex items-center justify-center text-[8px] font-mono text-zinc-500"
              style={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%` }}
            >
              {Math.random() > 0.5 ? '0' : '1'}
            </motion.div>
          ))}
        </div>
      );
    case 'ICE':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0, rotate: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0], rotate: 45 }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
              className="absolute w-12 h-12 bg-sky-200/20 backdrop-blur-sm border border-white/30"
              style={{ top: `${Math.random() * 80}%`, left: `${Math.random() * 100}%`, clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
            />
          ))}
          <div className="absolute inset-0 bg-blue-500/5 backdrop-blur-[2px]" />
        </div>
      );
    case 'HEAVENLY':
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: [0, 0.4, 0], scaleX: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
              className="absolute top-0 w-16 h-full bg-gradient-to-b from-white/40 to-transparent"
              style={{ left: `${(i / 8) * 100}%` }}
            />
          ))}
        </div>
      );
    default:
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [-20, -200],
                x: [(Math.random() - 0.5) * 100, (Math.random() - 0.5) * 200],
                opacity: [0, 0.5, 0],
                scale: [0, 1, 0]
              }}
              transition={{ repeat: Infinity, duration: 2 + Math.random(), delay: i * 0.2 }}
              className="absolute top-1/2 left-1/2 w-1 h-1 rounded-full"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      );
  }
};

interface CharacterCardProps {
  config: CharacterConfig;
  idx: number;
  isP1Selected: boolean;
  isP2Selected: boolean;
  isBeingSelected: boolean;
  isFocused: boolean;
  onFocus: () => void;
  onSelect: () => void;
}

const CharacterCard = memo(({ config, idx, isP1Selected, isP2Selected, isBeingSelected, isFocused, onFocus, onSelect }: CharacterCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ 
        opacity: 1, 
        scale: isBeingSelected || isFocused ? 1.05 : 1, 
        y: isFocused ? -5 : 0,
        borderColor: isFocused || isBeingSelected ? config.color : (isP1Selected || isP2Selected ? config.color : 'rgba(255,255,255,0.05)')
      }}
      transition={{ duration: 0.2 }}
      whileHover={{ y: -4 }}
      onMouseEnter={onFocus}
      onClick={onSelect}
      className={`group relative aspect-[3/4] bg-zinc-900/40 border-2 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ${
        isP1Selected || isP2Selected ? 'opacity-40' : ''
      }`}
    >
      {/* Selector Cursor Overlay */}
      {isFocused && (
        <motion.div 
          layoutId="selector-cursor"
          className="absolute inset-0 z-30 pointer-events-none"
          initial={false}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <div className="absolute inset-0 border-4 border-white opacity-40 animate-pulse rounded-2xl" />
          <div className="absolute -top-1 -left-1 w-4 h-4 border-t-4 border-l-4 border-white rounded-tl-lg" />
          <div className="absolute -top-1 -right-1 w-4 h-4 border-t-4 border-r-4 border-white rounded-tr-lg" />
          <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-4 border-l-4 border-white rounded-bl-lg" />
          <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-4 border-r-4 border-white rounded-br-lg" />
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1 bg-white text-black text-[8px] font-black rounded-full shadow-lg whitespace-nowrap"
          >
            PRESS SPACE TO SELECT
          </motion.div>
        </motion.div>
      )}

      {/* Status Glow */}
      <div 
        className="absolute inset-x-0 bottom-0 h-1 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
        style={{ backgroundColor: config.color, boxShadow: `0 0 20px ${config.color}` }}
      />

      {/* Player Indicator */}
      {(isP1Selected || isP2Selected) && (
        <div className="absolute top-2 left-2 z-20 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-lg border border-white/10">
          <span className="text-[8px] font-black text-white">{isP1Selected ? 'P1' : 'P2'}</span>
        </div>
      )}
      
      {/* Big initial inside */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity">
         <span className="text-4xl font-black text-white uppercase italic">{config.name[0]}</span>
      </div>

      {/* Name Label */}
      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black via-black/40 to-transparent">
        <h4 className="text-[10px] font-black text-white truncate uppercase italic">{config.name}</h4>
      </div>
    </motion.div>
  );
});

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const charGridRef = useRef<HTMLDivElement>(null);
  const [gameState, setGameState] = useState<'LOADING' | 'START' | 'MODE_SELECT' | 'CHARACTER_SELECT' | 'PLAYING' | 'GAMEOVER' | 'TUTORIAL' | 'INTRO' | 'MULTIPLAYER_LOBBY'>('LOADING');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);
  const [p1Character, setP1Character] = useState<CharacterConfig>(GOJO_CONFIG);
  const [p2Character, setP2Character] = useState<CharacterConfig>(SUKUNA_CONFIG);
  const [selectingPlayer, setSelectingPlayer] = useState<1 | 2>(1);
  const [introChar, setIntroChar] = useState<CharacterConfig | null>(null);
  const [isNPCMode, setIsNPCMode] = useState(false);
  const [isNetworkMode, setIsNetworkMode] = useState(false);
  const [socket, setSocket] = useState<any>(null);
  const [roomId, setRoomId] = useState('');
  const [playerIndex, setPlayerIndex] = useState(1);
  const [isSearching, setIsSearching] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>('NORMAL');
  const [selectedInfoChar, setSelectedInfoChar] = useState<CharacterConfig | null>(null);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredChar, setHoveredChar] = useState<CharacterConfig | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'JJK' | 'ANIME' | 'SPECIAL'>('ALL');
  const [isSelecting, setIsSelecting] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<{ name: string; wins: number; losses: number; level: number }>({
    name: 'Sorcerer',
    wins: 0,
    losses: 0,
    level: 1
  });
  const [focusedCharIndex, setFocusedCharIndex] = useState(0);
  const [opponentProfile, setOpponentProfile] = useState<{ name: string; wins: number; losses: number; level: number } | null>(null);
  const [showProfileEdit, setShowProfileEdit] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('jjk_profile');
    if (saved) {
      try {
        setUserProfile(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load profile', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('jjk_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024 || 'ontouchstart' in window);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const configs = ALL_CHARACTERS;

  const filteredConfigs = useMemo(() => {
    return configs.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
      if (activeFilter === 'ALL') return matchSearch;
      if (activeFilter === 'JJK') return matchSearch && (c.lore.toLowerCase().includes('sorcerer') || c.lore.toLowerCase().includes('curse'));
      if (activeFilter === 'ANIME') return matchSearch && !c.lore.toLowerCase().includes('sorcerer');
      return matchSearch;
    });
  }, [searchQuery, activeFilter]);

  const winnerConfig = configs.find(c => c.name === winner);

  useEffect(() => {
    if (gameState === 'TUTORIAL' && tutorialStep === 7 && engineRef.current) {
      engineRef.current.p1.energy = engineRef.current.p1.config.maxEnergy;
    }
  }, [tutorialStep, gameState]);

  useEffect(() => {
    if (gameState === 'LOADING') {
      const interval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setGameState('START'), 500);
            return 100;
          }
          return prev + Math.random() * 15;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'PLAYING' || gameState === 'TUTORIAL') {
      audioManager.playStart();
      audioManager.startBattleMusic();
    } else {
      audioManager.stopBattleMusic();
    }
    
    if (gameState === 'GAMEOVER') {
      audioManager.playGameOver();
    }
    
    return () => {
      audioManager.stopBattleMusic();
    };
  }, [gameState]);

  const startTutorial = () => {
    audioManager.playConfirm();
    setP1Character(VESSEL_CONFIG);
    setP2Character(SUKUNA_CONFIG);
    setIsNPCMode(false);
    setIsNetworkMode(false);
    setGameState('TUTORIAL');
    setTutorialStep(0);
  };

  const initGame = (canvas: HTMLCanvasElement | null) => {
    if (!canvas || (gameState !== 'PLAYING' && gameState !== 'TUTORIAL')) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    engineRef.current = new GameEngine(
      ctx, 
      p1Character, 
      p2Character, 
      (winnerName) => {
        if (gameState === 'TUTORIAL') return;
        setWinner(winnerName);
        setGameState('GAMEOVER');

        // Update stats
        if (isNetworkMode) {
          const isP1 = playerIndex === 1;
          const p1Won = winnerName === p1Character.name;
          const p2Won = winnerName === p2Character.name;
          
          if ((isP1 && p1Won) || (!isP1 && p2Won)) {
            setUserProfile(prev => ({ ...prev, wins: prev.wins + 1, level: prev.level + 0.2 }));
          } else if ((isP1 && p2Won) || (!isP1 && p1Won)) {
            setUserProfile(prev => ({ ...prev, losses: prev.losses + 1 }));
          }
        } else if (isNPCMode) {
          if (winnerName === p1Character.name) {
            setUserProfile(prev => ({ ...prev, wins: prev.wins + 1, level: prev.level + 0.1 }));
          } else {
            setUserProfile(prev => ({ ...prev, losses: prev.losses + 1 }));
          }
        }
      }, 
      isNPCMode, 
      gameState === 'TUTORIAL', 
      gameMode,
      isNetworkMode ? { socket, roomId, playerIndex } : undefined
    );

    if (gameState === 'TUTORIAL') {
      engineRef.current.p2.health = 999999; // Make dummy invincible
    }

    let animationFrameId: number;
    const render = () => {
      if (engineRef.current) {
        engineRef.current.update();
        engineRef.current.draw();
      }
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  };

  const canvasCallbackRef = (node: HTMLCanvasElement | null) => {
    if (node) {
      return initGame(node);
    }
  };

  // Keyboard Navigation for Character Selection
  useEffect(() => {
    if (gameState !== 'CHARACTER_SELECT') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      
      // If typing in search bar, don't navigate characters
      if (document.activeElement instanceof HTMLInputElement) {
        if (key === 'escape') (document.activeElement as HTMLInputElement).blur();
        return;
      }

      // Determine columns based on window width (sync with CSS grid)
      let cols = 4;
      if (window.innerWidth >= 1024) cols = 12;
      else if (window.innerWidth >= 768) cols = 8;
      else if (window.innerWidth >= 640) cols = 6;

      if (key === 'arrowleft' || key === 'a') {
        setFocusedCharIndex(prev => {
          const next = prev > 0 ? prev - 1 : filteredConfigs.length - 1;
          return next;
        });
        audioManager.playHover();
      } else if (key === 'arrowright' || key === 'd') {
        setFocusedCharIndex(prev => {
          const next = prev < filteredConfigs.length - 1 ? prev + 1 : 0;
          return next;
        });
        audioManager.playHover();
      } else if (key === 'arrowup' || key === 'w') {
        setFocusedCharIndex(prev => (prev >= cols ? prev - cols : prev));
        audioManager.playHover();
      } else if (key === 'arrowdown' || key === 's') {
        setFocusedCharIndex(prev => (prev + cols < filteredConfigs.length ? prev + cols : prev));
        audioManager.playHover();
      } else if (key === ' ' || key === 'enter') {
        e.preventDefault();
        const config = filteredConfigs[focusedCharIndex];
        if (config && !isSelecting) {
          const isP1Selected = p1Character?.name === config.name;
          const isP2Selected = p2Character?.name === config.name;
          if (!isP1Selected && !isP2Selected) {
            selectCharacter(config);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, focusedCharIndex, isSelecting, p1Character, p2Character, filteredConfigs]);

  // Sync hovered char with focused index for visual feedback
  useEffect(() => {
    if (gameState === 'CHARACTER_SELECT') {
      if (filteredConfigs[focusedCharIndex]) {
        setHoveredChar(filteredConfigs[focusedCharIndex]);
        
        // Scroll into view logic
        const grid = charGridRef.current;
        if (grid) {
          const focusedElement = grid.children[focusedCharIndex] as HTMLElement;
          if (focusedElement) {
            const gridRect = grid.getBoundingClientRect();
            const elRect = focusedElement.getBoundingClientRect();
            
            if (elRect.top < gridRect.top) {
              grid.scrollTop -= (gridRect.top - elRect.top) + 20;
            } else if (elRect.bottom > gridRect.bottom) {
              grid.scrollTop += (elRect.bottom - gridRect.bottom) + 20;
            }
          }
        }
      }
    }
  }, [focusedCharIndex, gameState, filteredConfigs]);

  const startCharacterSelect = (npc: boolean, network: boolean = false) => {
    audioManager.playConfirm();
    setGameState('CHARACTER_SELECT');
    setSelectingPlayer(1);
    setIsNPCMode(npc);
    setIsNetworkMode(network);
    setGameMode('NORMAL');
    setWinner(null);
  };

  const joinMultiplayer = (id: string) => {
    if (!id) return;
    const newSocket = io();
    setSocket(newSocket);
    setIsSearching(true);

    newSocket.emit('join-room', { 
      roomId: id, 
      characterConfig: p1Character,
      profile: userProfile
    });

    newSocket.on('player-assigned', ({ playerIndex }: { playerIndex: number }) => {
      setPlayerIndex(playerIndex);
    });

    newSocket.on('game-start', ({ p1, p2, p1Profile, p2Profile }: { 
      p1: CharacterConfig, 
      p2: CharacterConfig,
      p1Profile: any,
      p2Profile: any
    }) => {
      setP1Character(p1);
      setP2Character(p2);
      setOpponentProfile(playerIndex === 1 ? p2Profile : p1Profile);
      setIsSearching(false);
      setGameState('PLAYING');
    });

    newSocket.on('opponent-disconnected', () => {
      setGameState('GAMEOVER');
      setWinner('Opponent Disconnected');
    });
  };

  const selectMode = (npc: boolean, mode: GameMode = 'NORMAL') => {
    audioManager.playConfirm();
    setIsNPCMode(mode === 'TRAINING' ? true : npc);
    setGameMode(mode);
    setGameState('PLAYING');
  };

  const restartFight = () => {
    audioManager.playConfirm();
    setWinner(null);
    setGameState('PLAYING');
  };

  const goBack = () => {
    audioManager.playCancel();
    if (gameState === 'CHARACTER_SELECT') {
      if (selectingPlayer === 2) {
        setSelectingPlayer(1);
        setP1Character(null);
      } else {
        setGameState('START');
      }
    } else if (gameState === 'MODE_SELECT') {
      setGameState('CHARACTER_SELECT');
      if (isNPCMode) {
        setSelectingPlayer(1);
        setP1Character(null);
        setP2Character(null);
      } else {
        setSelectingPlayer(2);
        setP2Character(null);
      }
    } else if (gameState === 'MULTIPLAYER_LOBBY') {
      setGameState('CHARACTER_SELECT');
      setSelectingPlayer(1);
      setP1Character(null);
    } else {
      setGameState('START');
    }
  };

  const selectCharacter = (config: CharacterConfig) => {
    audioManager.playConfirm();
    setIsSelecting(config.name);
    
    // Brief selection animation delay
    setTimeout(() => {
      setIsSelecting(null);
      setIntroChar(config);
      setGameState('INTRO');
      
      // Play voice
      const utterance = new SpeechSynthesisUtterance(config.introQuote);
      utterance.lang = 'ja-JP';
      window.speechSynthesis.speak(utterance);

      // Wait for intro to finish
      setTimeout(() => {
        setIntroChar(null);
        if (selectingPlayer === 1) {
          setP1Character(config);
          if (isNPCMode) {
            // Randomly select NPC character
            const configs = ALL_CHARACTERS;
            setP2Character(configs[Math.floor(Math.random() * configs.length)]);
            setGameState('MODE_SELECT');
          } else if (isNetworkMode) {
            setGameState('MULTIPLAYER_LOBBY');
          } else {
            setSelectingPlayer(2);
            setGameState('CHARACTER_SELECT');
          }
        } else {
          setP2Character(config);
          setGameState('MODE_SELECT');
        }
      }, 2500);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center font-sans overflow-hidden">
      <AnimatePresence mode="wait">
        {gameState === 'LOADING' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center"
          >
            <div className="w-64 h-1 bg-zinc-800 rounded-full overflow-hidden mb-4">
              <motion.div 
                className="h-full bg-purple-500"
                initial={{ width: 0 }}
                animate={{ width: `${loadingProgress}%` }}
              />
            </div>
            <p className="text-purple-500 font-mono text-xs tracking-widest uppercase animate-pulse">
              Initializing Cursed Energy... {Math.round(loadingProgress)}%
            </p>
          </motion.div>
        )}

        {gameState === 'START' && (
          <motion.div
            key="start"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="text-center z-10"
          >
            <h1 className="text-7xl font-black text-white mb-4 tracking-tighter uppercase italic">
              jjk <span className="text-purple-500">battles</span>
            </h1>
            <p className="text-gray-400 mb-8 text-lg">2D Fighting Game Prototype</p>
            <div className="flex flex-col gap-4 items-center">
              <div className="flex items-center gap-4 mb-4 p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
                  <User size={24} className="text-purple-400" />
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-black uppercase italic">{userProfile.name}</p>
                    <button onClick={() => setShowProfileEdit(true)} className="text-zinc-500 hover:text-white transition-colors">
                      <Edit size={14} />
                    </button>
                  </div>
                  <p className="text-zinc-500 text-[10px] font-mono uppercase">LVL {Math.floor(userProfile.level)} • {userProfile.wins}W {userProfile.losses}L</p>
                </div>
              </div>

              <button
                onMouseEnter={() => audioManager.playHover()}
                onClick={() => startCharacterSelect(true)}
                className="w-64 px-12 py-4 bg-white text-black font-bold text-xl rounded-full hover:bg-purple-500 hover:text-white transition-all transform hover:scale-105 active:scale-95"
              >
                1 PLAYER (VS NPC)
              </button>
              <button
                onMouseEnter={() => audioManager.playHover()}
                onClick={() => startCharacterSelect(false)}
                className="w-64 px-12 py-4 bg-zinc-900 border-2 border-zinc-800 text-white font-bold text-xl rounded-full hover:border-purple-500 transition-all transform hover:scale-105 active:scale-95"
              >
                2 PLAYERS (LOCAL)
              </button>
              <button
                onMouseEnter={() => audioManager.playHover()}
                onClick={() => startCharacterSelect(false, true)}
                className="w-64 px-12 py-4 bg-purple-600 text-white font-bold text-xl rounded-full hover:bg-purple-500 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
              >
                <Users size={24} />
                ONLINE BATTLE
              </button>
              <button
                onMouseEnter={() => audioManager.playHover()}
                onClick={startTutorial}
                className="w-64 px-12 py-3 bg-zinc-900/50 text-zinc-500 font-bold text-sm rounded-full hover:text-zinc-300 transition-all"
              >
                HOW TO PLAY
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'INTRO' && introChar && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black overflow-hidden"
          >
            {/* Unique Character Animation */}
            <DynamicIntroAnimation type={introChar.introType} color={introChar.color} />

            {/* Background Cinematic Effect */}
            <motion.div 
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.4 }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute inset-0 blur-3xl pointer-events-none"
              style={{ background: `radial-gradient(circle at center, ${introChar.color} 0%, transparent 70%)` }}
            />

            <div className="relative z-10 flex flex-col items-center w-full max-w-6xl px-4">
              <div className="flex flex-col lg:flex-row items-center gap-12 w-full">
                {/* Character Portrait Animation */}
                <motion.div
                  initial={{ x: -100, opacity: 0, rotateY: -45 }}
                  animate={{ x: 0, opacity: 1, rotateY: 0 }}
                  transition={{ type: "spring", damping: 12, stiffness: 100 }}
                  className="w-64 h-96 relative group"
                >
                  <div 
                    className="absolute inset-0 rounded-3xl shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden"
                    style={{ 
                      backgroundColor: introChar.color,
                      boxShadow: `0 0 80px ${introChar.color}40`
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-white/10" />
                    <motion.div 
                      animate={{ 
                        y: [0, -20, 0],
                        scale: [1, 1.05, 1]
                      }}
                      transition={{ repeat: Infinity, duration: 4 }}
                      className="w-full h-full opacity-50"
                      style={{ background: `linear-gradient(45deg, transparent, ${introChar.color}, transparent)` }}
                    />
                  </div>
                  
                  {/* Floating Particles */}
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        y: [-20, -100],
                        x: [0, (i - 2) * 20],
                        opacity: [0, 1, 0],
                        scale: [0, 1, 0]
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 2 + Math.random(),
                        delay: i * 0.4
                      }}
                      className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full"
                      style={{ backgroundColor: introChar.color }}
                    />
                  ))}
                </motion.div>

                {/* Character Info & Quote */}
                <div className="flex-1 text-center lg:text-left">
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <span className="text-purple-500 font-mono text-sm uppercase tracking-[0.5em] block mb-2">Fighter Selected</span>
                    <h1 className="text-8xl font-black text-white mb-6 uppercase italic tracking-tighter leading-none">
                      {introChar.name}
                    </h1>
                  </motion.div>

                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="h-1 w-full max-w-md bg-gradient-to-r from-purple-500 to-transparent mb-8 mx-auto lg:mx-0"
                  />

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="mb-12"
                  >
                    <p className="text-3xl font-serif italic text-white/90 leading-relaxed max-w-2xl">
                      "{introChar.introQuote}"
                    </p>
                  </motion.div>

                  {/* Moveset Preview in Intro */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Basic', move: introChar.moveset.basic },
                      { label: 'Uppercut', move: introChar.moveset.uppercut },
                      { label: 'Downslam', move: introChar.moveset.downslam },
                      { label: 'Special', move: introChar.moveset.special }
                    ].map((m, i) => (
                      <motion.div
                        key={m.label}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 1.2 + i * 0.1 }}
                        className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl"
                      >
                        <p className="text-[10px] text-zinc-500 uppercase font-bold mb-1">{m.label}</p>
                        <p className="text-sm font-black text-white uppercase">{m.move.name}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Flash Effect */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ delay: 2.2, duration: 0.3 }}
              className="absolute inset-0 bg-white z-[110] pointer-events-none"
            />
          </motion.div>
        )}

        {gameState === 'MULTIPLAYER_LOBBY' && (
          <motion.div
            key="multiplayer-lobby"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="text-center z-10 p-12 bg-zinc-900/80 backdrop-blur-xl rounded-3xl border border-zinc-800"
          >
            <h2 className="text-4xl font-black text-white mb-4 uppercase italic">
              Online Lobby
            </h2>
            <p className="text-zinc-400 mb-8">Enter a room ID to join or create a battle</p>
            
            <div className="flex flex-col gap-4 items-center">
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="ROOM ID (e.g. BATTLE1)"
                className="w-64 px-6 py-4 bg-black border-2 border-zinc-800 rounded-xl text-white font-bold text-center focus:border-purple-500 outline-none transition-all"
                disabled={isSearching}
              />
              
              <button
                onClick={() => joinMultiplayer(roomId)}
                disabled={isSearching || !roomId}
                className="w-64 px-12 py-4 bg-white text-black font-bold text-xl rounded-full hover:bg-purple-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
              >
                {isSearching ? 'SEARCHING...' : 'JOIN BATTLE'}
              </button>
              
              {isSearching && (
                <div className="mt-4 flex flex-col items-center">
                  <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-2" />
                  <p className="text-purple-500 text-xs font-mono animate-pulse">Waiting for opponent...</p>
                </div>
              )}
              
              <button
                onClick={goBack}
                className="mt-4 text-zinc-500 hover:text-white transition-all"
              >
                CANCEL
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'MODE_SELECT' && (
          <motion.div
            key="mode-select"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative z-10 w-full min-h-screen flex flex-col items-center justify-center p-8"
          >
            {/* Back Button */}
            <div className="absolute top-8 left-8 z-50">
              <button
                onClick={goBack}
                className="px-6 py-3 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 text-zinc-400 font-bold rounded-2xl hover:bg-zinc-800 transition-all flex items-center gap-2 group"
              >
                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                BACK
              </button>
            </div>

            <div className="text-center">
              <h2 className="text-4xl font-black text-white mb-8 uppercase italic">
                Choose Game Mode
              </h2>
            </div>
            <div className="flex flex-col gap-8 justify-center items-center">
              <div className="flex gap-8 justify-center">
                <div className="flex flex-col gap-4">
                  <h3 className="text-zinc-500 font-bold uppercase tracking-widest text-sm">Standard</h3>
                  <button
                    onClick={() => selectMode(isNPCMode, 'NORMAL')}
                    className="px-12 py-8 bg-zinc-900 border-2 border-zinc-800 text-white font-bold text-2xl rounded-2xl hover:border-purple-500 transition-all transform hover:scale-105"
                  >
                    CLASSIC
                  </button>
                </div>

                <div className="flex flex-col gap-4">
                  <h3 className="text-purple-500 font-bold uppercase tracking-widest text-sm">Modifiers</h3>
                  <button
                    onMouseEnter={() => audioManager.playHover()}
                    onClick={() => selectMode(isNPCMode, 'ROULETTE')}
                    className="px-12 py-8 bg-purple-900/20 border-2 border-purple-500/30 text-white font-bold text-2xl rounded-2xl hover:border-purple-500 transition-all transform hover:scale-105 group"
                  >
                    <div className="flex flex-col items-center">
                      <span>BRAIN SWAP</span>
                      <span className="text-xs font-normal text-purple-400 mt-1 opacity-60 group-hover:opacity-100">Random Moves (Shenanigans)</span>
                    </div>
                  </button>
                  <button
                    onMouseEnter={() => audioManager.playHover()}
                    onClick={() => selectMode(isNPCMode, 'INFINITE_ENERGY')}
                    className="px-12 py-8 bg-blue-900/20 border-2 border-blue-500/30 text-white font-bold text-2xl rounded-2xl hover:border-blue-500 transition-all transform hover:scale-105 group"
                  >
                    <div className="flex flex-col items-center">
                      <span>INF CURSED ENERGY</span>
                      <span className="text-xs font-normal text-blue-400 mt-1 opacity-60 group-hover:opacity-100">No Energy Costs</span>
                    </div>
                  </button>
                </div>
              </div>
              
              <div className="flex gap-4">
                <button
                  onMouseEnter={() => audioManager.playHover()}
                  onClick={() => selectMode(isNPCMode, 'TRAINING')}
                  className="px-8 py-4 bg-zinc-900 border-2 border-zinc-800 text-zinc-400 font-bold text-lg rounded-2xl hover:bg-zinc-800 hover:border-green-500 transition-all transform hover:scale-105"
                >
                  TRAINING DUMMY
                </button>
                <button
                  onMouseEnter={() => audioManager.playHover()}
                  onClick={startTutorial}
                  className="px-8 py-4 bg-zinc-900 border-2 border-zinc-800 text-zinc-400 font-bold text-lg rounded-2xl hover:bg-zinc-800 transition-all transform hover:scale-105"
                >
                  HOW TO PLAY
                </button>
                <button
                  onMouseEnter={() => audioManager.playHover()}
                  onClick={() => {
                    audioManager.playCancel();
                    startCharacterSelect(isNPCMode);
                  }}
                  className="px-8 py-4 bg-zinc-900 border-2 border-zinc-800 text-zinc-400 font-bold text-lg rounded-2xl hover:bg-zinc-800 transition-all transform hover:scale-105"
                >
                  BACK
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {gameState === 'CHARACTER_SELECT' && (
          <motion.div
            key="char-select"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 w-full min-h-screen flex flex-col items-center justify-center p-8 bg-black"
          >
            {/* Ambient Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-5 blur-[120px] transition-all duration-700"
                style={{ background: hoveredChar ? `radial-gradient(circle, ${hoveredChar.color} 0%, transparent 70%)` : 'transparent' }}
              />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.05)_0%,transparent_100%)]" />
            </div>

            {/* Back Button */}
            <div className="absolute top-8 left-8 z-50">
              <button
                onClick={goBack}
                className="px-6 py-3 bg-zinc-900/40 backdrop-blur-md border border-white/5 text-zinc-400 font-bold rounded-2xl hover:bg-zinc-800/60 hover:text-white transition-all flex items-center gap-2 group"
              >
                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                BACK
              </button>
            </div>

            {/* Header Section */}
            <div className="mb-12 text-center relative">
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex items-center justify-center gap-4 mb-4"
              >
                <div className="h-[2px] w-12 bg-purple-500/30" />
                <span className="text-sm font-mono text-purple-400 uppercase tracking-[0.5em]">
                  {isNPCMode ? 'VS ENGINE' : `PLAYER ${selectingPlayer} TURN`}
                </span>
                <div className="h-[2px] w-12 bg-purple-500/30" />
              </motion.div>
              <motion.h3 
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-8xl font-black text-white tracking-tighter uppercase italic leading-none"
              >
                ROSTER <span className="text-purple-500">SELECT</span>
              </motion.h3>
            </div>

            {/* Filter & Search Bar */}
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.2 }}
               className="flex flex-wrap items-center justify-center gap-4 mb-10 w-full max-w-4xl"
            >
               <div className="flex bg-zinc-900/50 backdrop-blur-md border border-white/5 p-1 rounded-2xl">
                  {['ALL', 'JJK', 'ANIME'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setActiveFilter(f as any)}
                      className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${
                        activeFilter === f 
                          ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50' 
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
               </div>
               <div className="relative group">
                 <input 
                   type="text"
                   placeholder="SEARCH SORCERER..."
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   className="pl-12 pr-6 py-3 bg-zinc-900/50 backdrop-blur-md border border-white/5 rounded-2xl text-white text-xs font-bold w-64 focus:outline-none focus:border-purple-500/50 transition-all placeholder:text-zinc-600"
                 />
                 <Info className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-purple-500 transition-colors" />
               </div>
            </motion.div>
            
            <div className="flex flex-col lg:flex-row gap-10 items-start justify-center w-full max-w-[1600px] px-4">
              {/* Character Grid */}
              <div 
                ref={charGridRef}
                className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-3 flex-1 overflow-y-auto max-h-[55vh] p-4 bg-zinc-950/20 rounded-[40px] border border-white/5 custom-scrollbar relative"
              >
                {filteredConfigs.map((config, idx) => {
                  const isP1Selected = p1Character?.name === config.name;
                  const isP2Selected = p2Character?.name === config.name;
                  const isBeingSelected = isSelecting === config.name;
                  const isFocused = focusedCharIndex === idx;
                  
                  return (
                    <CharacterCard
                      key={config.name}
                      config={config}
                      idx={idx}
                      isP1Selected={isP1Selected}
                      isP2Selected={isP2Selected}
                      isBeingSelected={isBeingSelected}
                      isFocused={isFocused}
                      onFocus={() => {
                        if (focusedCharIndex !== idx) {
                          audioManager.playHover();
                          setFocusedCharIndex(idx);
                        }
                      }}
                      onSelect={() => !isSelecting && selectCharacter(config)}
                    />
                  );
                })}
              </div>

              {/* Character Focus Panel - Simplified for performance */}
              <div className="w-full lg:w-[500px] h-[650px] relative rounded-[40px] overflow-hidden group shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/10 bg-zinc-950">
                {hoveredChar ? (
                  <div key={hoveredChar.name}>
                     {/* Background Energy */}
                    <div 
                      className="absolute top-[-20%] right-[-20%] w-[140%] h-[140%] opacity-20 blur-[100px] rounded-full"
                      style={{ 
                        background: `radial-gradient(circle, ${hoveredChar.color} 0%, transparent 60%)`,
                        transition: 'background 0.5s ease'
                      }}
                    />

                    {/* Character "Portrait" Placeholder */}
                    <div className="h-2/5 w-full bg-zinc-900 flex items-center justify-center p-12 overflow-hidden relative">
                       <motion.div 
                         animate={{ y: [0, -10, 0] }}
                         transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                         className="w-32 h-64 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,1)] flex items-center justify-center text-6xl font-black text-black italic"
                         style={{ backgroundColor: hoveredChar.color, transform: 'rotate(-5deg)' }}
                       >
                         {hoveredChar.name[0]}
                       </motion.div>
                       
                       <div className="absolute bottom-6 left-8 flex flex-col">
                          <span className="text-[10px] font-mono text-purple-400 tracking-[0.5em] mb-1">TECHNIQUE OVERVIEW</span>
                          <h4 className="text-5xl font-black text-white uppercase italic tracking-tighter leading-none">{hoveredChar.name}</h4>
                       </div>
                    </div>

                    {/* Stats & Lore */}
                    <div className="p-8 space-y-6">
                       <div className="flex gap-4">
                          {[
                            { icon: Heart, val: hoveredChar.maxHealth, label: 'HP', color: 'text-red-500' },
                            { icon: Zap, val: hoveredChar.maxEnergy, label: 'CE', color: 'text-blue-500' },
                            { icon: MoveIcon, val: hoveredChar.speed.toFixed(1), label: 'SPD', color: 'text-green-500' }
                          ].map(({ icon: Icon, val, label, color }) => (
                            <div key={label} className="flex-1 bg-white/5 border border-white/5 p-3 rounded-2xl">
                               <div className="flex items-center gap-2 mb-1">
                                  <Icon className={`w-3 h-3 ${color}`} />
                                  <span className="text-[8px] font-black text-zinc-500 uppercase">{label}</span>
                               </div>
                               <span className="text-lg font-black text-white font-mono">{val}</span>
                            </div>
                          ))}
                       </div>

                       <div className="h-24 overflow-y-auto pr-2 custom-scrollbar">
                         <p className="text-zinc-400 text-xs leading-relaxed font-medium">
                            {hoveredChar.lore}
                         </p>
                       </div>

                       {/* Moves List Highlights */}
                       <div className="space-y-2">
                          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Primary Moves</p>
                          <div className="grid grid-cols-2 gap-2">
                             {[hoveredChar.moveset.basic, hoveredChar.moveset.uppercut, hoveredChar.moveset.downslam, hoveredChar.moveset.special].slice(0, 4).map((move, i) => (
                               <div key={i} className="flex items-center gap-3 p-3 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                                  <div className="w-6 h-6 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center text-[10px] font-black text-purple-400">
                                     {i === 3 ? '4' : i + 1}
                                  </div>
                                  <span className="text-[10px] font-black text-white uppercase truncate">{move?.name}</span>
                               </div>
                             ))}
                          </div>
                       </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-12">
                    <Users size={50} className="text-zinc-800 mb-6 drop-shadow-lg" />
                    <h4 className="text-2xl font-black text-zinc-800 uppercase italic mb-3">Roster</h4>
                    <p className="text-zinc-700 font-mono text-[10px] uppercase tracking-[0.4em]">Select your champion</p>
                  </div>
                )}
              </div>
            </div>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              onMouseEnter={() => audioManager.playHover()}
              onClick={() => {
                audioManager.playCancel();
                setGameState('START');
              }}
              className="mt-12 px-8 py-2 text-zinc-500 hover:text-white font-bold uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              <ChevronLeft size={16} />
              Back to Main Menu
            </motion.button>

            {/* Character Info Overlay */}
            <AnimatePresence>
              {selectedInfoChar && (
                 <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
                  onClick={() => setSelectedInfoChar(null)}
                >
                  <motion.div
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="bg-zinc-900 border-2 border-zinc-800 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Left Side: Visual & Stats */}
                    <div className="w-full md:w-2/5 p-8 flex flex-col items-center justify-center relative overflow-hidden bg-zinc-950">
                      <div 
                        className="absolute inset-0 opacity-10 blur-3xl"
                        style={{ backgroundColor: selectedInfoChar.color }}
                      />
                      
                      <div className="relative z-10 w-32 h-64 mb-8">
                        <div 
                          className="w-full h-full rounded-2xl shadow-2xl"
                          style={{ backgroundColor: selectedInfoChar.color }}
                        />
                      </div>
                      
                      <div className="w-full space-y-4 relative z-10">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-red-500">
                            <Heart size={16} />
                            <span className="text-xs font-bold uppercase">Health</span>
                          </div>
                          <span className="text-white font-mono">{selectedInfoChar.maxHealth}</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500" style={{ width: `${(selectedInfoChar.maxHealth / 120) * 100}%` }} />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-blue-500">
                            <Zap size={16} />
                            <span className="text-xs font-bold uppercase">Energy</span>
                          </div>
                          <span className="text-white font-mono">{selectedInfoChar.maxEnergy}</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: `${(selectedInfoChar.maxEnergy / 120) * 100}%` }} />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-green-500">
                            <MoveIcon size={16} />
                            <span className="text-xs font-bold uppercase">Speed</span>
                          </div>
                          <span className="text-white font-mono">{selectedInfoChar.speed.toFixed(1)}</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500" style={{ width: `${(selectedInfoChar.speed / 1) * 100}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Moves & Info */}
                    <div className="flex-1 p-8 overflow-y-auto pr-2 custom-scrollbar bg-zinc-900">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-5xl font-black text-white uppercase italic tracking-tighter">{selectedInfoChar.name}</h4>
                        <button onClick={() => setSelectedInfoChar(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                          <X size={24} className="text-zinc-500" />
                        </button>
                      </div>
                      <p className="text-purple-500 font-mono text-[10px] uppercase tracking-[0.4em] mb-6">Special Grade Sorcerer</p>
                      
                      <div className="mb-8 p-6 bg-black/40 border border-white/5 rounded-3xl">
                        <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Cursed Technique Origins</h5>
                        <p className="text-zinc-400 text-sm leading-relaxed">{selectedInfoChar.lore}</p>
                      </div>

                      <div className="space-y-4">
                        <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-2">Expansion Abilities</h5>
                        {[
                          { key: '1', move: selectedInfoChar.moveset.basic, type: 'Innate' },
                          { key: '2', move: selectedInfoChar.moveset.uppercut, type: 'Special' },
                          { key: '3', move: selectedInfoChar.moveset.downslam, type: 'Special' },
                          { key: '5', move: selectedInfoChar.moveset.special2, type: 'Special' },
                          { key: '6', move: selectedInfoChar.moveset.special3, type: 'Special' },
                          { key: '4', move: selectedInfoChar.moveset.special, type: 'Domain' }
                        ].filter(item => item.move).map(({ key, move, type }) => (
                          <div key={key} className="p-5 bg-black/20 border border-white/5 rounded-3xl hover:border-purple-500/30 transition-all group">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-zinc-800 flex items-center justify-center text-xs font-black text-white group-hover:bg-purple-600 transition-colors">
                                  {key}
                                </div>
                                <span className="font-black text-white uppercase italic tracking-tight">{move!.name}</span>
                              </div>
                              <span className={`text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                                type === 'Domain' ? 'bg-purple-500/20 text-purple-400' : 'bg-zinc-800 text-zinc-500'
                              }`}>
                                {type}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-400 mb-4">{move!.description}</p>
                            {move!.energyCost > 0 && (
                              <div className="flex items-center gap-1.5">
                                <Zap size={12} className="text-blue-500" />
                                <span className="text-[10px] font-bold text-blue-400 uppercase">{move!.energyCost} Cursed Energy</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {(gameState === 'PLAYING' || gameState === 'TUTORIAL') && (
          <motion.div
            key={gameState}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative flex flex-col items-center"
          >
            <div className="w-full flex justify-between items-center mb-4 px-2">
              <button
                onClick={() => startCharacterSelect(isNPCMode)}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-purple-500 rounded-lg transition-all group"
              >
                <Home size={18} className="group-hover:scale-110 transition-transform" />
                <span className="font-bold uppercase tracking-widest text-xs">Exit {gameState === 'TUTORIAL' ? 'Tutorial' : 'Battle'}</span>
              </button>
              <div className="flex gap-4">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">
                    {isNetworkMode ? (playerIndex === 1 ? userProfile.name : (opponentProfile?.name || 'Opponent')) : 'P1'}
                  </span>
                  <span className="text-sm text-white font-black uppercase italic">{p1Character.name}</span>
                </div>
                <div className="w-px h-8 bg-zinc-800 self-center" />
                <div className="flex flex-col items-start">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">
                    {isNetworkMode ? (playerIndex === 2 ? userProfile.name : (opponentProfile?.name || 'Opponent')) : 'P2'}
                  </span>
                  <span className="text-sm text-white font-black uppercase italic">{p2Character.name}</span>
                </div>
                {isMobile && (
                  <button 
                    onClick={() => setIsMobile(false)}
                    className="ml-4 px-3 py-1 bg-zinc-800 text-[10px] text-zinc-500 rounded-md hover:text-white"
                  >
                    HIDE TOUCH
                  </button>
                )}
              </div>
            </div>
            
            <div className="canvas-container border-4 border-purple-900/50 rounded-lg shadow-2xl shadow-purple-500/20 bg-zinc-900">
              <canvas
                ref={canvasCallbackRef}
                width={GAME_WIDTH}
                height={GAME_HEIGHT}
                className="rounded-sm block"
              />

              {isMobile && (
                <div className="fixed inset-x-0 bottom-0 p-4 flex justify-between items-end pointer-events-none z-50 lg:hidden">
                  {/* D-Pad */}
                  <div className="flex flex-col items-center gap-2 pointer-events-auto">
                    <button 
                      className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center active:bg-white/30 transition-colors"
                      onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.JUMP : KEYS.P2.JUMP, true)}
                      onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.JUMP : KEYS.P2.JUMP, false)}
                      onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.JUMP : KEYS.P2.JUMP, false)}
                    >
                      <ChevronUp size={32} className="text-white" />
                    </button>
                    <div className="flex gap-2">
                      <button 
                        className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center active:bg-white/30 transition-colors"
                        onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.LEFT : KEYS.P2.LEFT, true)}
                        onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.LEFT : KEYS.P2.LEFT, false)}
                        onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.LEFT : KEYS.P2.LEFT, false)}
                      >
                        <ChevronLeft size={32} className="text-white" />
                      </button>
                      <button 
                        className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center active:bg-white/30 transition-colors"
                        onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.BLOCK : KEYS.P2.BLOCK, true)}
                        onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.BLOCK : KEYS.P2.BLOCK, false)}
                        onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.BLOCK : KEYS.P2.BLOCK, false)}
                      >
                        <ChevronDown size={32} className="text-white" />
                      </button>
                      <button 
                        className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center active:bg-white/30 transition-colors"
                        onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.RIGHT : KEYS.P2.RIGHT, true)}
                        onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.RIGHT : KEYS.P2.RIGHT, false)}
                        onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.RIGHT : KEYS.P2.RIGHT, false)}
                      >
                        <ChevronRight size={32} className="text-white" />
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-3 gap-2 pointer-events-auto">
                    <button 
                      className="w-12 h-12 bg-red-500/20 backdrop-blur-md border-2 border-red-500/50 rounded-full flex items-center justify-center active:bg-red-500/50 transition-colors font-black text-white text-xs"
                      onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.ATTACK : KEYS.P2.ATTACK, true)}
                      onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.ATTACK : KEYS.P2.ATTACK, false)}
                      onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.ATTACK : KEYS.P2.ATTACK, false)}
                    >
                      1
                    </button>
                    <button 
                      className="w-12 h-12 bg-blue-500/20 backdrop-blur-md border-2 border-blue-500/50 rounded-full flex items-center justify-center active:bg-blue-500/50 transition-colors font-black text-white text-xs"
                      onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.UPPERCUT : KEYS.P2.UPPERCUT, true)}
                      onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.UPPERCUT : KEYS.P2.UPPERCUT, false)}
                      onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.UPPERCUT : KEYS.P2.UPPERCUT, false)}
                    >
                      2
                    </button>
                    <button 
                      className="w-12 h-12 bg-green-500/20 backdrop-blur-md border-2 border-green-500/50 rounded-full flex items-center justify-center active:bg-green-500/50 transition-colors font-black text-white text-xs"
                      onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.DOWNSLAM : KEYS.P2.DOWNSLAM, true)}
                      onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.DOWNSLAM : KEYS.P2.DOWNSLAM, false)}
                      onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.DOWNSLAM : KEYS.P2.DOWNSLAM, false)}
                    >
                      3
                    </button>
                    <button 
                      className="w-12 h-12 bg-purple-500/20 backdrop-blur-md border-2 border-purple-500/50 rounded-full flex items-center justify-center active:bg-purple-500/50 transition-colors font-black text-white text-xs"
                      onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.SPECIAL_4 : KEYS.P2.SPECIAL_4, true)}
                      onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.SPECIAL_4 : KEYS.P2.SPECIAL_4, false)}
                      onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.SPECIAL_4 : KEYS.P2.SPECIAL_4, false)}
                    >
                      4
                    </button>
                    <button 
                      className="w-12 h-12 bg-yellow-500/20 backdrop-blur-md border-2 border-yellow-500/50 rounded-full flex items-center justify-center active:bg-yellow-500/50 transition-colors font-black text-white text-xs"
                      onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.SPECIAL_2 : KEYS.P2.SPECIAL_2, true)}
                      onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.SPECIAL_2 : KEYS.P2.SPECIAL_2, false)}
                      onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.SPECIAL_2 : KEYS.P2.SPECIAL_2, false)}
                    >
                      5
                    </button>
                    <button 
                      className="w-12 h-12 bg-orange-500/20 backdrop-blur-md border-2 border-orange-500/50 rounded-full flex items-center justify-center active:bg-orange-500/50 transition-colors font-black text-white text-xs"
                      onPointerDown={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.SPECIAL_3 : KEYS.P2.SPECIAL_3, true)}
                      onPointerUp={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.SPECIAL_3 : KEYS.P2.SPECIAL_3, false)}
                      onPointerLeave={() => engineRef.current?.setKeyState(playerIndex === 1 ? KEYS.P1.SPECIAL_3 : KEYS.P2.SPECIAL_3, false)}
                    >
                      6
                    </button>
                  </div>
                </div>
              )}

              {gameState === 'TUTORIAL' && (
                <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none">
                  <motion.div
                    key={tutorialStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-2xl mx-auto text-center pointer-events-auto"
                  >
                    <h3 className="text-purple-500 font-black text-2xl uppercase italic mb-2">
                      {TUTORIAL_STEPS[tutorialStep].title}
                    </h3>
                    <p className="text-zinc-300 mb-6 text-lg">
                      {TUTORIAL_STEPS[tutorialStep].description}
                    </p>
                    <div className="flex gap-4 justify-center">
                      {tutorialStep > 0 && (
                        <button
                          onClick={() => setTutorialStep(tutorialStep - 1)}
                          className="px-6 py-3 bg-zinc-800 text-zinc-400 font-black uppercase italic rounded-xl hover:text-white transition-all"
                        >
                          ← Back
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (tutorialStep < TUTORIAL_STEPS.length - 1) {
                            setTutorialStep(tutorialStep + 1);
                          } else {
                            startCharacterSelect(true);
                          }
                        }}
                        className="px-8 py-3 bg-purple-600 text-white font-black uppercase italic rounded-xl hover:bg-purple-500 transition-all transform hover:scale-105 active:scale-95"
                      >
                        {TUTORIAL_STEPS[tutorialStep].action} →
                      </button>
                      <button
                        onClick={() => startCharacterSelect(true)}
                        className="px-6 py-3 bg-zinc-800/50 text-zinc-600 font-black uppercase italic rounded-xl hover:text-zinc-400 transition-all"
                      >
                        Skip
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {gameState === 'GAMEOVER' && (
          <motion.div
            key="gameover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 flex items-center justify-center z-50 overflow-hidden"
            style={{ background: winnerConfig?.victoryTheme || '#000' }}
          >
            {/* Animated background particles or effects could go here */}
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent animate-pulse" />
            </div>

            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: "spring", damping: 15 }}
              className="relative z-10 text-center px-4 max-w-4xl"
            >
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-2"
              >
                <span className="text-xl font-mono text-white/60 uppercase tracking-[0.5em]">Victory Achieved</span>
              </motion.div>

              <h2 className="text-8xl md:text-9xl font-black text-white mb-4 uppercase italic tracking-tighter leading-none">
                {winner}
              </h2>

              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="h-1 w-full bg-gradient-to-r from-transparent via-white to-transparent mb-8"
              />

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-2xl md:text-3xl font-serif italic text-white/90 mb-12 leading-relaxed"
              >
                "{winnerConfig?.victoryQuote}"
              </motion.p>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
                className="flex gap-6 justify-center"
              >
                <button
                  onClick={restartFight}
                  className="group relative px-12 py-4 bg-purple-600 text-white font-black text-xl rounded-full overflow-hidden transition-all transform hover:scale-105 active:scale-95"
                >
                  <span className="relative z-10 uppercase">Restart Fight</span>
                  <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  <span className="absolute inset-0 flex items-center justify-center text-black opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-black uppercase">Restart Fight</span>
                </button>
                <button
                  onClick={() => startCharacterSelect(isNPCMode)}
                  className="px-8 py-4 bg-transparent border-2 border-white/20 text-white font-bold text-xl rounded-full hover:border-white hover:bg-white/10 transition-all transform hover:scale-105 active:scale-95"
                >
                  REMATCH
                </button>
                <button
                  onClick={() => setGameState('START')}
                  className="px-8 py-4 bg-transparent border-2 border-white/20 text-white font-bold text-xl rounded-full hover:border-white hover:bg-white/10 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                  <Home size={24} />
                  HOME
                </button>
              </motion.div>
            </motion.div>

            {/* Character Specific Visual Accents */}
            {winner === 'The Honored One' && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-purple-500/20 rounded-full animate-[spin_20s_linear_infinite]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-blue-500/10 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
              </div>
            )}
            {winner === 'King of Curses' && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-red-900/40 to-transparent" />
                {[...Array(10)].map((_, i) => (
                  <div 
                    key={i}
                    className="absolute bg-red-500/20"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                      width: '1px',
                      height: `${100 + Math.random() * 200}px`,
                      transform: `rotate(${Math.random() * 360}deg)`,
                      opacity: Math.random() * 0.5
                    }}
                  />
                ))}
              </div>
            )}
            {winner === 'Vessel' && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_#FFD70010_0%,_transparent_70%)]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full flex items-center justify-center">
                   <div className="w-[500px] h-[500px] bg-yellow-500/5 blur-[100px] rounded-full animate-pulse" />
                </div>
              </div>
            )}
            {winner === 'Shadow Vessel' && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute bottom-0 left-0 w-full h-full bg-black/40" />
                <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(45deg,_transparent_45%,_#2F4F4F20_50%,_transparent_55%)] bg-[length:10px_10px]" />
              </div>
            )}
            {winner === 'Blood Manipulator' && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-red-900/20" />
                {[...Array(20)].map((_, i) => (
                  <div 
                    key={i}
                    className="absolute bg-red-600/40 rounded-full blur-[2px]"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${-20 + Math.random() * 120}%`,
                      width: `${2 + Math.random() * 4}px`,
                      height: `${10 + Math.random() * 20}px`,
                      animation: `fall ${1 + Math.random() * 2}s linear infinite`,
                      animationDelay: `${Math.random() * 2}s`
                    }}
                  />
                ))}
                <style>{`
                  @keyframes fall {
                    to { transform: translateY(100vh); }
                  }
                `}</style>
              </div>
            )}
          </motion.div>
        )}

        {showProfileEdit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-white uppercase italic mb-6">Edit Profile</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Display Name</label>
                  <input
                    type="text"
                    value={userProfile.name}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, name: e.target.value.slice(0, 15) }))}
                    className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl text-white font-bold focus:border-purple-500 outline-none transition-all"
                    placeholder="Enter Name"
                  />
                </div>
                <div className="pt-4 flex gap-3">
                  <button
                    onClick={() => setShowProfileEdit(false)}
                    className="flex-1 py-3 bg-purple-600 text-white font-black uppercase italic rounded-xl hover:bg-purple-500 transition-all"
                  >
                    Save Profile
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Decorative background elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-red-900/20 blur-[120px] rounded-full" />
      </div>
    </div>
  );
}

