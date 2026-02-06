

const ADMIN = {
    currentTab: 'products',

    init() {
        this.setupTabListeners();
        this.loadTabContent('products');
    },


    setupTabListeners() {
        const tabs = document.querySelectorAll('.admin-tab-btn');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                const tabName = tab.dataset.tab;
                this.switchTab(tabName);
            });
        });
    },


    switchTab(tabName) {
        this.currentTab = tabName;

        
        document.querySelectorAll('.admin-tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        document.querySelectorAll('.admin-tab-panel').forEach(panel => {
            panel.style.display = 'none';
        });
        document.getElementById(`${tabName}-panel`).style.display = 'block';

        this.loadTabContent(tabName);
    },

    async loadTabContent(tabName) {
        try {
            switch(tabName) {
                case 'products':
                    await this.loadProducts();
                    break;
                case 'users':
                    await this.loadUsers();
                    break;
                case 'orders':
                    await this.loadOrders();
                    break;
            }
        } catch (error) {
            console.error(`Error loading ${tabName}:`, error);
            this.showError(`Greška pri učitavanju ${tabName}`);
        }
    },

    async loadProducts() {
        const container = document.getElementById('products-content');
        container.innerHTML = '<p>Učitavanje...</p>';

        try {
            const products = await API.getProducts();
            
            let html = `
                <div class="admin-section">
                    <h3>Upravljanje Proizvodima</h3>
                    <button class="btn btn-primary" onclick="ADMIN.showAddProductForm()">+ Dodaj Novi Proizvod</button>
                    <div id="add-product-form-container"></div>
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Naziv</th>
                                <th>Marka</th>
                                <th>VRAM</th>
                                <th>Cijena</th>
                                <th>Zaliha</th>
                                <th>Akcije</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            if (!products || products.length === 0) {
                html += '<tr><td colspan="7">Nema proizvoda</td></tr>';
            } else {
                products.forEach(product => {
                    html += `
                        <tr>
                            <td>${product.id}</td>
                            <td>${product.name}</td>
                            <td>${product.brand}</td>
                            <td>${product.vram} GB</td>
                            <td>€${product.price}</td>
                            <td>${product.stock}</td>
                            <td>
                                <button class="btn-small btn-edit" onclick="ADMIN.editProduct(${product.id})">Uredi</button>
                                <button class="btn-small btn-delete" onclick="ADMIN.deleteProduct(${product.id})">Obriši</button>
                            </td>
                        </tr>
                    `;
                });
            }

            html += `
                        </tbody>
                    </table>
                </div>
            `;

            container.innerHTML = html;
        } catch (error) {
            container.innerHTML = `<p class="error">Greška pri učitavanju proizvoda: ${error.message}</p>`;
        }
    },

    
    showAddProductForm() {
        const container = document.getElementById('add-product-form-container');
        const form = `
            <form id="product-form" class="admin-form" onsubmit="ADMIN.handleAddProduct(event)">
                <h4>Dodaj Novi Proizvod</h4>
                <input type="text" name="name" placeholder="Naziv" required>
                <input type="text" name="brand" placeholder="Marka" required>
                <input type="number" name="vram" placeholder="VRAM (GB)" required>
                <input type="text" name="memory_type" placeholder="Tip Memorije" required>
                <input type="number" name="clock_speed" placeholder="Radni takt (MHz)" required>
                <input type="number" name="cuda_cores" placeholder="CUDA Jezgre" required>
                <input type="number" name="power_consumption" placeholder="Potrošnja Energije (W)" required>
                <input type="number" name="price" placeholder="Cijena (€)" step="0.01" required>
                <input type="number" name="stock" placeholder="Zaliha" required>
                <input type="text" name="image_url" placeholder="URL Slike">
                <textarea name="description" placeholder="Opis" rows="3"></textarea>
                <button type="submit" class="btn btn-primary">Dodaj Proizvod</button>
                <button type="button" class="btn btn-secondary" onclick="document.getElementById('product-form').remove()">Otkaži</button>
            </form>
        `;
        container.innerHTML = form;
    },

   
    async handleAddProduct(event) {
        event.preventDefault();
        const formData = new FormData(event.target);
        const productData = Object.fromEntries(formData);

        try {
            const result = await API.addProduct(productData);
            if (result.success || result.id) {
                alert('Proizvod je dodan!');
                document.getElementById('product-form').remove();
                await this.loadProducts();
                // Osvježi glavni prikaz proizvoda
                if (typeof app !== 'undefined' && app.renderProducts) {
                    await app.renderProducts();
                }
            } else {
                alert('Greška: ' + (result.message || 'Nije moguće dodati proizvod'));
            }
        } catch (error) {
            alert('Greška pri dodavanju: ' + error.message);
        }
    },

    
    async editProduct(productId) {
        try {
            const product = await API.getProduct(productId);

            const container = document.getElementById('add-product-form-container');
            const form = `
            <form id="product-edit-form" class="admin-form" onsubmit="ADMIN.handleUpdateProduct(event, ${productId})">
                <h4>Uredi Proizvod</h4>
                <input type="text" name="name" placeholder="Naziv" value="${product.name || ''}" required>
                <input type="text" name="brand" placeholder="Marka" value="${product.brand || ''}" required>
                <input type="number" name="vram" placeholder="VRAM (GB)" value="${product.vram || ''}">
                <input type="text" name="memory_type" placeholder="Tip Memorije" value="${product.memory_type || ''}">
                <input type="number" name="clock_speed" placeholder="Radni takt (MHz)" value="${product.clock_speed || ''}">
                <input type="number" name="cuda_cores" placeholder="CUDA Jezgre" value="${product.cuda_cores || ''}">
                <input type="number" name="power_consumption" placeholder="Potrošnja Energije (W)" value="${product.power_consumption || ''}">
                <input type="number" name="price" placeholder="Cijena (€)" step="0.01" value="${product.price || ''}" required>
                <input type="number" name="stock" placeholder="Zaliha" value="${product.stock || ''}" required>
                <input type="text" name="image_url" placeholder="URL Slike" value="${product.image_url || ''}">
                <textarea name="description" placeholder="Opis" rows="3">${product.description || ''}</textarea>
                <button type="submit" class="btn btn-primary">Spremi promjene</button>
                <button type="button" class="btn btn-secondary" onclick="document.getElementById('product-edit-form').remove()">Otkaži</button>
            </form>
            `;

            container.innerHTML = form;
        } catch (error) {
            alert('Greška pri učitavanju proizvoda: ' + error.message);
        }
    },

    async handleUpdateProduct(event, productId) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        const productData = Object.fromEntries(formData);

        try {
            const result = await API.updateProduct(productId, productData);
            if (result.success) {
                alert('Proizvod je ažuriran!');
                document.getElementById('product-edit-form').remove();
                await this.loadProducts();
                if (typeof app !== 'undefined' && app.renderProducts) {
                    await app.renderProducts();
                }
            } else {
                alert('Greška: ' + (result.message || 'Nije moguće ažurirati proizvod'));
            }
        } catch (error) {
            alert('Greška pri ažuriranju: ' + error.message);
        }
    },

    
    async deleteProduct(productId) {
        if (!confirm('Jeste li sigurni da želite obrisati ovaj proizvod?')) return;

        try {
            const result = await API.deleteProduct(productId);
            if (result.success) {
                alert('Proizvod je obrisan!');
                await this.loadProducts();
                if (typeof app !== 'undefined' && app.renderProducts) {
                    await app.renderProducts();
                }
            } else {
                alert('Greška: ' + (result.message || 'Nije moguće obrisati proizvod'));
            }
        } catch (error) {
            alert('Greška pri brisanju: ' + error.message);
        }
    },

    async loadUsers() {
        const container = document.getElementById('users-content');
        container.innerHTML = '<p>Učitavanje...</p>';

        try {
            const users = await API.getUsers();

            let html = `
                <div class="admin-section">
                    <h3>Upravljanje Korisnicima</h3>
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Ime</th>
                                <th>Email</th>
                                <th>Akcije</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            if (!users || users.length === 0) {
                html += '<tr><td colspan="5">Nema korisnika</td></tr>';
            } else {
                users.forEach(user => {
                    const adminBadge = user.isAdmin ? '<span class="badge badge-admin">Admin</span>' : '';
                    html += `
                        <tr>
                            <td>${user.id}</td>
                            <td>${user.name}</td>
                            <td>${user.email}</td>
                            <td>
                                <button class="btn-small btn-delete" onclick="ADMIN.deleteUser(${user.id})">Obriši</button>
                            </td>
                        </tr>
                    `;
                });
            }

            html += `
                        </tbody>
                    </table>
                </div>
            `;

            container.innerHTML = html;
        } catch (error) {
            container.innerHTML = `<p class="error">Greška pri učitavanju korisnika: ${error.message}</p>`;
        }
    },

    
    viewUser(userId) {
        alert('Pregledaj korisnika ' + userId + ' ');
    },

    async deleteUser(userId) {
        if (!confirm('Jeste li sigurni da želite obrisati ovog korisnika? Ova akcija se ne može vratiti.')) return;

        try {
            const result = await API.deleteUser(userId);
            if (result.success) {
                alert('Korisnik je obrisan!');
                await this.loadUsers();
            } else {
                alert('Greška: ' + (result.message || 'Nije moguće obrisati korisnika'));
            }
        } catch (error) {
            alert('Greška pri brisanju: ' + error.message);
        }
    },

    async loadOrders() {
        const container = document.getElementById('orders-content');
        container.innerHTML = '<p>Učitavanje...</p>';

        try {
            const orders = await API.getOrders();

            let html = `
                <div class="admin-section">
                    <h3>Upravljanje Narudžbama</h3>
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                    <th>Kupac</th>
                                    <th>Email</th>
                                    <th>Iznos</th>
                                    <th>Status</th>
                                    <th>Datum</th>
                                    <th>Akcije</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            if (!orders || orders.length === 0) {
                html += '<tr><td colspan="7">Nema narudžbi</td></tr>';
            } else {
                orders.forEach(order => {
                    const date = new Date(order.createdAt).toLocaleDateString('hr-HR');
                    html += `
                        <tr>
                            <td>#${order.id}</td>
                            <td>${order.customer_name}</td>
                            <td>${order.customer_email}</td>
                            <td>€${order.total_amount}</td>
                            <td>
                                <select class="status-select" onchange="ADMIN.updateOrderStatus(${order.id}, this.value)">
                                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                                    <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
                                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                                </select>
                            </td>
                            <td>${date}</td>
                            <td>
                                <button class="btn-small btn-delete" onclick="ADMIN.deleteOrder(${order.id})">Obriši</button>
                            </td>
                        </tr>
                    `;
                });
            }

            html += `
                        </tbody>
                    </table>
                </div>
            `;

            container.innerHTML = html;
        } catch (error) {
            container.innerHTML = `<p class="error">Greška pri učitavanju narudžbi: ${error.message}</p>`;
        }
    },

    
    viewOrder(orderId) {
        alert('Pregledaj narudžbu ' + orderId + ' - Funkcionalnost dolazi...');
    },

    async updateOrderStatus(orderId, status) {
        try {
            const result = await API.updateOrderStatus(orderId, status);
            if (result.success) {
                alert('Status narudžbe je ažuriran!');
                await this.loadOrders();
            } else {
                alert('Greška: ' + (result.message || 'Nije moguće ažurirati status narudžbe'));
            }
        } catch (error) {
            alert('Greška pri ažuriranju statusa: ' + error.message);
            await this.loadOrders(); 
        }
    },

    async deleteOrder(orderId) {
        if (!confirm('Jeste li sigurni da želite obrisati ovu narudžbu? Ova akcija se ne može vratiti.')) return;

        try {
            const result = await API.deleteOrder(orderId);
            if (result.success) {
                alert('Narudžba je obrisana!');
                await this.loadOrders();
            } else {
                alert('Greška: ' + (result.message || 'Nije moguće obrisati narudžbu'));
            }
        } catch (error) {
            alert('Greška pri brisanju: ' + error.message);
        }
    },

    showError(message) {
        const container = document.getElementById(this.currentTab + '-content');
        container.innerHTML = `<p class="error">${message}</p>`;
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        ADMIN.init();
    });
} else {
    ADMIN.init();
}
