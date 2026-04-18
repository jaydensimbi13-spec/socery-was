class AudioManager {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number) {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playClick() {
    this.playTone(440, 'sine', 0.1, 0.1);
  }

  playHover() {
    this.playTone(880, 'sine', 0.05, 0.05);
  }

  playConfirm() {
    this.init();
    if (!this.ctx) return;
    
    const now = this.ctx.currentTime;
    this.playTone(523.25, 'square', 0.1, 0.1); // C5
    setTimeout(() => this.playTone(659.25, 'square', 0.2, 0.1), 100); // E5
  }

  playCancel() {
    this.init();
    if (!this.ctx) return;

    this.playTone(392.00, 'sawtooth', 0.1, 0.1); // G4
    setTimeout(() => this.playTone(311.13, 'sawtooth', 0.2, 0.1), 100); // Eb4
  }

  playStart() {
    this.init();
    if (!this.ctx) return;
    
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'triangle', 0.3, 0.1), i * 100);
    });
  }

  playGameOver() {
    this.init();
    if (!this.ctx) return;

    [440, 349.23, 261.63, 196.00].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'sawtooth', 0.5, 0.1), i * 200);
    });
  }

  playBlackFlash() {
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Impact
    this.playTone(60, 'sawtooth', 0.5, 0.3);
    this.playTone(40, 'square', 0.4, 0.2);
    
    // High frequency spark
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2000, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(now + 0.3);
  }

  private battleMusicInterval: any = null;
  private musicGain: GainNode | null = null;

  startBattleMusic() {
    this.init();
    if (!this.ctx) return;
    if (this.battleMusicInterval) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    this.musicGain.connect(this.ctx.destination);

    let step = 0;
    const bassline = [110, 110, 130, 110, 165, 110, 146, 123]; // A2, A2, C3, A2, E3, A2, D3, B2

    this.battleMusicInterval = setInterval(() => {
      if (!this.ctx || !this.musicGain) return;
      
      const freq = bassline[step % bassline.length];
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      g.gain.setValueAtTime(0.05, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
      
      osc.connect(g);
      g.connect(this.musicGain);
      
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);

      // Add a little "snare" every 4 steps
      if (step % 4 === 2) {
        const noise = this.ctx.createBufferSource();
        const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        noise.buffer = buffer;
        
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.03, this.ctx.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
        
        noise.connect(noiseGain);
        noiseGain.connect(this.musicGain);
        noise.start();
      }

      step++;
    }, 200);
  }

  stopBattleMusic() {
    if (this.battleMusicInterval) {
      clearInterval(this.battleMusicInterval);
      this.battleMusicInterval = null;
    }
    if (this.musicGain) {
      this.musicGain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + 0.5);
      setTimeout(() => {
        if (this.musicGain) {
          this.musicGain.disconnect();
          this.musicGain = null;
        }
      }, 500);
    }
  }
}

export const audioManager = new AudioManager();
