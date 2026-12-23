const PANEL_CONTENT = {
  start: {
    title: "Start Game",
    body: "Gameplay mechanics will be enabled in upcoming phases. The stained-glass gyroscope chamber is ready."
  },
  levels: {
    title: "Level Selection",
    body: "Level 1: Calm Rose Window (Introductory) — Level 2: Misaligned Prism Chamber (Advanced). Playable levels will unlock in later phases."
  },
  settings: {
    title: "Settings",
    body: "Audio, visual intensity, and control preferences will be configurable here."
  },
  instructions: {
    title: "Instructions",
    body: "Align the Symmetry-Shard Gyroscope, balance tilting platforms, and never allow identically charged nodes to share the same rail."
  }
};

export class Menu {
  constructor() {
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
  }

  _handleNavClick(event) {
    const btn = event.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    this.openPanel(action);
  }

  _handleKeyDown(event) {
    if (event.key === "Escape" && this.panel && !this.panel.classList.contains("hidden")) {
      this.closePanel();
    }
  }

  openPanel(action) {
    const content = PANEL_CONTENT[action];
    if (!content || !this.panel || !this.panelTitle || !this.panelBody) return;

    this.panelTitle.textContent = content.title;
    this.panelBody.textContent = content.body;
    this.panel.classList.remove("hidden");
  }

  closePanel() {
    if (this.panel) {
      this.panel.classList.add("hidden");
    }
  }
}
