console.log('📦 app.js: Начало загрузки скрипта');

// Загрузка структуры из файлов
let structure = [];
let progress = {};
let hideCompleted = false;
let currentAlgo = null;
let sidebarOpen = true;
let difficultyFilter = null; // null = все, или '🟢', '🟡', '🔴', '⚫'
let openSections = new Set(); // Открытые секции
let openSubsections = new Set(); // Открытые подсекции

// Загрузка прогресса через систему авторизации
async function loadProgress() {
    if (authSystem.isAuthenticated()) {
        progress = await authSystem.loadProgress();
    }
}

// Сохранение прогресса через систему авторизации
async function saveProgress() {
    if (authSystem.isAuthenticated()) {
        await authSystem.saveProgress(progress);
    }
}

// Переключение прогресса алгоритма
async function toggleProgress(algoId, event) {
    if (event) {
        event.stopPropagation();
    }
    if (!authSystem.isAuthenticated()) {
        showAuthModal();
        return;
    }
    progress[algoId] = !progress[algoId];
    await saveProgress();
    renderMain();
    renderSidebar();
}

// Загрузка структуры
async function parseProgress() {
    try {
        console.log('🚀 Загружаем структуру из файлов...');

        // Используем структуру из algo-structure.js
        if (typeof ALGO_STRUCTURE === 'undefined') {
            console.error('❌ ALGO_STRUCTURE не найден! Запустите: npm run generate');
            const main = document.getElementById('main');
            main.innerHTML = `
                <div style="text-align: center; padding: 60px;">
                    <h2 style="color: var(--diff-hard); margin-bottom: 20px;">❌ Структура не найдена</h2>
                    <p style="color: var(--text-secondary);">Запустите генерацию структуры:</p>
                    <code style="display: block; margin-top: 20px; padding: 20px; background: var(--bg-secondary); border-radius: 8px;">npm run generate</code>
                </div>
            `;
            return;
        }

        structure = ALGO_STRUCTURE;

        // Подсчитываем статистику
        let totalAlgos = 0;
        let algosByDifficulty = { '🟢': 0, '🟡': 0, '🔴': 0, '⚫': 0 };

        structure.forEach(section => {
            console.log(`📂 Секция: ${section.id}. ${section.name}`);
            section.subsections.forEach(subsec => {
                console.log(`  📁 Подсекция: ${subsec.id} ${subsec.name} (${subsec.algos.length} алгоритмов)`);
                subsec.algos.forEach(algo => {
                    totalAlgos++;
                    algosByDifficulty[algo.difficulty]++;
                });
            });
        });

        console.log('\n✅ Структура загружена!');
        console.log(`📊 Статистика:`);
        console.log(`   Всего секций: ${structure.length}`);
        console.log(`   Всего подсекций: ${structure.reduce((sum, s) => sum + s.subsections.length, 0)}`);
        console.log(`   Всего алгоритмов: ${totalAlgos}`);
        console.log(`   🟢 База: ${algosByDifficulty['🟢']}`);
        console.log(`   🟡 Регион: ${algosByDifficulty['🟡']}`);
        console.log(`   🔴 Закл: ${algosByDifficulty['🔴']}`);
        console.log(`   ⚫ Хардкор: ${algosByDifficulty['⚫']}`);
        console.log('\n');

    } catch (error) {
        console.error('❌ Ошибка загрузки структуры:', error);
    }
}

// Загрузка содержимого алгоритма
async function loadAlgoContent(algoId) {
    console.log(`🔍 Загружаем алгоритм ${algoId}`);

    // Ищем алгоритм в структуре и берём встроенное содержимое
    for (const section of structure) {
        for (const subsec of section.subsections) {
            const algo = subsec.algos.find(a => a.id === algoId);
            if (algo) {
                console.log(`✅ Найден: ${algo.name}`);
                // Содержимое уже встроено в структуру!
                return algo.content || '# Нет содержимого\n\nФайл пустой.';
            }
        }
    }

    return '# Файл не найден\n\nАлгоритм не найден в структуре.';
}

