document.addEventListener('DOMContentLoaded', () => {
  const totalEl = document.querySelector('.total');
  const STORAGE_KEY = 'cartState';

  function parsePrice(text) {
    return Number(text.replace(/[^0-9.-]+/g, '')) || 0;
  }

  function saveState() {
    const state = {};
    document.querySelectorAll('.list-products > .card-body').forEach(wrapper => {
      const id = wrapper.dataset.id;
      if (!id) return;
      const qty = parseInt(wrapper.querySelector('.quantity').textContent, 10) || 0;
      const liked = wrapper.querySelector('.fa-heart').classList.contains('liked');
      state[id] = { qty, liked };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    let state;
    try {
      state = JSON.parse(raw);
    } catch (e) {
      return;
    }

    Object.keys(state).forEach(id => {
      const wrapper = document.querySelector(`.list-products > .card-body[data-id="${id}"]`);
      if (!wrapper) return;
      const { qty, liked } = state[id];
      const qtyEl = wrapper.querySelector('.quantity');
      const heart = wrapper.querySelector('.fa-heart');
      if (qtyEl) qtyEl.textContent = qty;
      if (heart) heart.classList.toggle('liked', !!liked);
      updateMinusState(wrapper);
    });
  }

  function updateTotal() {
    const productWrappers = document.querySelectorAll('.list-products > .card-body');
    let sum = 0;
    productWrappers.forEach((wrapper) => {
      const priceEl = wrapper.querySelector('.unit-price');
      const qtyEl = wrapper.querySelector('.quantity');
      if (!priceEl || !qtyEl) return;
      const price = parsePrice(priceEl.textContent);
      const qty = parseInt(qtyEl.textContent, 10) || 0;
      sum += price * qty;
    });
    totalEl.textContent = ` ${sum} $ `;
  }

  function updateMinusState(wrapper) {
    const qtyEl = wrapper.querySelector('.quantity');
    const minusBtn = wrapper.querySelector('.fa-minus-circle');
    const current = parseInt(qtyEl.textContent, 10) || 0;
    if (minusBtn) {
      minusBtn.classList.toggle('disabled', current <= 0);
    }
  }

  function initProduct(wrapper) {
    const plusBtn = wrapper.querySelector('.fa-plus-circle');
    const minusBtn = wrapper.querySelector('.fa-minus-circle');
    const qtyEl = wrapper.querySelector('.quantity');
    const trashBtn = wrapper.querySelector('.fa-trash-alt');
    const heartBtn = wrapper.querySelector('.fa-heart');

    if (plusBtn) {
      plusBtn.addEventListener('click', () => {
        const current = parseInt(qtyEl.textContent, 10) || 0;
        qtyEl.textContent = current + 1;
        updateMinusState(wrapper);
        updateTotal();
        saveState();
      });
    }

    if (minusBtn) {
      minusBtn.addEventListener('click', () => {
        const current = parseInt(qtyEl.textContent, 10) || 0;
        if (current > 0) {
          qtyEl.textContent = current - 1;
          updateMinusState(wrapper);
          updateTotal();
          saveState();
        }
      });
    }

    if (trashBtn) {
      trashBtn.addEventListener('click', () => {
        wrapper.classList.add('removing');
        const id = wrapper.dataset.id;
        setTimeout(() => {
          wrapper.remove();
          // remove from storage
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            try {
              const state = JSON.parse(raw);
              delete state[id];
              localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            } catch (e) {}
          }
          updateTotal();
        }, 300);
      });
    }

    if (heartBtn) {
      heartBtn.addEventListener('click', () => {
        heartBtn.classList.toggle('liked');
        saveState();
      });
    }

    updateMinusState(wrapper);
  }

  // Initialize existing products
  const wrappers = document.querySelectorAll('.list-products > .card-body');
  wrappers.forEach((w) => initProduct(w));

  // Load state and update total on load
  loadState();
  updateTotal();
});