const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'users.json');

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Загрузка прогресса
app.get('/api/load', async (req, res) => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        const json = JSON.parse(data);
        res.json(json);
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        res.json({ progress: {} });
    }
});

// Сохранение прогресса
app.post('/api/save', async (req, res) => {
    try {
        const { progress } = req.body;
        const data = { progress };
        await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
        console.log('✅ Прогресс сохранён');
        res.json({ success: true });
    } catch (error) {
        console.error('❌ Ошибка сохранения:', error);
        res.status(500).json({ error: 'Failed to save progress' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});