// Рендеринг сайдбара
function renderSidebar() {
    const sidebar = document.getElementById('sidebar');

    let html = '';

    for (const section of structure) {
        const sectionId = `section-${section.id}`;
        const isOpen = openSections.has(sectionId);

        html += `<div class="section">`;
        html += `<div class="section-title" onclick="toggleSection('${sectionId}')">
            <span class="section-arrow">${isOpen ? '▾' : '▸'}</span>
            <span style="flex: 1">${section.id}. ${section.name}</span>
        </div>`;

        html += `<div class="section-content ${isOpen ? 'show' : ''}" id="${sectionId}">`;

        for (const subsection of section.subsections) {
            const stats = getSubsectionStats(subsection);
            const subsecId = `subsec-${subsection.id}`;
            const isSubOpen = openSubsections.has(subsecId);

            html += `<div class="subsection">`;
            html += `<div class="subsection-header" onclick="toggleSubsection('${subsecId}')">
                <span>${isSubOpen ? '▾' : '▸'}</span>
                <span style="flex: 1">${subsection.name}</span>
                <span style="font-size: 0.85rem; color: var(--text-secondary)">${stats.completed}/${stats.total}</span>
            </div>`;

            html += `<div class="algo-list ${isSubOpen ? 'show' : ''}" id="${subsecId}">`;

            for (const algo of subsection.algos) {
                const completed = progress[algo.id];

                // Фильтр по завершённости
                if (hideCompleted && completed) continue;
                // Фильтр по сложности
                if (difficultyFilter && algo.difficulty !== difficultyFilter) continue;

                const active = currentAlgo === algo.id ? 'active' : '';
                const completedClass = completed ? 'completed' : '';

                html += `<div class="algo-item ${active} ${completedClass}" onclick="showAlgo('${algo.id}')">
                    <input type="checkbox" class="checkbox" ${completed ? 'checked' : ''}
                           onclick="toggleProgress('${algo.id}', event)">
                    <span>${algo.difficulty}</span>
                    <span style="flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${algo.name}</span>
                </div>`;
            }

            html += `</div></div>`;
        }

        html += `</div></div>`;
    }

    sidebar.innerHTML = html;
}

// Переключение секции
function toggleSection(sectionId) {
    const element = document.getElementById(sectionId);
    const arrow = element.previousElementSibling.querySelector('.section-arrow');
    element.classList.toggle('show');
    arrow.textContent = element.classList.contains('show') ? '▾' : '▸';

    // Сохраняем состояние
    if (element.classList.contains('show')) {
        openSections.add(sectionId);
    } else {
        openSections.delete(sectionId);
    }
}

// Получить статистику подраздела
function getSubsectionStats(subsection) {
    const total = subsection.algos.length;
    const completed = subsection.algos.filter(a => progress[a.id]).length;
    return { total, completed };
}

// Переключение подраздела
function toggleSubsection(subsecId) {
    const element = document.getElementById(subsecId);
    const arrow = element.previousElementSibling.querySelector('span:first-child');
    element.classList.toggle('show');
    arrow.textContent = element.classList.contains('show') ? '▾' : '▸';

    // Сохраняем состояние
    if (element.classList.contains('show')) {
        openSubsections.add(subsecId);
    } else {
        openSubsections.delete(subsecId);
    }
}

