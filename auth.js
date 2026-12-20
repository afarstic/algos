// Система авторизации через серверный API (безопасно - токены на сервере)
class AuthSystem {
    constructor() {
        console.log('🔧 AuthSystem: Инициализация...');
        this.currentUser = null;
        this.API_URL = window.AUTH_CONFIG?.API_URL || 'https://your-worker.workers.dev';
        console.log('🔧 AuthSystem: API_URL =', this.API_URL);
        console.log('✅ AuthSystem: Готов к работе');
    }

    // SHA-256 хеширование
    async hash(text) {
        console.log('🔐 hash: Хеширование...');
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const result = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        console.log('✅ hash: Готово');
        return result;
    }

    // Загрузка данных через серверный API
    async loadFromAPI() {
        console.log('📥 loadFromAPI: Начало загрузки...');
        console.log('📥 loadFromAPI: URL =', `${this.API_URL}/load`);
        try {
            const response = await fetch(`${this.API_URL}/load`);
            console.log('📥 loadFromAPI: Ответ получен, status =', response.status);

            if (!response.ok) {
                console.error('❌ loadFromAPI: Ошибка ответа, status =', response.status);
                throw new Error('Failed to load data');
            }

            const data = await response.json();
            console.log('✅ loadFromAPI: Данные загружены успешно');
            console.log('📊 loadFromAPI: Пользователей:', Object.keys(data.users || {}).length);
            return data;
        } catch (error) {
            console.error('❌ loadFromAPI: Исключение:', error);
            return { users: {}, progress: {} };
        }
    }

    // Сохранение данных через серверный API
    async saveToAPI(data) {
        console.log('💾 saveToAPI: Начало сохранения...');
        console.log('💾 saveToAPI: URL =', `${this.API_URL}/save`);
        try {
            const response = await fetch(`${this.API_URL}/save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            console.log('💾 saveToAPI: Ответ получен, status =', response.status);

            if (!response.ok) {
                console.error('❌ saveToAPI: Ошибка ответа, status =', response.status);
                throw new Error('Failed to save data');
            }
            console.log('✅ saveToAPI: Данные сохранены успешно');
            return true;
        } catch (error) {
            console.error('❌ saveToAPI: Исключение:', error);
            return false;
        }
    }

    // Регистрация пользователя
    async register(username, password) {
        console.log('📝 register: Начало регистрации, username =', username);

        if (username.length < 3 || password.length < 6) {
            console.warn('⚠️ register: Валидация не прошла');
            return { success: false, message: 'Ник минимум 3 символа, пароль минимум 6' };
        }

        console.log('📥 register: Загрузка существующих пользователей...');
        const data = await this.loadFromAPI();

        if (data.users[username]) {
            console.warn('⚠️ register: Пользователь уже существует');
            return { success: false, message: 'Пользователь уже существует' };
        }

        console.log('🔐 register: Хеширование пароля...');
        const hashedPassword = await this.hash(password + username);

        data.users[username] = {
            password: hashedPassword,
            created: new Date().toISOString()
        };
        data.progress[username] = {};

        console.log('💾 register: Сохранение нового пользователя...');
        const saved = await this.saveToAPI(data);

        if (saved) {
            console.log('✅ register: Регистрация успешна!');
            return { success: true, message: 'Регистрация успешна!' };
        } else {
            console.error('❌ register: Ошибка при сохранении');
            return { success: false, message: 'Ошибка при сохранении' };
        }
    }

    // Вход пользователя
    async login(username, password) {
        console.log('🔑 login: Начало входа, username =', username);

        console.log('📥 login: Загрузка данных...');
        const data = await this.loadFromAPI();

        if (!data.users[username]) {
            console.warn('⚠️ login: Пользователь не найден');
            return { success: false, message: 'Пользователь не найден' };
        }

        console.log('🔐 login: Проверка пароля...');
        const hashedPassword = await this.hash(password + username);

        if (data.users[username].password !== hashedPassword) {
            console.warn('⚠️ login: Неверный пароль');
            return { success: false, message: 'Неверный пароль' };
        }

        this.currentUser = username;
        sessionStorage.setItem('currentUser', username);
        console.log('✅ login: Вход выполнен!');
        return { success: true, message: 'Вход выполнен!' };
    }

    // Выход
    logout() {
        console.log('🚪 logout: Выход из системы');
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');
        window.location.reload();
    }

    // Проверка авторизации
    isAuthenticated() {
        if (!this.currentUser) {
            this.currentUser = sessionStorage.getItem('currentUser');
        }
        const auth = this.currentUser !== null;
        console.log('🔍 isAuthenticated:', auth);
        return auth;
    }

    // Загрузка прогресса пользователя
    async loadProgress() {
        console.log('📊 loadProgress: Загрузка прогресса...');
        if (!this.isAuthenticated()) {
            console.warn('⚠️ loadProgress: Не авторизован');
            return {};
        }

        const data = await this.loadFromAPI();
        const progress = data.progress[this.currentUser] || {};
        console.log('✅ loadProgress: Загружено алгоритмов:', Object.keys(progress).length);
        return progress;
    }

    // Сохранение прогресса пользователя
    async saveProgress(progress) {
        console.log('💾 saveProgress: Сохранение прогресса...');
        if (!this.isAuthenticated()) {
            console.warn('⚠️ saveProgress: Не авторизован');
            return false;
        }

        const data = await this.loadFromAPI();
        data.progress[this.currentUser] = progress;
        const result = await this.saveToAPI(data);
        console.log('✅ saveProgress: Результат =', result);
        return result;
    }

    // Получить текущего пользователя
    getCurrentUser() {
        return this.currentUser || sessionStorage.getItem('currentUser');
    }
}

console.log('📦 auth.js: Создание глобального экземпляра authSystem...');
const authSystem = new AuthSystem();
console.log('✅ auth.js: Загружен полностью');
