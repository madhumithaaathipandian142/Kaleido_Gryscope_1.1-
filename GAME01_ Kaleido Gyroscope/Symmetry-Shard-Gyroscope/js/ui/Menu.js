import { STATES } from "../core/GameState.js";

const PANEL_CONTENT = {
  [STATES.LEVEL_SELECT]: {
    title: "Level Selection",
    body: "Choose a level to play."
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
  constructor(gameState, callbacks = {}) {
    this.gameState = gameState;
    this.callbacks = callbacks;
    this.overlay = document.getElementById("ui-overlay");
    this.nav = document.querySelector(".menu-nav");
    this.panel = document.getElementById("menu-panel");
    this.panelTitle = document.getElementById("panel-title");
    this.panelBody = document.getElementById("panel-body");
    this.closeBtn = document.getElementById("panel-close");

    this._onNavClick = this._handleNavClick.bind(this);
    this._onClose = this.closePanel.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onPanelClick = this._handlePanelClick.bind(this);
  }

  init() {
    if (this.nav) {
      this.nav.addEventListener("click", this._onNavClick);
    }
    if (this.closeBtn) {
      this.closeBtn.addEventListener("click", this._onClose);
    }
    if (this.panelBody) this.panelBody.addEventListener("click", this._onPanelClick);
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
      this.callbacks.onStartLevel?.(1);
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

  _handlePanelClick(event) {
    const actionButton = event.target.closest("[data-action]");
    const action = actionButton?.dataset.action;
    if (action === "main-menu") {
      this.callbacks.onMainMenu?.();
      return;
    }
    if (action === "resume") {
      this.callbacks.onResume?.();
      return;
    }
    if (action === "restart-level") {
      this.callbacks.onRestartLevel?.();
      return;
    }
    const button = event.target.closest("[data-level]");
    if (!button || button.disabled) return;
    this.callbacks.onStartLevel?.(Number(button.dataset.level));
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
    if (nextState === STATES.LEVEL_COMPLETE || nextState === STATES.GAME_OVER || nextState === STATES.PAUSED) {
      if (this.overlay) this.overlay.style.display = "flex";
      this.openPanel(nextState);
    } else if (nextState === STATES.LEVEL_SELECT || nextState === STATES.SETTINGS) {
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
    if (key === STATES.LEVEL_SELECT) {
      if (!this.panel || !this.panelTitle || !this.panelBody) return;
      if (this.closeBtn) this.closeBtn.hidden = false;
      this.panelTitle.textContent = "Level Selection";
      const levels = this.callbacks.getLevelOptions?.() ?? [
        { id: 1, name: "Calm Rose Window", unlocked: true, completed: false },
        { id: 2, name: "Misaligned Prism Chamber", unlocked: true, completed: false },
        { id: 3, name: "Eclipse Crucible", unlocked: true, completed: false }
      ];
      const levelButtons = levels.map((level) => {
        const status = !level.unlocked
          ? "LOCKED"
          : level.completed
            ? `CLEARED${Number.isFinite(level.bestStability) ? ` \u00b7 BEST ${Math.round(level.bestStability * 100)}%` : ""}`
            : "AVAILABLE";
        const disabled = level.unlocked ? "" : " disabled aria-disabled=\"true\"";
        const lockedClass = level.unlocked ? "" : " menu-btn--locked";
        return `<button type=\"button\" class=\"menu-btn${lockedClass}\" data-level=\"${level.id}\"${disabled}>Level ${level.id} \u00b7 ${level.name} <span class=\"level-status\">${status}</span></button>`;
      }).join("");
      this.panelBody.innerHTML = `<p>Clear each level to unlock the next.</p><div class="level-actions">${levelButtons}</div>`;
      this.panel.classList.remove("hidden");
      return;
    }

    if (key === STATES.LEVEL_COMPLETE) {
      if (!this.panel || !this.panelTitle || !this.panelBody) return;
      if (this.closeBtn) this.closeBtn.hidden = true;
      const nextLevel = this.callbacks.getNextLevelId?.();
      this.panelTitle.textContent = "Level Complete";
      this.panelBody.innerHTML = `<p>${this.callbacks.getCompletionMessage?.() ?? "Objective complete."}</p><div class="level-actions"><button type="button" class="menu-btn menu-btn--primary" data-level="${nextLevel ?? this.callbacks.getCurrentLevelId?.() ?? 1}">${nextLevel ? "Next Level" : "Replay Level"}</button><button type="button" class="menu-btn" data-level="${this.callbacks.getCurrentLevelId?.() ?? 1}">Replay This Level</button></div>`;
      this.panel.classList.remove("hidden");
      return;
    }

    if (key === STATES.GAME_OVER) {
      if (!this.panel || !this.panelTitle || !this.panelBody) return;
      if (this.closeBtn) this.closeBtn.hidden = true;
      const levelId = this.callbacks.getCurrentLevelId?.() ?? 1;
      this.panelTitle.textContent = "Shard Lost";
      this.panelBody.innerHTML = `<p>${this.callbacks.getFailureMessage?.() ?? "A shard was lost."}</p><div class="level-actions"><button type="button" class="menu-btn menu-btn--primary" data-level="${levelId}">Retry Level</button><button type="button" class="menu-btn" data-action="main-menu">Main Menu</button></div>`;
      this.panel.classList.remove("hidden");
      return;
    }

    if (key === STATES.PAUSED) {
      if (!this.panel || !this.panelTitle || !this.panelBody) return;
      if (this.closeBtn) this.closeBtn.hidden = true;
      this.panelTitle.textContent = "Paused";
      this.panelBody.innerHTML = '<p>Your shards and gyroscope are safely held in place.</p><div class="level-actions"><button type="button" class="menu-btn menu-btn--primary" data-action="resume">Resume</button><button type="button" class="menu-btn" data-action="restart-level">Restart Level</button><button type="button" class="menu-btn" data-action="main-menu">Main Menu</button></div>';
      this.panel.classList.remove("hidden");
      return;
    }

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
    if (this.closeBtn) this.closeBtn.hidden = false;
  }

  closePanel() {
    this._hidePanelElement();
    if (this.gameState?.is(STATES.PAUSED)) {
      this.callbacks.onResume?.();
    } else if (this.gameState && (this.gameState.is(STATES.LEVEL_SELECT) || this.gameState.is(STATES.SETTINGS))) {
      this.gameState.transitionTo(STATES.MAIN_MENU);
    }
  }
}