// Рендеринг главной страницы
function renderMain() {
    const main = document.getElementById('main');

    if (currentAlgo) {
        renderAlgoViewer();
        return;
    }

    // Статистика
    const allAlgos = structure.flatMap(s => s.subsections.flatMap(ss => ss.algos));
    const completed = allAlgos.filter(a => progress[a.id]).length;

    const stats = {
        total: allAlgos.length,
        completed: completed,
        easy: allAlgos.filter(a => a.difficulty === '🟢').length,
        medium: allAlgos.filter(a => a.difficulty === '🟡').length,
        hard: allAlgos.filter(a => a.difficulty === '🔴').length,
        expert: allAlgos.filter(a => a.difficulty === '⚫').length,
        easyCompleted: allAlgos.filter(a => a.difficulty === '🟢' && progress[a.id]).length,
        mediumCompleted: allAlgos.filter(a => a.difficulty === '🟡' && progress[a.id]).length,
        hardCompleted: allAlgos.filter(a => a.difficulty === '🔴' && progress[a.id]).length,
        expertCompleted: allAlgos.filter(a => a.difficulty === '⚫' && progress[a.id]).length
    };

    const percentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

    let html = `
        <h1 style="font-size: 3rem; margin-bottom: 16px; font-weight: 900; letter-spacing: -0.02em;">
            Алгоритмы олимпиадного программирования
        </h1>
        <p style="color: var(--text-secondary); margin-bottom: 48px; font-size: 1.1rem;">Коллекция из ${stats.total} алгоритмов от базового до международного уровня</p>

        <div class="stats">
            <div class="stat-card non-clickable">
                <div class="stat-value">${stats.completed}</div>
                <div class="stat-label">Пройдено</div>
            </div>
            <div class="stat-card non-clickable">
                <div class="stat-value">${stats.total}</div>
                <div class="stat-label">Всего алгоритмов</div>
            </div>
            <div class="stat-card non-clickable">
                <div class="stat-value">${percentage}%</div>
                <div class="stat-label">Прогресс</div>
            </div>
        </div>

        <h2 style="font-size: 1.5rem; margin: 40px 0 24px 0; font-weight: 700;">Статистика по уровням</h2>
        <div class="stats">
            <div class="stat-card clickable" style="border-left: 4px solid #22c55e; ${difficultyFilter === '🟢' ? 'background: rgba(34, 197, 94, 0.15); border: 1px solid #22c55e;' : ''}" onclick="toggleDifficultyFilter('🟢')">
                <div class="stat-value" style="font-size: 2rem;">${stats.easyCompleted}/${stats.easy}</div>
                <div class="stat-label">🟢 База</div>
                <div style="margin-top: 12px; height: 8px; background: rgba(34, 197, 94, 0.2); border-radius: 4px; overflow: hidden;">
                    <div style="height: 100%; background: #22c55e; width: ${stats.easy > 0 ? (stats.easyCompleted / stats.easy * 100) : 0}%; transition: width 0.3s;"></div>
                </div>
            </div>
            <div class="stat-card clickable" style="border-left: 4px solid #eab308; ${difficultyFilter === '🟡' ? 'background: rgba(234, 179, 8, 0.15); border: 1px solid #eab308;' : ''}" onclick="toggleDifficultyFilter('🟡')">
                <div class="stat-value" style="font-size: 2rem;">${stats.mediumCompleted}/${stats.medium}</div>
                <div class="stat-label">🟡 Регион</div>
                <div style="margin-top: 12px; height: 8px; background: rgba(234, 179, 8, 0.2); border-radius: 4px; overflow: hidden;">
                    <div style="height: 100%; background: #eab308; width: ${stats.medium > 0 ? (stats.mediumCompleted / stats.medium * 100) : 0}%; transition: width 0.3s;"></div>
                </div>
            </div>
            <div class="stat-card clickable" style="border-left: 4px solid #ef4444; ${difficultyFilter === '🔴' ? 'background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444;' : ''}" onclick="toggleDifficultyFilter('🔴')">
                <div class="stat-value" style="font-size: 2rem;">${stats.hardCompleted}/${stats.hard}</div>
                <div class="stat-label">🔴 Закл</div>
                <div style="margin-top: 12px; height: 8px; background: rgba(239, 68, 68, 0.2); border-radius: 4px; overflow: hidden;">
                    <div style="height: 100%; background: #ef4444; width: ${stats.hard > 0 ? (stats.hardCompleted / stats.hard * 100) : 0}%; transition: width 0.3s;"></div>
                </div>
            </div>
            <div class="stat-card clickable" style="border-left: 4px solid #ffffff; ${difficultyFilter === '⚫' ? 'background: rgba(255, 255, 255, 0.15); border: 1px solid #ffffff;' : ''}" onclick="toggleDifficultyFilter('⚫')">
                <div class="stat-value" style="font-size: 2rem;">${stats.expertCompleted}/${stats.expert}</div>
                <div class="stat-label">⚫ Хардкор</div>
                <div style="margin-top: 12px; height: 8px; background: rgba(255, 255, 255, 0.2); border-radius: 4px; overflow: hidden;">
                    <div style="height: 100%; background: #ffffff; width: ${stats.expert > 0 ? (stats.expertCompleted / stats.expert * 100) : 0}%; transition: width 0.3s;"></div>
                </div>
            </div>
        </div>

        <h2 style="font-size: 1.5rem; margin: 60px 0 24px 0; font-weight: 700; padding-top: 40px; border-top: 2px solid var(--border);">Все алгоритмы</h2>
        <div class="algo-grid">
    `;

    const filteredAlgos = allAlgos.filter(a => {
        // Фильтр по завершённости
        if (hideCompleted && progress[a.id]) return false;
        // Фильтр по сложности
        if (difficultyFilter && a.difficulty !== difficultyFilter) return false;
        return true;
    });

    for (const algo of filteredAlgos) {
        const completed = progress[algo.id];
        const diffColor = {
            '🟢': 'var(--diff-easy)',
            '🟡': 'var(--diff-medium)',
            '🔴': 'var(--diff-hard)',
            '⚫': 'var(--diff-expert)'
        }[algo.difficulty];

        const diffBg = {
            '🟢': 'rgba(34, 197, 94, 0.1)',
            '🟡': 'rgba(234, 179, 8, 0.1)',
            '🔴': 'rgba(239, 68, 68, 0.1)',
            '⚫': 'rgba(255, 255, 255, 0.95)'
        }[algo.difficulty];

        html += `
            <div class="algo-card ${completed ? 'completed' : ''}"
                 style="border-left-color: ${diffColor}; background: ${completed ? diffBg : 'var(--bg-secondary)'}"
                 onclick="showAlgo('${algo.id}')">
                <div class="algo-card-header">
                    <div class="algo-id">${algo.id}</div>
                    <input type="checkbox" class="checkbox" ${completed ? 'checked' : ''}
                           onclick="toggleProgress('${algo.id}', event)">
                </div>
                <div class="difficulty-badge" style="background: ${diffBg}; color: ${diffColor}; ${algo.difficulty === '⚫' ? 'border: 1px solid #000000;' : ''}">
                    ${algo.difficulty} ${{'🟢': 'База', '🟡': 'Регион', '🔴': 'Закл', '⚫': 'Хардкор'}[algo.difficulty]}
                </div>
                <h3 class="algo-name">${algo.name}</h3>
                <p class="subsection-name">${algo.subsection}</p>
            </div>
        `;
    }

    html += `</div>`;

    if (filteredAlgos.length === 0) {
        html += `<p style="text-align: center; padding: 60px; color: var(--text-secondary); font-size: 1.5rem;">
            Все алгоритмы пройдены! 🏉
        </p>`;
    }

    main.innerHTML = html;
}

