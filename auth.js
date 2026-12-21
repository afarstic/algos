// Простая система авторизации по ключу доступа
class AuthSystem {
    constructor() {
        console.log('🔧 AuthSystem: Инициализация...');
        // SHA-256 хэш ключа доступа
        this.ACCESS_KEY_HASH = 'fe74019de3adeef2cb20ee630d359507e5a73c8502cdd0e6825cb76694aa5048';
        this.SESSION_KEY = 'algos_session';
        this.API_URL = 'https://algos-auth.afarstic.workers.dev';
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

    // Загрузка прогресса с сервера
    async loadProgress() {
        try {
            console.log('📥 Загружаем прогресс с сервера...');
            const response = await fetch(`${this.API_URL}/load`);

            if (!response.ok) {
                console.error('❌ Ошибка загрузки:', response.status);
                return {};
            }

            const data = await response.json();
            console.log('✅ Прогресс загружен с сервера');
            return data.progress || {};
        } catch (error) {
            console.error('❌ Ошибка загрузки прогресса:', error);
            return {};
        }
    }

    // Сохранение прогресса на сервер
    async saveProgress(progress) {
        try {
            console.log('💾 Сохраняем прогресс на сервер...');
            const response = await fetch(`${this.API_URL}/save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ progress })
            });

            if (!response.ok) {
                console.error('❌ Ошибка сохранения:', response.status);
                return;
            }

            console.log('✅ Прогресс сохранён на сервер');
        } catch (error) {
            console.error('❌ Ошибка сохранения прогресса:', error);
        }
    }
}

// Создаём глобальный экземпляр
const authSystem = new AuthSystem();
console.log('✅ auth.js: Загружен полностью');
