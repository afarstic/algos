// Система авторизации с GitHub Gist в качестве базы данных
class AuthSystem {
    constructor() {
        this.currentUser = null;
        // Получаем данные из глобального конфига (config.js)
        this.GIST_ID = window.AUTH_CONFIG?.GIST_ID || '';
        this.GITHUB_TOKEN = window.AUTH_CONFIG?.GITHUB_TOKEN || '';

        if (!this.GIST_ID || !this.GITHUB_TOKEN) {
            console.error('❌ Конфигурация не найдена! Создайте config.js с AUTH_CONFIG');
        }
    }

    // SHA-256 хеширование
    async hash(text) {
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Загрузка данных с GitHub Gist
    async loadFromGist() {
        try {
            const response = await fetch(`https://api.github.com/gists/${this.GIST_ID}`, {
                headers: {
                    'Authorization': `token ${this.GITHUB_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            });

            if (!response.ok) throw new Error('Failed to load data');

            const gist = await response.json();
            const content = gist.files['users.json'].content;
            return JSON.parse(content);
        } catch (error) {
            console.error('Error loading from Gist:', error);
            return { users: {}, progress: {} };
        }
    }

    // Сохранение данных в GitHub Gist
    async saveToGist(data) {
        try {
            const response = await fetch(`https://api.github.com/gists/${this.GIST_ID}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `token ${this.GITHUB_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    files: {
                        'users.json': {
                            content: JSON.stringify(data, null, 2)
                        }
                    }
                })
            });

            if (!response.ok) throw new Error('Failed to save data');
            return true;
        } catch (error) {
            console.error('Error saving to Gist:', error);
            return false;
        }
    }

    // Регистрация пользователя
    async register(username, password) {
        if (username.length < 3 || password.length < 6) {
            return { success: false, message: 'Ник минимум 3 символа, пароль минимум 6' };
        }

        const data = await this.loadFromGist();

        if (data.users[username]) {
            return { success: false, message: 'Пользователь уже существует' };
        }

        const hashedPassword = await this.hash(password + username); // Salt с username
        data.users[username] = {
            password: hashedPassword,
            created: new Date().toISOString()
        };
        data.progress[username] = {};

        const saved = await this.saveToGist(data);
        if (saved) {
            return { success: true, message: 'Регистрация успешна!' };
        } else {
            return { success: false, message: 'Ошибка при сохранении' };
        }
    }

    // Вход пользователя
    async login(username, password) {
        const data = await this.loadFromGist();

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

        const data = await this.loadFromGist();
        return data.progress[this.currentUser] || {};
    }

    // Сохранение прогресса пользователя
    async saveProgress(progress) {
        if (!this.isAuthenticated()) return false;

        const data = await this.loadFromGist();
        data.progress[this.currentUser] = progress;
        return await this.saveToGist(data);
    }

    // Получить текущего пользователя
    getCurrentUser() {
        return this.currentUser || sessionStorage.getItem('currentUser');
    }
}

// Глобальный экземпляр
const authSystem = new AuthSystem();
