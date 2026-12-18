import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const algosDir = path.join(__dirname, 'data', 'algos');

console.log('🔍 Сканирую все файлы и встраиваю содержимое...\n');

// Рекурсивно получаем все .md файлы с их структурой И СОДЕРЖИМЫМ
function scanDirectory(dir, baseDir = dir) {
    const items = fs.readdirSync(dir);
    let result = [];

    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            const folderMatch = item.match(/^(\d+)_(.+)$/);
            if (folderMatch) {
                result.push({
                    type: 'folder',
                    id: folderMatch[1],
                    name: folderMatch[2],
                    path: path.relative(baseDir, fullPath),
                    children: scanDirectory(fullPath, baseDir)
                });
            }
        } else if (item.endsWith('.md') && !['PROGRESS.md', 'README.md', 'STATUS.md'].includes(item)) {
            const fileMatch = item.match(/^(\d+)_([🟢🟡🔴⚫]+)_(.+)\.md$/);
            if (fileMatch) {
                // ЧИТАЕМ СОДЕРЖИМОЕ ФАЙЛА
                const content = fs.readFileSync(fullPath, 'utf-8');

                result.push({
                    type: 'file',
                    num: fileMatch[1],
                    difficulty: fileMatch[2],
                    name: fileMatch[3],
                    path: path.relative(baseDir, fullPath).replace(/\\/g, '/'),
                    content: content  // Встраиваем содержимое!
                });
            }
        }
    }

    return result;
}

const structure = scanDirectory(algosDir);

// Преобразуем структуру в формат для приложения
function buildStructure(items, sectionId = '') {
    let sections = [];

    items.forEach(item => {
        if (item.type === 'folder') {
            const currentId = sectionId ? `${sectionId}.${item.id}` : item.id;

            // Это секция (верхний уровень)
            if (!sectionId) {
                const subsections = item.children.filter(c => c.type === 'folder').map(subsec => {
                    const algos = subsec.children.filter(c => c.type === 'file').map(file => ({
                        id: `${item.id}.${subsec.id}.${file.num}`,
                        name: file.name,
                        difficulty: file.difficulty,
                        path: file.path,
                        content: file.content,  // Встроенное содержимое
                        section: item.name,
                        subsection: subsec.name
                    }));

                    return {
                        id: `${item.id}.${subsec.id}`,
                        name: subsec.name,
                        algos
                    };
                });

                sections.push({
                    id: item.id,
                    name: item.name,
                    subsections
                });
            }
        }
    });

    return sections;
}

const finalStructure = buildStructure(structure);

// Подсчитываем статистику
let totalAlgos = 0;
let totalSize = 0;
let byDifficulty = { '🟢': 0, '🟡': 0, '🔴': 0, '⚫': 0 };

finalStructure.forEach(section => {
    section.subsections.forEach(subsec => {
        subsec.algos.forEach(algo => {
            totalAlgos++;
            totalSize += algo.content.length;
            byDifficulty[algo.difficulty]++;
        });
    });
});

console.log('✅ Структура построена!\n');
console.log('📊 Статистика:');
console.log(`   Секций: ${finalStructure.length}`);
console.log(`   Подсекций: ${finalStructure.reduce((sum, s) => sum + s.subsections.length, 0)}`);
console.log(`   Всего алгоритмов: ${totalAlgos}`);
console.log(`   🟢 База: ${byDifficulty['🟢']}`);
console.log(`   🟡 Регион: ${byDifficulty['🟡']}`);
console.log(`   🔴 Закл: ${byDifficulty['🔴']}`);
console.log(`   ⚫ Хардкор: ${byDifficulty['⚫']}`);
console.log(`   📦 Общий размер контента: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);

// Генерируем JS файл
const jsContent = `// Автоматически сгенерировано из структуры папок
// Содержимое всех файлов встроено для работы без сервера
const ALGO_STRUCTURE = ${JSON.stringify(finalStructure, null, 2)};
`;

const outputPath = path.join(__dirname, 'algo-structure.js');
fs.writeFileSync(outputPath, jsContent, 'utf-8');

console.log('\n✅ Файл algo-structure.js создан!');
console.log(`📁 Размер файла: ${(fs.statSync(outputPath).size / 1024 / 1024).toFixed(2)} MB`);
