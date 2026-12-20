# ⚙️ Инструкция по настройке авторизации

## Шаг 1: Создайте GitHub Personal Access Token

1. Откройте: https://github.com/settings/tokens
2. Нажмите **Generate new token (classic)**
3. Имя: `algos-auth`
4. Срок: **No expiration**
5. Права: только **gist** ✓
6. **Generate token** → Скопируйте токен!

## Шаг 2: Создайте секретный Gist

1. Откройте: https://gist.github.com
2. **Create secret gist**
   - Filename: `users.json`
   - Content:
   ```json
   {
     "users": {},
     "progress": {}
   }
   ```
3. Скопируйте ID из URL (например: `abc123def456`)

## Шаг 3: Настройте auth.js

Откройте `auth.js` в редакторе и замените:

```javascript
this.GIST_ID = 'YOUR_GIST_ID'; // ← Вставьте ID gist
this.GITHUB_TOKEN = 'YOUR_GITHUB_TOKEN'; // ← Вставьте токен
```

## Шаг 4: Включите GitHub Pages

1. Откройте: https://github.com/afarstic/algos/settings/pages
2. Source: **main** branch, **(root)** folder
3. **Save**

✅ Готово! Через 1-2 минуты сайт будет доступен по адресу:
**https://afarstic.github.io/algos/**

## ⚠️ Важно

После настройки токенов:
1. НЕ коммитьте auth.js с реальными токенами в публичный репозиторий
2. Либо сделайте репозиторий приватным
3. Либо раскомментируйте `# auth.js` в `.gitignore`

## 🔒 Безопасность

- Пароли хешируются SHA-256 + соль
- Данные в приватном Gist
- Минимальные требования: ник ≥ 3 символа, пароль ≥ 6 символов
