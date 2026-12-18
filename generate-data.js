import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const progressPath = path.join(__dirname, 'data', 'algos', 'PROGRESS.md');
const outputPath = path.join(__dirname, 'progress-data.js');

console.log('📖 Читаем PROGRESS.md...');
const content = fs.readFileSync(progressPath, 'utf-8');
const lines = content.split('\n');

console.log(`✅ Прочитано ${lines.length} строк`);
console.log('📝 Генерируем progress-data.js...');

const jsContent = `const PROGRESS_LINES = ${JSON.stringify(lines, null, 2)};
`;

fs.writeFileSync(outputPath, jsContent, 'utf-8');

console.log('✅ Файл progress-data.js создан!');
console.log(`📊 Всего строк: ${lines.length}`);
