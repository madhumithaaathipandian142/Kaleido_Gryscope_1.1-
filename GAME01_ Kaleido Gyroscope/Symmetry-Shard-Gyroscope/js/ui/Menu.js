import { STATES } from "../core/GameState.js";

const PANEL_CONTENT = {
  [STATES.LEVEL_SELECT]: {
    title: "Level Selection",
    body: "Level 1: Calm Rose Window (Introductory) — Level 2: Misaligned Prism Chamber (Advanced). Playable levels will unlock in later phases."
  },
  [STATES.SETTINGS]: {
    title: "Settings",
    body: "Audio, visual intensity, and control preferences will be configurable here."
  },
  instructions: {
    title: "Instructions",
    body: "Align the Symmetry-Shard Gyroscope, balance tilting platforms, and never allow identically charged nodes to share the same rail."
  }
};

export class Menu {
  constructor(gameState) {
    this.gameState = gameState;
    this.overlay = document.getElementById("ui-overlay");
    this.nav = document.querySelector(".menu-nav");
    this.panel = document.getElementById("menu-panel");
    this.panelTitle = document.getElementById("panel-title");
    this.panelBody = document.getElementById("panel-body");
    this.closeBtn = document.getElementById("panel-close");

    this._onNavClick = this._handleNavClick.bind(this);
    this._onClose = this.closePanel.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);
  }

  init() {
    if (this.nav) {
      this.nav.addEventListener("click", this._onNavClick);
    }
    if (this.closeBtn) {
      this.closeBtn.addEventListener("click", this._onClose);
    }
    window.addEventListener("keydown", this._onKeyDown);

    if (this.gameState) {
      this.gameState.onChange((nextState) => this._syncWithState(nextState));
    }
  }

  _handleNavClick(event) {
    const btn = event.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === "start" && this.gameState) {
      this.gameState.transitionTo(STATES.LOADING);
      this.gameState.transitionTo(STATES.PLAYING);
      return;
    }

    if (action === "levels" && this.gameState) {
      this.gameState.transitionTo(STATES.LEVEL_SELECT);
      return;
    }

    if (action === "settings" && this.gameState) {
      this.gameState.transitionTo(STATES.SETTINGS);
      return;
    }

    if (action === "instructions") {
      this.openPanel("instructions");
    }
  }

  _handleKeyDown(event) {
    if (event.key === "Escape") {
      if (this.panel && !this.panel.classList.contains("hidden")) {
        this.closePanel();
      } else if (this.gameState && this.gameState.is(STATES.PLAYING)) {
        this.gameState.transitionTo(STATES.PAUSED);
      } else if (this.gameState && this.gameState.is(STATES.PAUSED)) {
        this.gameState.transitionTo(STATES.PLAYING);
      }
    }
  }

  _syncWithState(nextState) {
    if (nextState === STATES.LEVEL_SELECT || nextState === STATES.SETTINGS) {
      this.openPanel(nextState);
    } else if (nextState === STATES.MAIN_MENU) {
      this._hidePanelElement();
      if (this.overlay) this.overlay.style.display = "flex";
    } else if (nextState === STATES.PLAYING || nextState === STATES.LOADING) {
      this._hidePanelElement();
      if (this.overlay) this.overlay.style.display = "none";
    }
  }

  openPanel(key) {
    const content = PANEL_CONTENT[key];
    if (!content || !this.panel || !this.panelTitle || !this.panelBody) return;

    this.panelTitle.textContent = content.title;
    this.panelBody.textContent = content.body;
    this.panel.classList.remove("hidden");
  }

  _hidePanelElement() {
    if (this.panel) {
      this.panel.classList.add("hidden");
    }
  }

  closePanel() {
    this._hidePanelElement();
    if (this.gameState && (this.gameState.is(STATES.LEVEL_SELECT) || this.gameState.is(STATES.SETTINGS))) {
      this.gameState.transitionTo(STATES.MAIN_MENU);
    }
  }
}
