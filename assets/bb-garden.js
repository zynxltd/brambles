if (!customElements.get('bb-sticky-buy')) {
  customElements.define('bb-sticky-buy', class extends HTMLElement {
    connectedCallback() {
      const product = this.closest('product-info');
      if (!product || !('IntersectionObserver' in window)) return;
      const primary = product.querySelector('.product-form__submit');
      const sticky = this.querySelector('button');
      if (!primary || !sticky) return;
      const refresh = () => {
        const label = primary.querySelector('span')?.textContent.trim();
        sticky.textContent = label || 'Add to basket';
        sticky.disabled = primary.hasAttribute('disabled') || primary.getAttribute('aria-disabled') === 'true';
      };
      const updateVisibility = () => {
        const { bottom, top } = primary.getBoundingClientRect();
        if (bottom >= 0 && this.contains(document.activeElement)) return;
        this.hidden = bottom >= 0 && top < window.innerHeight;
      };
      this.observer = new IntersectionObserver(updateVisibility);
      this.observer.observe(primary);
      this.mutations = new MutationObserver(refresh);
      this.mutations.observe(primary, {attributes: true, attributeFilter: ['disabled', 'aria-disabled'], childList: true, subtree: true, characterData: true});
      this.events = new AbortController();
      this.addEventListener('focusout', () => requestAnimationFrame(updateVisibility), {signal:this.events.signal});
      sticky.addEventListener('click', () => primary.click(), {signal:this.events.signal});
      refresh();
      updateVisibility();
    }
    disconnectedCallback() {
      this.observer?.disconnect();
      this.mutations?.disconnect();
      this.events?.abort();
    }
  });
}

if (!customElements.get('bb-discount')) {
  customElements.define('bb-discount', class extends HTMLElement {
    connectedCallback() {
      const disclosure = this.querySelector('details');
      const form = this.querySelector('form');
      if (!disclosure || !form) return;
      this.events = new AbortController();
      disclosure.hidden = false;
      form.addEventListener('submit', (event) => this.applyCode(event, form), {signal: this.events.signal});
    }
    disconnectedCallback() { this.events?.abort(); }
    async applyCode(event, form) {
      event.preventDefault();
      const input = form.elements.discount;
      const submit = form.querySelector('button');
      const status = form.querySelector('[role="status"]');
      const code = input.value.trim();
      if (!code || code.includes(',')) {
        status.textContent = 'Enter one discount code without a comma.';
        input.focus();
        return;
      }
      if (submit.disabled) return;
      submit.disabled = true;
      status.textContent = 'Checking your code…';
      try {
        const res = await fetch(this.dataset.url, {
          method: 'POST', headers: {'Content-Type':'application/json','Accept':'application/json'},
          body: JSON.stringify({discount:code})
        });
        const cart = await res.json();
        if (!res.ok) {
          status.textContent = 'Shopify could not apply that code. Check the code or try it at checkout.';
          return;
        }
        const applied = Array.isArray(cart.discount_codes)
          ? cart.discount_codes.find((item) => item.code?.toLowerCase() === code.toLowerCase())
          : undefined;
        const applications = [
          ...(cart.cart_level_discount_applications || []),
          ...(cart.items || []).flatMap((item) => (item.line_level_discount_allocations || []).map((a) => a.discount_application))
        ];
        const confirmed = applied?.applicable === true || applications.some((a) => a?.title?.toLowerCase() === code.toLowerCase() && a.type === 'discount_code');
        if (applied && applied.applicable === false) {
          status.textContent = 'This code does not apply to this basket. Check the offer terms or enter a different code.';
        } else if (!confirmed) {
          status.textContent = 'Shopify did not confirm a basket discount for this code. Check the offer terms. Delivery discounts may appear only at checkout.';
        } else {
          status.textContent = 'Code applied. Opening your updated basket…';
          window.location.assign(this.dataset.cart);
          return;
        }
        const refresh = document.createElement('a');
        refresh.href = this.dataset.cart;
        refresh.textContent = ' View updated basket';
        status.append(refresh);
      } catch {
        status.textContent = 'The code could not be checked. Try again or enter it at checkout.';
      } finally {
        submit.disabled = false;
      }
    }
  });
}
