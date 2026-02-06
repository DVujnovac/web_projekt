
const API = {
    baseURL: 'api.php',

    async request(action, method = 'GET', data = null) {
        try {
            const options = {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                }
            };

            const token = localStorage.getItem('token');
            const currentUser = localStorage.getItem('currentUser');
            if (token) {
                options.headers['Authorization'] = `Bearer ${token}`;
            }

            if (currentUser) {
                try {
                    const user = JSON.parse(currentUser);
                    if (user.isAdmin) {
                        options.headers['X-Admin'] = 'true';
                    }
                } catch (e) {
                    console.warn('Neuspjelo parsiranje currentUser iz localStorage:', e);
                }
            }

            if (data && method !== 'GET') {
                options.body = JSON.stringify(data);
            }

            let url = `${this.baseURL}?action=${action}`;
            if (method === 'GET' && data) {
                Object.keys(data).forEach(key => {
                    url += `&${key}=${encodeURIComponent(data[key])}`;
                });
            }

            const response = await fetch(url, options);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Greška pri komuniciranju sa serverom');
            }

            return result;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    
    async getProducts() {
        return this.request('getProducts');
    },

    async getProduct(id) {
        return this.request('getProduct', 'GET', { id });
    },

    async addProduct(data) {
        return this.request('addProduct', 'POST', data);
    },

    async updateProduct(id, data) {
        return this.request('updateProduct', 'POST', { ...data, id });
    },

    async deleteProduct(id) {
        return this.request('deleteProduct', 'GET', { id });
    },

    
    async register(email, password, name) {
        return this.request('register', 'POST', { email, password, name });
    },

    async login(email, password) {
        return this.request('login', 'POST', { email, password });
    },

    async logout() {
        return this.request('logout', 'POST');
    },

    async getUsers() {
        return this.request('getUsers');
    },

    async getUserProfile() {
        return this.request('getUserProfile');
    },

    async updateProfile(data) {
        return this.request('updateProfile', 'POST', data);
    },

    async deleteUser(id) {
        return this.request('deleteUser', 'GET', { id });
    },

    async getOrders() {
        return this.request('getOrders');
    },

    async createOrder(orderData) {
        return this.request('createOrder', 'POST', orderData);
    },

    async updateOrderStatus(orderId, status) {
        return this.request('updateOrderStatus', 'POST', { orderId, status });
    },

    async deleteOrder(id) {
        return this.request('deleteOrder', 'GET', { id });
    },

    async getCart(userId = null) {
        return this.request('getCart', 'POST', { user_id: userId });
    },

    async addToCart(productId, quantity, userId = null) {
        return this.request('addToCart', 'POST', { product_id: productId, quantity, user_id: userId });
    },

    async removeFromCart(cartId) {
        return this.request('removeFromCart', 'POST', { id: cartId });
    },

    async updateCartItem(cartId, quantity) {
        return this.request('updateCartItem', 'POST', { id: cartId, quantity });
    },

    async clearCart(userId = null) {
        return this.request('clearCart', 'POST', { user_id: userId });
    }
};
