export const STATES = Object.freeze({
  MAIN_MENU: "MAIN_MENU",
  LEVEL_SELECT: "LEVEL_SELECT",
  LOADING: "LOADING",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  LEVEL_COMPLETE: "LEVEL_COMPLETE",
  GAME_OVER: "GAME_OVER",
  SETTINGS: "SETTINGS"
});

const VALID_TRANSITIONS = {
  [STATES.MAIN_MENU]: [STATES.LEVEL_SELECT, STATES.LOADING, STATES.PLAYING, STATES.SETTINGS],
  [STATES.LEVEL_SELECT]: [STATES.MAIN_MENU, STATES.LOADING, STATES.PLAYING],
  [STATES.SETTINGS]: [STATES.MAIN_MENU],
  [STATES.LOADING]: [STATES.PLAYING, STATES.MAIN_MENU],
  [STATES.PLAYING]: [STATES.PAUSED, STATES.LEVEL_COMPLETE, STATES.GAME_OVER, STATES.MAIN_MENU],
  [STATES.PAUSED]: [STATES.PLAYING, STATES.MAIN_MENU, STATES.LOADING],
  [STATES.LEVEL_COMPLETE]: [STATES.MAIN_MENU, STATES.LEVEL_SELECT, STATES.LOADING, STATES.PLAYING],
  [STATES.GAME_OVER]: [STATES.MAIN_MENU, STATES.LOADING, STATES.PLAYING]
};

export class GameState {
  constructor(initialState = STATES.MAIN_MENU) {
    this.current = STATES[initialState] ? initialState : STATES.MAIN_MENU;
    this.previous = null;
    this._listeners = new Set();
  }

  is(state) {
    return this.current === state;
  }

  isGameplayActive() {
    return this.current === STATES.PLAYING;
  }

  canTransitionTo(nextState) {
    if (!STATES[nextState] || this.current === nextState) return false;
    const allowed = VALID_TRANSITIONS[this.current] || [];
    return allowed.includes(nextState);
  }

  transitionTo(nextState) {
    if (!this.canTransitionTo(nextState)) {
      return false;
    }
    this.previous = this.current;
    this.current = nextState;
    for (const listener of this._listeners) {
      listener(this.current, this.previous);
    }
    return true;
  }

  onChange(listener) {
    if (typeof listener === "function") {
      this._listeners.add(listener);
    }
    return () => this._listeners.delete(listener);
  }
}
