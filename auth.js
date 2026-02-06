

const AUTH = {
    currentUser: null,
    SESSION_TIMEOUT: 5 * 60 * 1000, // 5 minuta u milisekundama
    sessionTimer: null,

    init() {
        this.checkSession();
        this.setupEventListeners();
        this.setupActivityListeners();
        this.startSessionTimer();
    },

    checkSession() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            // Provjeri da li je session istekao
            if (this.checkSessionTimeout()) {
                this.handleSessionExpired();
                return;
            }
            this.currentUser = JSON.parse(savedUser);
            this.updateUserUI();
        }
    },

    // Provjeri da li je prošlo 5 minuta od posljednje aktivnosti
    checkSessionTimeout() {
        const lastActivity = localStorage.getItem('lastActivity');
        if (!lastActivity) {
            return false;
        }
        const now = Date.now();
        const timeSinceLastActivity = now - parseInt(lastActivity);
        return timeSinceLastActivity > this.SESSION_TIMEOUT;
    },

    // Ažuriraj timestamp posljednje aktivnosti
    updateLastActivity() {
        if (this.currentUser) {
            localStorage.setItem('lastActivity', Date.now().toString());
        }
    },

    // Pokreni timer koji provjerava session svakih 30 sekundi
    startSessionTimer() {
        // Očisti postojeći timer ako postoji
        if (this.sessionTimer) {
            clearInterval(this.sessionTimer);
        }
        
        // Provjeri session svakih 30 sekundi
        this.sessionTimer = setInterval(() => {
            if (this.currentUser && this.checkSessionTimeout()) {
                this.handleSessionExpired();
            }
        }, 30000); // 30 sekundi
    },

    // Rukuj istekom sessiona
    handleSessionExpired() {
        alert('Vaša sesija je istekla nakon 5 minuta neaktivnosti. Molimo prijavite se ponovo.');
        this.handleLogout();
    },

    // Postavi listenere za korisničku aktivnost
    setupActivityListeners() {
        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
        
        events.forEach(event => {
            document.addEventListener(event, () => {
                this.updateLastActivity();
            }, true);
        });
    },


    setupEventListeners() {

        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }

        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageId = link.getAttribute('href').substring(1);
                app.showPage(pageId);
            });
        });
    },


    async handleLogin(e) {
        e.preventDefault();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const errorDiv = document.getElementById('login-error');

        try {
            errorDiv.style.display = 'none';
            const response = await API.login(email, password);

            this.currentUser = response.user;
            localStorage.setItem('currentUser', JSON.stringify(response.user));
            localStorage.setItem('token', response.token);
            this.updateLastActivity(); // Postavi vrijeme prijave

            this.updateUserUI();
            document.getElementById('login-form').reset();

            await app.loadCart();
           
            await app.renderProducts();

            app.showPage('home');
        } catch (error) {
            errorDiv.textContent = error.message || 'Greška pri prijavi';
            errorDiv.style.display = 'block';
        }
    },

  
    async handleRegister(e) {
        e.preventDefault();

        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const confirm = document.getElementById('register-confirm').value;
        const errorDiv = document.getElementById('register-error');

        if (password !== confirm) {
            errorDiv.textContent = 'Lozinke se ne poklapaju!';
            errorDiv.style.display = 'block';
            return;
        }

        if (password.length < 6) {
            errorDiv.textContent = 'Lozinka mora biti najmanje 6 znakova!';
            errorDiv.style.display = 'block';
            return;
        }

        try {
            errorDiv.style.display = 'none';
            const response = await API.register(email, password, name);

            this.currentUser = response.user;
            localStorage.setItem('currentUser', JSON.stringify(response.user));
            localStorage.setItem('token', response.token);
            this.updateLastActivity(); // Postavi vrijeme registracije

            this.updateUserUI();
            document.getElementById('register-form').reset();


            await app.loadCart();
            

            await app.renderProducts();

            app.showPage('home');
        } catch (error) {
            errorDiv.textContent = error.message || 'Greška pri registraciji';
            errorDiv.style.display = 'block';
        }
    },


    async handleLogout() {
        try {
            await API.logout();
        } catch (error) {
            console.error('Logout error:', error);
        }

        this.currentUser = null;
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
        localStorage.removeItem('lastActivity'); // Očisti i timestamp

        // Zaustavi session timer
        if (this.sessionTimer) {
            clearInterval(this.sessionTimer);
            this.sessionTimer = null;
        }

        this.updateUserUI();

        await app.loadCart();
        
        await app.renderProducts();

        app.showPage('home');
    },

    
    updateUserUI() {
        const userInfo = document.getElementById('user-info');
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        const logoutBtn = document.getElementById('logout-btn');
        const adminBtn = document.getElementById('admin-btn');

        if (this.currentUser) {
            
            loginBtn.style.display = 'none';
            registerBtn.style.display = 'none';
            logoutBtn.style.display = 'inline-block';

            userInfo.innerHTML = ` ${this.currentUser.name}`;
            userInfo.style.color = '#ffffff';

            
            if (this.currentUser.isAdmin) {
                adminBtn.style.display = 'inline-block';
            } else {
                adminBtn.style.display = 'none';
            }
        } else {
            
            loginBtn.style.display = 'inline-block';
            registerBtn.style.display = 'inline-block';
            logoutBtn.style.display = 'none';
            adminBtn.style.display = 'none';

            userInfo.innerHTML = '';
        }
    },

    
    isLoggedIn() {
        return this.currentUser !== null;
    },

    
    isAdmin() {
        return this.currentUser && this.currentUser.isAdmin;
    },

    getToken() {
        return localStorage.getItem('token');
    }
};
