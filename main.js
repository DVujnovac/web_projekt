// Simple state management for the app
const app = {
    cart: [],
    currentPage: 'home',

    // Initialize the app
    async init() {
        // Prvo inicijalizuj AUTH da bi se učitao currentUser iz localStorage
        if (typeof AUTH !== 'undefined') {
            AUTH.init();
        }
        await this.loadCart();
        this.setupEventListeners();
        await this.renderProducts();
    },

    // Setup navigation and event listeners
    setupEventListeners() {
        // Navigation links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageId = link.getAttribute('href').substring(1);
                this.showPage(pageId);
            });
        });
    },

    // Show a specific page and hide others
    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
            page.style.display = 'none';
        });

        // Show the selected page
        const page = document.getElementById(pageId);
        if (page) {
            page.classList.add('active');
            page.style.display = 'block';
        }

        // Update current page
        this.currentPage = pageId;

        // If showing cart, render cart items
        if (pageId === 'cart') {
            this.renderCart();
        }

        // If showing checkout, render checkout form
        if (pageId === 'checkout') {
            this.renderCheckout();
        }
    },

    // Render product list
    async renderProducts() {
        try {
            const products = await API.getProducts();
            const productGrid = document.getElementById('product-grid');
            productGrid.innerHTML = '';

            if (!products || products.length === 0) {
                productGrid.innerHTML = '<p style="text-align: center; color: #666; font-size: 1.2rem;">Nema dostupnih proizvoda.</p>';
                return;
            }

            products.forEach(gpu => {
                const productCard = this.createProductCard(gpu);
                productGrid.appendChild(productCard);
            });
        } catch (error) {
            console.error('Error loading products:', error);
            const productGrid = document.getElementById('product-grid');
            productGrid.innerHTML = '<p style="text-align: center; color: #f00; font-size: 1.2rem;">Greška pri učitavanju proizvoda.</p>';
        }
    },

    // Create a product card element
    createProductCard(gpu) {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        // Dodaj out-of-stock klasu ako nema stanja
        if (gpu.stock === 0) {
            card.classList.add('out-of-stock');
        }

        card.innerHTML = `
            <img src="${gpu.image_url}" alt="${gpu.name}" class="product-image" />
            ${gpu.stock === 0 ? '<div class="out-of-stock-badge">Out of Stock</div>' : ''}
            <div class="product-info">
                <h3>${gpu.name}</h3>
                <p class="brand">${gpu.brand}</p>
                <div class="specs">
                    <span>${gpu.vram}GB VRAM</span>
                    <span>${gpu.cuda_cores} CUDA Cores</span>
                    <span>${gpu.power_consumption}W</span>
                </div>
                <p class="price">$${Number(gpu.price).toFixed(2)}</p>
                ${gpu.stock > 0 ? `<p class="stock-info">In stock: ${gpu.stock}</p>` : '<p class="stock-info out">Not available</p>'}
                <div class="actions" id="actions-${gpu.id}"></div>
            </div>
        `;

        const actionsDiv = card.querySelector(`#actions-${gpu.id}`);
        
        // Dodaj kontrole samo ako ima stock-a
        if (gpu.stock > 0) {
            const quantityInput = document.createElement('input');
            quantityInput.type = 'number';
            quantityInput.min = '1';
            quantityInput.max = gpu.stock;
            quantityInput.value = 1;
            quantityInput.className = 'quantity-input';

            const addToCartBtn = document.createElement('button');
            addToCartBtn.className = 'add-to-cart-btn';
            
            // Provjeri je li korisnik prijavljen
            let isLoggedIn = false;
            if (typeof AUTH !== 'undefined' && AUTH && AUTH.currentUser) {
                isLoggedIn = true;
            }
            
            addToCartBtn.disabled = !isLoggedIn;
            
            if (!isLoggedIn) {
                addToCartBtn.textContent = 'Login to Buy';
            } else {
                addToCartBtn.textContent = 'Add to Cart';
            }

            addToCartBtn.addEventListener('click', () => {
                if (!isLoggedIn) {
                    alert('Morate biti prijavljeni kako bi dodali proizvode u košaricu');
                    return;
                }
                const quantity = Math.min(gpu.stock, Math.max(1, parseInt(quantityInput.value) || 1));
                this.addToCart(gpu, quantity);
                quantityInput.value = 1;
            });

            quantityInput.addEventListener('change', (e) => {
                const max = gpu.stock;
                const val = Math.min(max, Math.max(1, parseInt(e.target.value) || 1));
                quantityInput.value = val;
            });
            
            actionsDiv.appendChild(quantityInput);
            actionsDiv.appendChild(addToCartBtn);
        }

        return card;
    },

    // Add item to cart (now uses API)
    async addToCart(product, quantity) {
        try {
            const userId = AUTH.currentUser ? AUTH.currentUser.id : null;
            await API.addToCart(product.id, quantity, userId);
            await this.loadCart();
            this.updateCartBadge();
            alert(`Added ${quantity} × ${product.name} to cart!`);
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert('Greška pri dodavanju u košaricu');
        }
    },

    // Remove item from cart (now uses API)
    async removeFromCart(cartId) {
        try {
            await API.removeFromCart(cartId);
            await this.loadCart();
            this.updateCartBadge();
            this.renderCart();
        } catch (error) {
            console.error('Error removing from cart:', error);
            alert('Greška pri brisanju iz košarice');
        }
    },

    // Render cart page
    renderCart() {
        const cartContent = document.getElementById('cart-content');

        if (this.cart.length === 0) {
            cartContent.innerHTML = `
                <div class="empty-cart">
                    <p>Your cart is empty</p>
                    <a href="#home" class="nav-link">Continue Shopping</a>
                </div>
            `;
            return;
        }

        let totalPrice = 0;
        let tableHTML = `
            <table class="cart-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Subtotal</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
        `;

        this.cart.forEach(item => {
            const quantity = parseInt(item.quantity) || 0;
            const price = Number(item.product.price) || 0;
            const subtotal = price * quantity;
            totalPrice += subtotal;

            tableHTML += `
                <tr>
                    <td class="cart-item-name">${item.product.name}</td>
                    <td>$${price.toFixed(2)}</td>
                    <td>
                        <input type="number" min="1" value="${quantity}" class="quantity-input" data-cart-id="${item.id}" />
                    </td>
                    <td>$${subtotal.toFixed(2)}</td>
                    <td><button class="remove-btn" data-cart-id="${item.id}">Remove</button></td>
                </tr>
            `;
        });

        tableHTML += `
                </tbody>
            </table>
            <div class="cart-summary">
                <div class="summary-row">
                    <span>Subtotal:</span>
                    <span>$${Number(totalPrice).toFixed(2)}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping:</span>
                    <span>$0.00</span>
                </div>
                <div class="summary-row total">
                    <span>Total:</span>
                    <span>$${Number(totalPrice).toFixed(2)}</span>
                </div>
                <button class="checkout-btn">Proceed to Checkout</button>
            </div>
        `;

        cartContent.innerHTML = tableHTML;

        // Setup event listeners for cart items
        cartContent.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cartId = e.target.getAttribute('data-cart-id');
                this.removeFromCart(cartId);
            });
        });

        cartContent.querySelectorAll('input[data-cart-id]').forEach(input => {
            input.addEventListener('change', (e) => {
                const cartId = e.target.getAttribute('data-cart-id');
                const quantity = Math.max(1, parseInt(e.target.value) || 1);
                this.updateCartItemQuantity(cartId, quantity);
            });
        });

        cartContent.querySelector('.checkout-btn').addEventListener('click', () => {
            // Go to checkout page
            this.showPage('checkout');
        });
    },

    // Render checkout page and setup form
    renderCheckout() {
        const checkoutForm = document.getElementById('checkout-form');
        const errorDiv = document.getElementById('checkout-error');

        // Prefill user data if logged in
        if (typeof AUTH !== 'undefined' && AUTH.currentUser) {
            document.getElementById('checkout-name').value = AUTH.currentUser.name || '';
            document.getElementById('checkout-email').value = AUTH.currentUser.email || '';
        } else {
            document.getElementById('checkout-name').value = '';
            document.getElementById('checkout-email').value = '';
        }

        // Clear old handlers by recreating submit handler
        checkoutForm.onsubmit = null;
        
        checkoutForm.onsubmit = async (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            errorDiv.style.display = 'none';

            if (this.cart.length === 0) {
                errorDiv.textContent = 'Košarica je prazna.';
                errorDiv.style.display = 'block';
                return;
            }

            const formData = new FormData(checkoutForm);
            const name = formData.get('name');
            const email = formData.get('email');
            const shipping_address = formData.get('shipping_address');

            // Build order payload
            const items = this.cart.map(item => ({
                product_id: item.product.id,
                product_name: item.product.name,
                quantity: parseInt(item.quantity) || 1,
                price: parseFloat(item.product.price) || 0
            }));

            const totalAmount = items.reduce((s, it) => s + (it.price * it.quantity), 0);

            try {
                const userId = (typeof AUTH !== 'undefined' && AUTH.currentUser) ? AUTH.currentUser.id : null;

                const payload = {
                    user_id: userId,
                    total_amount: totalAmount,
                    customer_name: name,
                    customer_email: email,
                    shipping_address: shipping_address,
                    items: items
                };

                const res = await API.createOrder(payload);
                
                if (res && res.success) {
                    // Clear server cart for user
                    try {
                        if (userId) await API.clearCart(userId);
                    } catch (e) {
                        console.warn('Failed to clear cart after order:', e);
                    }

                    await this.loadCart();
                    
                    // Osvježi prikaz proizvoda da prikaže ažurirani stock
                    await this.renderProducts();
                    
                    // Store last order details for confirmation page
                    this.lastOrder = {
                        id: res.id || null,
                        total: totalAmount,
                        items: items,
                        customer_name: name,
                        customer_email: email
                    };

                    this.showPage('order-confirmation');
                    this.renderOrderConfirmation();
                } else {
                    throw new Error(res.message || 'Neuspjelo kreiranje narudžbe');
                }
            } catch (err) {
                console.error('Checkout error:', err);
                errorDiv.textContent = err.message || 'Greška pri slanju narudžbe';
                errorDiv.style.display = 'block';
            }
        };
    },

    // Render order confirmation page
    renderOrderConfirmation() {
        const msg = document.getElementById('confirmation-message');
        const details = document.getElementById('confirmation-details');

        if (!this.lastOrder) {
            msg.textContent = 'Nema podataka o narudžbi.';
            details.innerHTML = '';
            return;
        }

        msg.textContent = `Hvala! Vaša narudžba je primljena. Broj narudžbe: ${this.lastOrder.id || '—'}`;

        let html = `
            <h4>Podaci o kupcu</h4>
            <p><strong>Ime:</strong> ${this.lastOrder.customer_name}</p>
            <p><strong>Email:</strong> ${this.lastOrder.customer_email}</p>
            <h4>Stavke</h4>
            <table class="cart-table">
                <thead>
                    <tr><th>Proizvod</th><th>Količina</th><th>Cijena</th></tr>
                </thead>
                <tbody>
        `;

        this.lastOrder.items.forEach(it => {
            html += `<tr><td>${it.product_name}</td><td>${it.quantity}</td><td>$${Number(it.price).toFixed(2)}</td></tr>`;
        });

        html += `
                </tbody>
            </table>
            <div class="summary-row total"><span>Ukupno:</span><span>$${Number(this.lastOrder.total).toFixed(2)}</span></div>
        `;

        details.innerHTML = html;
    },

    // Update item quantity in cart (now uses API)
    async updateCartItemQuantity(cartId, quantity) {
        try {
            await API.updateCartItem(cartId, quantity);
            await this.loadCart();
            this.updateCartBadge();
            this.renderCart();
        } catch (error) {
            console.error('Error updating cart item:', error);
            alert('Greška pri ažuriranju stavke');
        }
    },

    // Update cart badge
    updateCartBadge() {
        const badge = document.getElementById('cart-badge');
        const totalItems = this.cart.reduce((sum, item) => sum + parseInt(item.quantity) || 0, 0);

        if (totalItems > 0) {
            badge.textContent = totalItems;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }
    },

    // Load cart from server
    async loadCart() {
        try {
            // Čekaj da AUTH bude inicijaliziran ako je potrebno
            let userId = null;
            if (typeof AUTH !== 'undefined' && AUTH.currentUser) {
                userId = AUTH.currentUser.id;
            }
            this.cart = await API.getCart(userId);
            this.updateCartBadge();
        } catch (error) {
            console.error('Error loading cart:', error);
            this.cart = [];
            this.updateCartBadge();
        }
    },
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
