import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const algosDir = path.join(__dirname, 'data', 'algos');
const progressPath = path.join(algosDir, 'PROGRESS.md');

console.log('🔍 Сканирую файлы в data/algos/...\n');

// Рекурсивно получаем все .md файлы
function getAllMdFiles(dir, baseDir = dir) {
    let files = [];
    const items = fs.readdirSync(dir);

    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            files = files.concat(getAllMdFiles(fullPath, baseDir));
        } else if (item.endsWith('.md') && !['PROGRESS.md', 'README.md', 'STATUS.md'].includes(item)) {
            const relativePath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
            files.push(relativePath);
        }
    }

    return files;
}

const allFiles = getAllMdFiles(algosDir);
console.log(`📁 Всего .md файлов найдено: ${allFiles.length}\n`);

// Парсим PROGRESS.md
const progressContent = fs.readFileSync(progressPath, 'utf-8');
const progressLines = progressContent.split('\n');

const regex = /^- \[ \] ([🟢🟡🔴⚫]+) (\d+)\.(\d+)\.(\d+) (.+)$/;
let algorithms = [];
let currentSection = null;
let currentSubsection = null;

progressLines.forEach(line => {
    if (line.match(/^## \d+\. /)) {
        const match = line.match(/^## (\d+)\. (.+)$/);
        if (match) {
            currentSection = { id: match[1], name: match[2] };
        }
    } else if (line.match(/^### \d+\.\d+ /)) {
        const match = line.match(/^### (\d+)\.(\d+) (.+)$/);
        if (match && currentSection) {
            currentSubsection = { id: `${match[1]}.${match[2]}`, name: match[3] };
        }
    } else {
        const match = line.match(regex);
        if (match && currentSection && currentSubsection) {
            const [sec, subsec, num] = [`${match[2]}`, `${match[3]}`, `${match[4]}`];
            const sectionFolder = `${sec.padStart(2, '0')}_${currentSection.name}`;
            const subsectionFolder = `${subsec.padStart(2, '0')}_${currentSubsection.name}`;
            const algoFile = `${num.padStart(2, '0')}_${match[1]}_${match[5]}.md`;
            const expectedPath = `${sectionFolder}/${subsectionFolder}/${algoFile}`;

            algorithms.push({
                id: `${sec}.${subsec}.${num}`,
                difficulty: match[1],
                name: match[5],
                expectedPath
            });
        }
    }
});

console.log(`📋 Алгоритмов в PROGRESS.md: ${algorithms.length}\n`);

// Находим файлы которых нет в PROGRESS.md
const expectedPaths = new Set(algorithms.map(a => a.expectedPath));
const unusedFiles = allFiles.filter(file => !expectedPaths.has(file));

console.log('=== ФАЙЛЫ НЕ УПОМЯНУТЫЕ В PROGRESS.MD ===\n');
if (unusedFiles.length === 0) {
    console.log('✅ Все файлы используются!\n');
} else {
    console.log(`⚠️ Найдено ${unusedFiles.length} неиспользуемых файлов:\n`);
    unusedFiles.forEach(file => {
        console.log(`  ${file}`);
    });
}

// Находим алгоритмы из PROGRESS.md для которых нет файлов
const fileSet = new Set(allFiles);
const missingFiles = algorithms.filter(a => !fileSet.has(a.expectedPath));

console.log('\n=== ФАЙЛЫ ИЗ PROGRESS.MD КОТОРЫХ НЕТ НА ДИСКЕ ===\n');
if (missingFiles.length === 0) {
    console.log('✅ Все файлы существуют!\n');
} else {
    console.log(`❌ Найдено ${missingFiles.length} отсутствующих файлов:\n`);
    missingFiles.forEach(a => {
        console.log(`  ${a.id} ${a.difficulty} ${a.name}`);
        console.log(`    Ожидается: ${a.expectedPath}\n`);
    });
}

console.log('=== ИТОГО ===');
console.log(`Файлов на диске: ${allFiles.length}`);
console.log(`Алгоритмов в PROGRESS.md: ${algorithms.length}`);
console.log(`Неиспользуемых файлов: ${unusedFiles.length}`);
console.log(`Отсутствующих файлов: ${missingFiles.length}`);
