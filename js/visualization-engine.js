/**
 * Reusable Step-Based Visualization Engine
 * Decouples algorithm/simulation step generation from UI rendering and playback controls.
 */
export class VisualizationEngine {
  constructor({ onRender, onStateChange, speedMs = 450 } = {}) {
    this.steps = [];
    this.currentIndex = -1;
    this.isPlaying = false;
    this.speedMs = speedMs;
    this.timerId = null;
    this.onRender = onRender || (() => {});
    this.onStateChange = onStateChange || (() => {});
  }

  loadSteps(steps = []) {
    this.pause();
    this.steps = Array.isArray(steps) ? steps : [];
    this.currentIndex = this.steps.length > 0 ? 0 : -1;
    this.emitRender();
    this.emitState();
  }

  play() {
    if (this.steps.length === 0) return;
    if (this.currentIndex >= this.steps.length - 1) {
      this.currentIndex = 0;
    }
    this.isPlaying = true;
    this.emitState();
    this.scheduleNext();
  }

  pause() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.emitState();
  }

  toggle() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  scheduleNext() {
    if (!this.isPlaying) return;
    this.timerId = setTimeout(() => {
      if (!this.isPlaying) return;
      if (this.currentIndex < this.steps.length - 1) {
        this.currentIndex += 1;
        this.emitRender();
        this.emitState();
        this.scheduleNext();
      } else {
        this.pause();
      }
    }, this.speedMs);
  }

  stepForward() {
    this.pause();
    if (this.currentIndex < this.steps.length - 1) {
      this.currentIndex += 1;
      this.emitRender();
      this.emitState();
    }
  }

  stepBackward() {
    this.pause();
    if (this.currentIndex > 0) {
      this.currentIndex -= 1;
      this.emitRender();
      this.emitState();
    }
  }

  reset() {
    this.pause();
    this.currentIndex = this.steps.length > 0 ? 0 : -1;
    this.emitRender();
    this.emitState();
  }

  setSpeed(ms) {
    this.speedMs = Math.max(40, Number(ms) || 450);
    this.emitState();
  }

  goTo(index) {
    this.pause();
    if (index >= 0 && index < this.steps.length) {
      this.currentIndex = index;
      this.emitRender();
      this.emitState();
    }
  }

  emitRender() {
    if (this.currentIndex >= 0 && this.currentIndex < this.steps.length) {
      this.onRender(this.steps[this.currentIndex], this.currentIndex, this.steps.length);
    }
  }

  emitState() {
    this.onStateChange({
      isPlaying: this.isPlaying,
      currentIndex: this.currentIndex,
      totalSteps: this.steps.length,
      speedMs: this.speedMs
    });
  }

  destroy() {
    this.pause();
    this.steps = [];
  }
}
