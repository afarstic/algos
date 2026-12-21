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
                let content = algo.content || '# Нет содержимого\n\nФайл пустой.';

                // Обрабатываем внутренние ссылки на алгоритмы
                content = processAlgoLinks(content);

                return content;
            }
        }
    }

    return '# Файл не найден\n\nАлгоритм не найден в структуре.';
}

// Обработка ссылок на другие алгоритмы
function processAlgoLinks(content) {
    // Паттерн: =/=путь к файлу=/=
    const linkPattern = new RegExp('=/=([^=]+)=/=', 'g');

    return content.replace(linkPattern, (match, filePath) => {
        // Извлекаем путь к файлу
        const cleanPath = filePath.trim();

        // Находим алгоритм по пути к файлу
        const algoId = findAlgoByPath(cleanPath);

        if (algoId) {
            // Получаем название алгоритма
            const algoName = getAlgoNameById(algoId);
            // Возвращаем markdown ссылку с специальным классом
            return `[📌 ${algoName}](javascript:void(0) "Перейти к алгоритму"){.algo-link data-algo-id="${algoId}"}`;
        } else {
            // Если не найден - просто текст
            return `\`${cleanPath}\` (не найден)`;
        }
    });
}

// Поиск ID алгоритма по пути к файлу
function findAlgoByPath(filePath) {
    // Нормализуем путь: убираем data/algos/ в начале если есть
    const normalizedPath = filePath.replace(/^data\/algos\//, '').trim();

    for (const section of structure) {
        for (const subsec of section.subsections) {
            for (const algo of subsec.algos) {
                // Проверяем точное совпадение пути
                if (algo.path === normalizedPath) {
                    return algo.id;
                }
                // Проверяем частичное совпадение (если путь содержит имя файла)
                if (algo.path && algo.path.includes(normalizedPath)) {
                    return algo.id;
                }
                // Проверяем по имени файла в конце пути
                const fileName = normalizedPath.split('/').pop();
                if (algo.path && algo.path.includes(fileName)) {
                    return algo.id;
                }
                // Проверяем по ID алгоритма
                if (normalizedPath.includes(algo.id)) {
                    return algo.id;
                }
            }
        }
    }
    return null;
}

// Получение названия алгоритма по ID
function getAlgoNameById(algoId) {
    for (const section of structure) {
        for (const subsec of section.subsections) {
            const algo = subsec.algos.find(a => a.id === algoId);
            if (algo) {
                return algo.name;
            }
        }
    }
    return 'Неизвестный алгоритм';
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

    // Обработка кликов по внутренним ссылкам на алгоритмы
    document.querySelectorAll('.algo-link').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const algoId = link.getAttribute('data-algo-id');
            if (algoId) {
                console.log(`🔗 Переход к алгоритму: ${algoId}`);
                showAlgo(algoId);
            }
        });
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
        console.log('📥 init: Парсинг структуры алгоритмов...');
        await parseProgress();
        console.log('✅ init: Структура распарсена');

        console.log('📥 init: Загрузка прогресса...');
        await loadProgress();
        console.log('✅ init: Прогресс загружен');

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
    const logoutBtn = document.getElementById('logout-btn');
    const hideCompletedBtn = document.getElementById('hide-completed-btn');
    const exportBtn = document.getElementById('export-btn');
    const importBtn = document.getElementById('import-btn');
    const tokenBtn = document.getElementById('token-btn');
    if (authSystem.isAuthenticated()) {
        logoutBtn.style.display = 'inline-flex';
        hideCompletedBtn.style.display = 'inline-flex';
        exportBtn.style.display = 'inline-flex';
        importBtn.style.display = 'inline-flex';
        tokenBtn.style.display = 'inline-flex';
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
            <h1 style="text-align: center; margin-bottom: 20px; font-size: 2.2rem; font-weight: 700;">🔐 Afarstic Algos</h1>
            <p style="text-align: center; color: var(--text-secondary); margin-bottom: 40px; font-size: 0.95rem;">Введите ключ доступа</p>

            <input type="password" id="access-key" placeholder="Ключ доступа" style="width: 100%; padding: 14px 16px; margin-bottom: 20px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: 10px; color: var(--text-primary); font-size: 1rem; outline: none; transition: border-color 0.3s; font-family: monospace; letter-spacing: 2px;">
            <button class="btn" onclick="handleAccessKey()" style="width: 100%; padding: 16px; background: var(--accent); color: var(--bg-primary); font-weight: 700; font-size: 1.05rem; justify-content: center; border: none;">Войти</button>

            <div id="auth-message" style="margin-top: 20px; padding: 14px; border-radius: 10px; text-align: center; display: none; font-weight: 500;"></div>
        </div>
    `;

    // Enter для входа
    document.getElementById('access-key').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAccessKey();
        }
    });
}

// Обработка ввода ключа доступа
async function handleAccessKey() {
    console.log('🔑 handleAccessKey: Проверка ключа...');
    const key = document.getElementById('access-key').value.trim();
    const messageDiv = document.getElementById('auth-message');

    if (!key) {
        messageDiv.textContent = 'Введите ключ доступа';
        messageDiv.style.background = 'rgba(239, 68, 68, 0.2)';
        messageDiv.style.color = '#ef4444';
        messageDiv.style.display = 'block';
        return;
    }

    messageDiv.textContent = 'Проверка...';
    messageDiv.style.background = 'rgba(234, 179, 8, 0.2)';
    messageDiv.style.color = '#eab308';
    messageDiv.style.display = 'block';

    const result = await authSystem.login(key);

    if (result.success) {
        console.log('✅ handleAccessKey: Доступ разрешён!');
        messageDiv.textContent = 'Доступ разрешён ✓';
        messageDiv.style.background = 'rgba(34, 197, 94, 0.2)';
        messageDiv.style.color = '#22c55e';
        setTimeout(() => {
            init();
        }, 500);
    } else {
        console.error('❌ handleAccessKey: Неверный ключ');
        messageDiv.textContent = result.message;
        messageDiv.style.background = 'rgba(239, 68, 68, 0.2)';
        messageDiv.style.color = '#ef4444';
        document.getElementById('access-key').value = '';
        document.getElementById('access-key').focus();
    }
}

// Установка GitHub токена
function setGitHubToken() {
    const currentToken = sessionStorage.getItem('github_token');
    const message = currentToken
        ? 'GitHub токен установлен. Введите новый токен или оставьте пустым для удаления:'
        : 'Введите GitHub токен для автосохранения (Personal Access Token с правами на repo):';

    const token = prompt(message, '');

    if (token === null) {
        // Пользователь нажал "Отмена"
        return;
    }

    if (token.trim() === '') {
        // Удаление токена
        sessionStorage.removeItem('github_token');
        alert('GitHub токен удалён. Автосохранение отключено.');
        console.log('🔑 GitHub токен удалён');
    } else {
        // Установка нового токена
        sessionStorage.setItem('github_token', token.trim());
        alert('GitHub токен установлен! Прогресс будет автоматически сохраняться на GitHub.');
        console.log('✅ GitHub токен установлен');
    }
}

// Запуск
console.log('🚀 app.js: Запуск init()...');
init();
console.log('✅ app.js: Скрипт загружен полностью');

// Экспорт прогресса
function exportProgress() {
    authSystem.exportProgress();
}

// Импорт прогресса
async function handleImport(file) {
    if (!file) return;

    try {
        await authSystem.importProgress(file);
        alert('✅ Прогресс успешно импортирован! Страница будет перезагружена.');
        location.reload();
    } catch (error) {
        alert('❌ Ошибка импорта: ' + error.message);
    }
}