// Показать алгоритм
async function showAlgo(algoId) {
    currentAlgo = algoId;
    renderMain();
    renderSidebar();

    const content = await loadAlgoContent(algoId);
    renderAlgoViewer(content);
}

// Рендеринг просмотра алгоритма
function renderAlgoViewer(content = '') {
    const main = document.getElementById('main');
    const completed = progress[currentAlgo];

    let html = `
        <div class="viewer">
            <div class="viewer-toolbar">
                <button class="btn" onclick="backToList()">← Назад к списку</button>
                <button class="btn ${completed ? 'completed' : ''}" onclick="toggleProgress('${currentAlgo}')">
                    ${completed ? '✓ Пройдено' : '○ Отметить как пройденное'}
                </button>
            </div>
            <div class="viewer-content">
                <div class="markdown-content" id="algo-content">
                    ${content ? marked.parse(content) : 'Загрузка...'}
                </div>
            </div>
        </div>
    `;

    main.innerHTML = html;

    // Подсветка кода
    document.querySelectorAll('pre code').forEach((block) => {
        hljs.highlightElement(block);
    });
}

// Вернуться к списку
function backToList() {
    currentAlgo = null;
    renderMain();
    renderSidebar();
}

// Переключение сайдбара
function toggleSidebar() {
    sidebarOpen = !sidebarOpen;
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('hidden');
}

// Переключение фильтра по сложности
function toggleDifficultyFilter(difficulty) {
    if (difficultyFilter === difficulty) {
        difficultyFilter = null; // Снять фильтр
    } else {
        difficultyFilter = difficulty;
    }
    renderMain();
    renderSidebar();
}
// Переключение скрытия пройденных
function toggleHideCompleted() {
    hideCompleted = !hideCompleted;
    document.getElementById('hide-btn-text').textContent =
        hideCompleted ? '👁️ Показать все' : '👁️ Скрыть пройденные';
    renderMain();
    renderSidebar();
}

