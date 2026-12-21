// Простая система авторизации по ключу доступа
class AuthSystem {
    constructor() {
        console.log('🔧 AuthSystem: Инициализация...');
        // SHA-256 хэш ключа доступа
        this.ACCESS_KEY_HASH = 'fe74019de3adeef2cb20ee630d359507e5a73c8502cdd0e6825cb76694aa5048';
        this.SESSION_KEY = 'algos_session';
        this.PROGRESS_KEY = 'algos_progress';
        console.log('✅ AuthSystem: Готов к работе');
    }

    // SHA-256 хеширование
    async hash(text) {
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Проверка авторизации
    isAuthenticated() {
        return sessionStorage.getItem(this.SESSION_KEY) === 'true';
    }

    // Вход по ключу
    async login(key) {
        console.log('🔐 login: Проверка ключа...');
        const keyHash = await this.hash(key);

        if (keyHash === this.ACCESS_KEY_HASH) {
            sessionStorage.setItem(this.SESSION_KEY, 'true');
            console.log('✅ login: Доступ разрешён');
            return { success: true };
        } else {
            console.log('❌ login: Неверный ключ');
            return { success: false, message: 'Неверный ключ доступа' };
        }
    }

    // Выход
    logout() {
        sessionStorage.removeItem(this.SESSION_KEY);
        console.log('👋 logout: Сессия завершена');
        location.reload();
    }

    // Загрузка прогресса из localStorage
    async loadProgress() {
        try {
            console.log('📥 Загружаем прогресс из localStorage...');
            const data = localStorage.getItem(this.PROGRESS_KEY);
            const progress = data ? JSON.parse(data) : {};
            console.log('✅ Прогресс загружен');
            return progress;
        } catch (error) {
            console.error('❌ Ошибка загрузки прогресса:', error);
            return {};
        }
    }

    // Сохранение прогресса в localStorage
    async saveProgress(progress) {
        try {
            console.log('💾 Сохраняем прогресс в localStorage...');
            localStorage.setItem(this.PROGRESS_KEY, JSON.stringify(progress));
            console.log('✅ Прогресс сохранён');
        } catch (error) {
            console.error('❌ Ошибка сохранения прогресса:', error);
        }
    }
}

// Создаём глобальный экземпляр
const authSystem = new AuthSystem();
console.log('✅ auth.js: Загружен полностью');
