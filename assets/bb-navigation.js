if (!customElements.get('bb-garden-navigation')) {
  customElements.define('bb-garden-navigation', class extends HTMLElement {
    connectedCallback() {
      this.events = new AbortController();
      const { signal } = this.events;
      this.addEventListener('toggle', (e) => {
        if (!e.target.open || !e.target.matches('.bb-nav__group')) return;
        e.target.closest('nav').querySelectorAll('.bb-nav__group[open]').forEach((x) => {
          if (x !== e.target) x.open = false;
        });
      }, { capture: true, signal });
      this.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const current = e.target.closest('details[open]') || this.querySelector('details[open]');
        if (current) {
          current.open = false;
          current.querySelector('summary')?.focus();
        }
      }, { signal });
      document.addEventListener('pointerdown', (e) => {
        if (!this.contains(e.target)) this.querySelectorAll('details[open]').forEach((x) => { x.open = false; });
      }, { signal });
    }
    disconnectedCallback() {
      this.events?.abort();
    }
  });
}