// Инициализация
async function init() {
    console.log('⚡ init: Начало инициализации приложения...');
    console.log('🔍 init: window =', window);
    console.log('🔍 init: window.AUTH_CONFIG =', window.AUTH_CONFIG);
    console.log('🔍 init: authSystem =', authSystem);
    console.log('🔍 init: typeof authSystem =', typeof authSystem);

    // Проверка авторизации
    console.log('🔍 init: Проверка авторизации...');

    try {
        const isAuth = authSystem.isAuthenticated();
        console.log('🔍 init: isAuthenticated() =', isAuth);

        if (!isAuth) {
            console.log('⚠️ init: Пользователь не авторизован, показываем форму входа');
            showAuthModal();
            return;
        }
    } catch (error) {
        console.error('❌ init: Ошибка при проверке авторизации:', error);
        showAuthModal();
        return;
    }

    console.log('✅ init: Пользователь авторизован');

    try {
        console.log('📥 init: Загрузка прогресса...');
        await loadProgress();
        console.log('✅ init: Прогресс загружен');

        console.log('📥 init: Парсинг структуры алгоритмов...');
        await parseProgress();
        console.log('✅ init: Структура распарсена');

        console.log('🎨 init: Рендеринг интерфейса...');
    } catch (error) {
        console.error('❌ init: Критическая ошибка:', error);
        console.error('❌ init: Stack:', error.stack);
        alert('Критическая ошибка загрузки. Смотри консоль (F12).');
        return;
    }

    // Настройка marked для KaTeX
    marked.use({
        extensions: [
            {
                name: 'math',
                level: 'inline',
                start(src) { return src.indexOf('$'); },
                tokenizer(src) {
                    const match = src.match(/^\$(.+?)\$/);
                    if (match) {
                        return {
                            type: 'math',
                            raw: match[0],
                            text: match[1].trim()
                        };
                    }
                },
                renderer(token) {
                    return katex.renderToString(token.text, { throwOnError: false });
                }
            }
        ]
    });

    renderSidebar();
    renderMain();

    // Показываем информацию о пользователе
    const userInfo = document.getElementById('user-info');
    const logoutBtn = document.getElementById('logout-btn');
    const hideCompletedBtn = document.getElementById('hide-completed-btn');
    if (userInfo && authSystem.isAuthenticated()) {
        userInfo.textContent = `👤 ${authSystem.getCurrentUser()}`;
        userInfo.style.display = 'inline';
        logoutBtn.style.display = 'inline-flex';
        hideCompletedBtn.style.display = 'inline-flex';
    }

    console.log('✅ Приложение загружено!');

    // Скрываем прелоадер
    const preloader = document.getElementById('preloader');
    if (preloader) {
        setTimeout(() => {
            preloader.classList.add('hidden');
        }, 300);
    }
}

// Показать модальное окно авторизации
function showAuthModal() {
    console.log('🔐 showAuthModal: Показываем форму авторизации');

    // Скрываем прелоадер
    const preloader = document.getElementById('preloader');
    if (preloader) {
        preloader.classList.add('hidden');
    }

    const main = document.getElementById('main');
    main.innerHTML = `
        <div style="max-width: 420px; margin: 100px auto; padding: 48px; background: var(--bg-secondary); border-radius: 20px; border: 1px solid var(--border); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);">
            <h1 style="text-align: center; margin-bottom: 40px; font-size: 2.2rem; font-weight: 700;">🚀 Afarstic Algos</h1>

            <div id="auth-tabs" style="display: flex; gap: 12px; margin-bottom: 32px;">
                <button class="btn" id="tab-login" style="flex: 1; justify-content: center;" onclick="switchAuthTab('login')">Вход</button>
                <button class="btn" id="tab-register" style="flex: 1; justify-content: center;" onclick="switchAuthTab('register')">Регистрация</button>
            </div>

            <div id="login-form">
                <input type="text" id="login-username" placeholder="Никнейм" style="width: 100%; padding: 14px 16px; margin-bottom: 14px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: 10px; color: var(--text-primary); font-size: 1rem; outline: none; transition: border-color 0.3s;">
                <input type="password" id="login-password" placeholder="Пароль" style="width: 100%; padding: 14px 16px; margin-bottom: 20px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: 10px; color: var(--text-primary); font-size: 1rem; outline: none; transition: border-color 0.3s;">
                <button class="btn" onclick="handleLogin()" style="width: 100%; padding: 16px; background: var(--accent); color: var(--bg-primary); font-weight: 700; font-size: 1.05rem; justify-content: center; border: none;">Войти</button>
            </div>

            <div id="register-form" style="display: none;">
                <input type="text" id="register-username" placeholder="Никнейм (мин. 3 символа)" style="width: 100%; padding: 14px 16px; margin-bottom: 14px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: 10px; color: var(--text-primary); font-size: 1rem; outline: none; transition: border-color 0.3s;">
                <input type="password" id="register-password" placeholder="Пароль (мин. 6 символов)" style="width: 100%; padding: 14px 16px; margin-bottom: 20px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: 10px; color: var(--text-primary); font-size: 1rem; outline: none; transition: border-color 0.3s;">
                <button class="btn" onclick="handleRegister()" style="width: 100%; padding: 16px; background: var(--accent); color: var(--bg-primary); font-weight: 700; font-size: 1.05rem; justify-content: center; border: none;">Зарегистрироваться</button>
            </div>

            <div id="auth-message" style="margin-top: 20px; padding: 14px; border-radius: 10px; text-align: center; display: none; font-weight: 500;"></div>
        </div>
    `;

    // Активируем вкладку входа
    document.getElementById('tab-login').style.background = 'var(--accent)';
    document.getElementById('tab-login').style.color = 'var(--bg-primary)';
}

