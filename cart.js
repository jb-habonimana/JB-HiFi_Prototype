/**
 * cart.js – JB Hi-Fi Prototype
 * Handles: cart count, Add to Cart toast notification (revised from alert())
 * UED100 Assessment 3 | Jean Bosco Habonimana
 */

(function () {
  'use strict';

  // ── Cart state (session-scoped) ──────────────────────────────
  let cartCount = parseInt(sessionStorage.getItem('jb_cart') || '0', 10);
  let cartItems = JSON.parse(sessionStorage.getItem('jb_cart_items') || '[]');

  function updateCartDisplay() {
    document.querySelectorAll('#cartCount').forEach(el => {
      el.textContent = cartCount;
    });
  }

  // ── Toast notification (replaces alert()) ───────────────────
  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMsg');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.classList.add('show');

    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // ── Add to Cart buttons ──────────────────────────────────────
  function initAddToCart() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', function () {
        const name = this.dataset.name || 'Item';
        const price = this.dataset.price || '';
        const imgEl = this.closest('.product-card').querySelector('.product-img');
        const image = imgEl ? imgEl.getAttribute('src') : '';
        
          cartCount += 1;
          cartItems.push({
            name: name,
            price: price,
            image: image
          });
        

        sessionStorage.setItem('jb_cart', cartCount);
        sessionStorage.setItem('jb_cart_items', JSON.stringify(cartItems));
        updateCartDisplay();

        if (typeof Swal !== 'undefined') {
          Swal.fire({
            title: 'Added to Cart!',
            text: name + ' (' + price + ') added successfully.',
            icon: 'success',
            timer: 2000,
            showConfirmButton: false,
            position: 'top-end',
            toast: true
          });
        } else {
          showToast('\u2713 ' + name + ' (' + price + ') added to cart!');
        }
        // Brief button feedback
        const original = this.innerHTML;
        this.innerHTML = '<i class="bi bi-check-lg me-1"></i>Added!';
        this.disabled = true;
        setTimeout(() => {
          this.innerHTML = original;
          this.disabled = false;
        }, 1800);
      });
    });
  }

  // ── Cart preview popup ──────────────────────────────────────
  function initCartPreview() {
    document.querySelectorAll('.cart-btn').forEach(cart => {
      cart.addEventListener('click', function (e) {
        e.preventDefault();

        const items = JSON.parse(sessionStorage.getItem('jb_cart_items') || '[]');
        const total = items.reduce((sum, item) => {
          const priceNumber = Number(item.price.replace(/[^0-9.]/g, ''));
          return sum + priceNumber;
        }, 0);

        if (items.length === 0) {
          Swal.fire({
            title: 'Your cart is empty',
            text: 'Add a product to view it here.',
            icon: 'info',
            confirmButtonText: 'OK'
          });
          return;
        }

        const list = items
         .map((item, index) => `
            <div class="cart-item">
              <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          
              <div class="cart-item-info">
                <strong>${item.name}</strong>
                <span>${item.price}</span>
              </div>

              <button class="remove-item jb-btn-danger" data-index="${index}">
              <i class="bi bi-trash me-1"></i>Remove 
              </button>
            </div>
          `)
          .join('');

        Swal.fire({
          title: 'Your Cart',
          html: `
            <div class="cart-preview-list">${list}</div>
            <hr>
            <div style="text-align:right; font-weight:bold; font-size:18px;">
              Total: $${total.toLocaleString()}
            </div>
          `,
          icon: 'info',
          showDenyButton: true,
          showCancelButton: true,
          confirmButtonText: 'Checkout',
          denyButtonText: 'Clear Cart',
          cancelButtonText: 'Continue Shopping',
          width: '600px'
        }).then((result) => {
          if (result.isConfirmed) {
            Swal.fire({
              title: 'Checkout',
              text: 'This is a prototype, so checkout is not available.',
              icon: 'info',
              confirmButtonText: 'OK'
            });
          }

          if (result.isDenied) {
            sessionStorage.removeItem('jb_cart');
            sessionStorage.removeItem('jb_cart_items');

            cartCount = 0;
            cartItems = [];

            updateCartDisplay();

            Swal.fire('Cleared!', 'Your cart is now empty.', 'success');
          }
        });

        setTimeout(() => {
          document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', function () {
              const index = Number(this.dataset.index);

              cartItems.splice(index, 1);
              cartCount = cartItems.length;

              sessionStorage.setItem('jb_cart', cartCount);
              sessionStorage.setItem('jb_cart_items', JSON.stringify(cartItems));

              updateCartDisplay();

              Swal.close();
              document.querySelector('.cart-btn').click();
            });
          });
        }, 100);
      });
    });
  }

  
  
  // ── Init ─────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', function () {
    updateCartDisplay();
    initAddToCart();
    initCartPreview();
  });

})();
