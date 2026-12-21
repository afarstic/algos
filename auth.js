// Простая система авторизации по ключу доступа
class AuthSystem {
    constructor() {
        console.log('🔧 AuthSystem: Инициализация...');
        // SHA-256 хэш ключа доступа
        this.ACCESS_KEY_HASH = 'd4a896ae41bfb6a8e4bbccd0a4216068117d092896ea07c2804f536af1b4bb56';
        this.SESSION_KEY = 'algos_session';

        // GitHub настройки для сохранения прогресса
        this.GITHUB_OWNER = 'afarstic';
        this.GITHUB_REPO = 'algos';
        this.GITHUB_FILE_PATH = 'data/progress.json';
        this.GITHUB_BRANCH = 'main';

        // GitHub токен (read-only для загрузки, нужен токен с правами для записи)
        // Этот токен можно безопасно показывать - он только для чтения публичного репо
        this.GITHUB_TOKEN = null; // Будет работать и без токена для публичного чтения

        console.log('✅ AuthSystem: Готов к работе с GitHub');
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

    // Загрузка прогресса с GitHub
    async loadProgress() {
        try {
            console.log('📥 Загружаем прогресс с GitHub...');

            // Пробуем загрузить с GitHub Pages напрямую
            const response = await fetch(`https://${this.GITHUB_OWNER}.github.io/${this.GITHUB_REPO}/${this.GITHUB_FILE_PATH}?t=${Date.now()}`, {
                cache: 'no-cache'
            });

            if (response.ok) {
                const progress = await response.json();
                console.log('✅ Прогресс загружен с GitHub:', Object.keys(progress).length, 'записей');
                // Сохраняем в localStorage как кэш
                localStorage.setItem('algos_progress', JSON.stringify(progress));
                return progress;
            } else {
                throw new Error('Файл не найден на GitHub');
            }
        } catch (error) {
            console.warn('⚠️ Не удалось загрузить с GitHub, используем localStorage:', error.message);
            // Fallback на localStorage
            const data = localStorage.getItem('algos_progress');
            const progress = data ? JSON.parse(data) : {};
            console.log('📦 Загружено из localStorage:', Object.keys(progress).length, 'записей');
            return progress;
        }
    }

    // Сохранение прогресса
    async saveProgress(progress) {
        try {
            console.log('💾 Сохраняем прогресс в localStorage...');
            localStorage.setItem('algos_progress', JSON.stringify(progress));
            console.log('✅ Прогресс сохранён в localStorage:', Object.keys(progress).length, 'записей');

            // Показываем уведомление о необходимости синхронизации
            this.showSyncNotification(progress);
        } catch (error) {
            console.error('❌ Ошибка сохранения прогресса:', error);
        }
    }

    // Показать уведомление о синхронизации
    showSyncNotification(progress) {
        // Проверяем, показывали ли уже уведомление в этой сессии
        if (sessionStorage.getItem('sync_notification_shown')) {
            return;
        }

        // Показываем уведомление один раз за сессию
        sessionStorage.setItem('sync_notification_shown', 'true');

        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--bg-secondary);
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 20px;
            max-width: 400px;
            z-index: 10000;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        `;

        notification.innerHTML = `
            <div style="display: flex; align-items: start; gap: 12px;">
                <div style="font-size: 24px;">💾</div>
                <div style="flex: 1;">
                    <div style="font-weight: 700; margin-bottom: 8px;">Прогресс сохранён локально</div>
                    <div style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 12px;">
                        Данные хранятся в браузере. Для синхронизации между устройствами скопируйте файл из консоли.
                    </div>
                    <button onclick="this.parentElement.parentElement.parentElement.remove()"
                            style="padding: 8px 16px; background: var(--accent); color: var(--bg-primary); border: none; border-radius: 6px; cursor: pointer; font-weight: 600;">
                        Понятно
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        // Автоматически скрыть через 10 секунд
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 10000);
    }

    // Экспорт прогресса (для ручной синхронизации)
    exportProgress() {
        const progress = localStorage.getItem('algos_progress');
        if (progress) {
            const blob = new Blob([progress], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'progress.json';
            a.click();
            URL.revokeObjectURL(url);
            console.log('✅ Прогресс экспортирован в progress.json');
        }
    }

    // Импорт прогресса (для ручной синхронизации)
    importProgress(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const progress = JSON.parse(e.target.result);
                    localStorage.setItem('algos_progress', JSON.stringify(progress));
                    console.log('✅ Прогресс импортирован:', Object.keys(progress).length, 'записей');
                    resolve(progress);
                } catch (error) {
                    console.error('❌ Ошибка импорта:', error);
                    reject(error);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }
}

// Создаём глобальный экземпляр
const authSystem = new AuthSystem();
console.log('✅ auth.js: Загружен полностью');

// Добавляем функции экспорта/импорта в глобальную область для доступа из консоли
window.exportProgress = () => authSystem.exportProgress();
window.importProgressFromFile = (file) => authSystem.importProgress(file);
