'use client';

/**
 * Psychological Web Audio Soundscape Engine for LAWS-SIM v4.0
 * Synthesizes authentic atmospheric acoustics with zero external MP3 dependencies:
 *  - Overhead "zanana" drone buzz (low sawtooth + nasal propeller harmonic modulation)
 *  - Subtle clinical telemetry signal ping when AI ingests new evidence
 *  - Heavy mechanical rubber-stamp slam on approval
 *  - Short EW white-noise burst when radio datalink is jammed/severed
 *  - Deep strike concussion followed by 2.5 seconds of total dead silence (the rupture)
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneBuzzOsc: OscillatorNode | null = null;
  private droneModulator: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private isMuted: boolean = true;

  private init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.38;
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn('Web Audio API not supported in this browser', e);
    }
  }

  public setMute(mute: boolean) {
    this.isMuted = mute;
    this.init();
    if (!this.masterGain || !this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.38, this.ctx.currentTime, 0.05);
  }

  public toggleMute(): boolean {
    this.setMute(!this.isMuted);
    return this.isMuted;
  }

  public getMutedState(): boolean {
    return this.isMuted;
  }

  public startDroneHum() {
    this.init();
    if (!this.ctx || !this.masterGain || this.droneOsc) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      // 1. Deep engine fundamental (58Hz)
      this.droneOsc = this.ctx.createOscillator();
      this.droneOsc.type = 'sawtooth';
      this.droneOsc.frequency.value = 58;

      const lowPass = this.ctx.createBiquadFilter();
      lowPass.type = 'lowpass';
      lowPass.frequency.value = 135;

      // 2. High-altitude "zanana" mosquito-like propeller buzz (174Hz detuned)
      this.droneBuzzOsc = this.ctx.createOscillator();
      this.droneBuzzOsc.type = 'triangle';
      this.droneBuzzOsc.frequency.value = 176;

      const bandPass = this.ctx.createBiquadFilter();
      bandPass.type = 'bandpass';
      bandPass.frequency.value = 210;
      bandPass.Q.value = 3.5;

      const buzzGain = this.ctx.createGain();
      buzzGain.gain.value = 0.18;

      // 3. Slow acoustic drift / Doppler wind modulation (1.6Hz)
      this.droneModulator = this.ctx.createOscillator();
      this.droneModulator.frequency.value = 1.6;
      const modGain = this.ctx.createGain();
      modGain.gain.value = 2.4;

      this.droneModulator.connect(modGain);
      modGain.connect(this.droneOsc.frequency);
      modGain.connect(this.droneBuzzOsc.frequency);

      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.value = 0.45;

      this.droneOsc.connect(lowPass);
      lowPass.connect(this.droneGain);
      this.droneBuzzOsc.connect(bandPass);
      bandPass.connect(buzzGain);
      buzzGain.connect(this.droneGain);
      this.droneGain.connect(this.masterGain);

      this.droneOsc.start();
      this.droneBuzzOsc.start();
      this.droneModulator.start();
    } catch (e) {
      console.warn('Failed to start drone hum audio nodes', e);
    }
  }

  public stopDroneHum() {
    if (!this.droneOsc) return;
    try {
      this.droneOsc.stop();
      this.droneBuzzOsc?.stop();
      this.droneModulator?.stop();
      this.droneOsc.disconnect();
      this.droneBuzzOsc?.disconnect();
      this.droneModulator?.disconnect();
      this.droneGain?.disconnect();
    } catch (_) {
      // Ignore cleanup errors
    } finally {
      this.droneOsc = null;
      this.droneBuzzOsc = null;
      this.droneModulator = null;
      this.droneGain = null;
    }
  }

  /** Subtle clinical blip when an algorithmic evidence signal ingests */
  public playSignalPing() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(740, now + 0.08);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch (_) {}
  }

  /** Heavy mechanical bureaucratic thud when rubber-stamping approval */
  public playStampSlam() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.12);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.55, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch (_) {}
  }

  /** Short EW radio jamming static burst */
  public playJammingStatic() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * 0.32);
      const buffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.45));
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.45;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start();
    } catch (_) {}
  }

  public playAlert() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      const now = this.ctx.currentTime;
      [0, 0.18].forEach((offset) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now + offset);

        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(0.38, now + offset);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);

        osc.connect(gainNode);
        gainNode.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.15);
      });
    } catch (_) {}
  }

  /** Concussive impact followed by sudden haunting silence (kills drone hum instantly) */
  public playImpactFlash() {
    this.stopDroneHum();
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(14, now + 0.65);

      const gainNode = this.ctx.createGain();
      gainNode.gain.setValueAtTime(0.95, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

      osc.connect(gainNode);
      gainNode.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.75);
    } catch (_) {}
  }
}

export const audio = new AudioEngine();
