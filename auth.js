// Система авторизации через серверный API (безопасно - токены на сервере)
class AuthSystem {
    constructor() {
        this.currentUser = null;
        // URL вашего Cloudflare Worker (настроите после деплоя)
        this.API_URL = window.AUTH_CONFIG?.API_URL || 'https://your-worker.workers.dev';
    }

    // SHA-256 хеширование
    async hash(text) {
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Загрузка данных через серверный API
    async loadFromAPI() {
        try {
            const response = await fetch(`${this.API_URL}/load`);

            if (!response.ok) throw new Error('Failed to load data');

            return await response.json();
        } catch (error) {
            console.error('Error loading from API:', error);
            return { users: {}, progress: {} };
        }
    }

    // Сохранение данных через серверный API
    async saveToAPI(data) {
        try {
            const response = await fetch(`${this.API_URL}/save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) throw new Error('Failed to save data');
            return true;
        } catch (error) {
            console.error('Error saving to API:', error);
            return false;
        }
    }

    // Регистрация пользователя
    async register(username, password) {
        if (username.length < 3 || password.length < 6) {
            return { success: false, message: 'Ник минимум 3 символа, пароль минимум 6' };
        }

        const data = await this.loadFromAPI();

        if (data.users[username]) {
            return { success: false, message: 'Пользователь уже существует' };
        }

        const hashedPassword = await this.hash(password + username); // Salt с username
        data.users[username] = {
            password: hashedPassword,
            created: new Date().toISOString()
        };
        data.progress[username] = {};

        const saved = await this.saveToAPI(data);
        if (saved) {
            return { success: true, message: 'Регистрация успешна!' };
        } else {
            return { success: false, message: 'Ошибка при сохранении' };
        }
    }

    // Вход пользователя
    async login(username, password) {
        const data = await this.loadFromAPI();

        if (!data.users[username]) {
            return { success: false, message: 'Пользователь не найден' };
        }

        const hashedPassword = await this.hash(password + username);

        if (data.users[username].password !== hashedPassword) {
            return { success: false, message: 'Неверный пароль' };
        }

        this.currentUser = username;
        sessionStorage.setItem('currentUser', username);
        return { success: true, message: 'Вход выполнен!' };
    }

    // Выход
    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');
        window.location.reload();
    }

    // Проверка авторизации
    isAuthenticated() {
        if (!this.currentUser) {
            this.currentUser = sessionStorage.getItem('currentUser');
        }
        return this.currentUser !== null;
    }

    // Загрузка прогресса пользователя
    async loadProgress() {
        if (!this.isAuthenticated()) return {};

        const data = await this.loadFromAPI();
        return data.progress[this.currentUser] || {};
    }

    // Сохранение прогресса пользователя
    async saveProgress(progress) {
        if (!this.isAuthenticated()) return false;

        const data = await this.loadFromAPI();
        data.progress[this.currentUser] = progress;
        return await this.saveToAPI(data);
    }

    // Получить текущего пользователя
    getCurrentUser() {
        return this.currentUser || sessionStorage.getItem('currentUser');
    }
}

// Глобальный экземпляр
const authSystem = new AuthSystem();