// Переключение вкладок авторизации
function switchAuthTab(tab) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');

    if (tab === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        tabLogin.style.background = 'var(--accent)';
        tabLogin.style.color = 'var(--bg-primary)';
        tabRegister.style.background = 'var(--bg-tertiary)';
        tabRegister.style.color = 'var(--text-primary)';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        tabLogin.style.background = 'var(--bg-tertiary)';
        tabLogin.style.color = 'var(--text-primary)';
        tabRegister.style.background = 'var(--accent)';
        tabRegister.style.color = 'var(--bg-primary)';
    }

    document.getElementById('auth-message').style.display = 'none';
}

// Обработка входа
async function handleLogin() {
    console.log('🔑 handleLogin: Начало обработки входа');
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const messageDiv = document.getElementById('auth-message');

    console.log('🔑 handleLogin: username =', username, 'password length =', password.length);

    if (!username || !password) {
        console.warn('⚠️ handleLogin: Не заполнены поля');
        messageDiv.textContent = 'Заполните все поля';
        messageDiv.style.background = 'rgba(239, 68, 68, 0.2)';
        messageDiv.style.color = '#ef4444';
        messageDiv.style.display = 'block';
        return;
    }

    console.log('⏳ handleLogin: Отправка запроса на вход...');
    messageDiv.textContent = 'Вход...';
    messageDiv.style.background = 'rgba(234, 179, 8, 0.2)';
    messageDiv.style.color = '#eab308';
    messageDiv.style.display = 'block';

    const result = await authSystem.login(username, password);
    console.log('📨 handleLogin: Результат =', result);

    if (result.success) {
        console.log('✅ handleLogin: Успешный вход!');
        messageDiv.textContent = result.message;
        messageDiv.style.background = 'rgba(34, 197, 94, 0.2)';
        messageDiv.style.color = '#22c55e';
        setTimeout(() => {
            console.log('🔄 handleLogin: Перезапуск init...');
            init();
        }, 500);
    } else {
        console.error('❌ handleLogin: Ошибка входа:', result.message);
        messageDiv.textContent = result.message;
        messageDiv.style.background = 'rgba(239, 68, 68, 0.2)';
        messageDiv.style.color = '#ef4444';
    }
}

// Обработка регистрации
async function handleRegister() {
    console.log('📝 handleRegister: Начало обработки регистрации');
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    const messageDiv = document.getElementById('auth-message');

    console.log('📝 handleRegister: username =', username, 'password length =', password.length);

    if (!username || !password) {
        console.warn('⚠️ handleRegister: Не заполнены поля');
        messageDiv.textContent = 'Заполните все поля';
        messageDiv.style.background = 'rgba(239, 68, 68, 0.2)';
        messageDiv.style.color = '#ef4444';
        messageDiv.style.display = 'block';
        return;
    }

    console.log('⏳ handleRegister: Отправка запроса на регистрацию...');
    messageDiv.textContent = 'Регистрация...';
    messageDiv.style.background = 'rgba(234, 179, 8, 0.2)';
    messageDiv.style.color = '#eab308';
    messageDiv.style.display = 'block';

    const result = await authSystem.register(username, password);
    console.log('📨 handleRegister: Результат =', result);

    if (result.success) {
        console.log('✅ handleRegister: Успешная регистрация!');
        messageDiv.textContent = result.message + ' Войдите в систему.';
        messageDiv.style.background = 'rgba(34, 197, 94, 0.2)';
        messageDiv.style.color = '#22c55e';
        setTimeout(() => {
            console.log('🔄 handleRegister: Переключение на форму входа...');
            switchAuthTab('login');
        }, 1500);
    } else {
        console.error('❌ handleRegister: Ошибка регистрации:', result.message);
        messageDiv.textContent = result.message;
        messageDiv.style.background = 'rgba(239, 68, 68, 0.2)';
        messageDiv.style.color = '#ef4444';
    }
}

// Запуск
console.log('🚀 app.js: Запуск init()...');
init();
console.log('✅ app.js: Скрипт загружен полностью');
