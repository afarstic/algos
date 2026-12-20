import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

const algosDir = path.join(__dirname, 'data', 'algos');

// Рекурсивное сканирование директории
function scanDirectory(dir, baseDir = dir) {
    const items = fs.readdirSync(dir);
    let result = [];

    for (const item of items) {
        // Пропускаем .obsidian и другие служебные папки
        if (item.startsWith('.')) continue;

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
                result.push({
                    type: 'file',
                    num: fileMatch[1],
                    difficulty: fileMatch[2],
                    name: fileMatch[3],
                    path: path.relative(baseDir, fullPath).replace(/\\/g, '/')
                });
            }
        }
    }

    return result;
}

// Построение структуры для клиента
function buildStructure(items) {
    let sections = [];

    items.forEach(item => {
        if (item.type === 'folder') {
            const subsections = item.children.filter(c => c.type === 'folder').map(subsec => {
                const algos = subsec.children.filter(c => c.type === 'file').map(file => ({
                    id: `${item.id}.${subsec.id}.${file.num}`,
                    name: file.name,
                    difficulty: file.difficulty,
                    path: file.path,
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
    });

    return sections;
}

// Middleware для CORS и статики
app.use(express.static(__dirname));
app.use(express.json());

// API: получить структуру
app.get('/api/structure', (req, res) => {
    try {
        console.log('📂 Загружаем структуру алгоритмов...');
        const scanned = scanDirectory(algosDir);
        const structure = buildStructure(scanned);

        // Статистика
        let totalAlgos = 0;
        let byDifficulty = { '🟢': 0, '🟡': 0, '🔴': 0, '⚫': 0 };

        structure.forEach(section => {
            section.subsections.forEach(subsec => {
                subsec.algos.forEach(algo => {
                    totalAlgos++;
                    byDifficulty[algo.difficulty]++;
                });
            });
        });

        console.log(`✅ Загружено: ${totalAlgos} алгоритмов`);
        console.log(`   🟢 База: ${byDifficulty['🟢']}`);
        console.log(`   🟡 Регион: ${byDifficulty['🟡']}`);
        console.log(`   🔴 Закл: ${byDifficulty['🔴']}`);
        console.log(`   ⚫ Хардкор: ${byDifficulty['⚫']}`);

        res.json({ structure, stats: byDifficulty });
    } catch (error) {
        console.error('❌ Ошибка загрузки структуры:', error);
        res.status(500).json({ error: error.message });
    }
});

// API: получить содержимое алгоритма
app.get('/api/algo/:path(*)', (req, res) => {
    try {
        const algoPath = req.params.path;
        const fullPath = path.join(algosDir, algoPath);

        // Проверка безопасности: файл должен быть внутри algosDir
        const resolvedPath = path.resolve(fullPath);
        const resolvedBaseDir = path.resolve(algosDir);

        if (!resolvedPath.startsWith(resolvedBaseDir)) {
            return res.status(403).json({ error: 'Access denied' });
        }

        if (!fs.existsSync(fullPath)) {
            return res.status(404).json({ error: 'File not found' });
        }

        const content = fs.readFileSync(fullPath, 'utf-8');
        console.log(`📄 Загружен: ${algoPath}`);

        res.json({ content });
    } catch (error) {
        console.error('❌ Ошибка загрузки алгоритма:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`\n🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📂 Папка с алгоритмами: ${algosDir}\n`);
});
