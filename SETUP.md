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

## Шаг 3: Настройте config.js

1. Скопируйте файл `config.example.js` → `config.js`
2. Откройте `config.js` в редакторе и замените:

```javascript
window.AUTH_CONFIG = {
    GIST_ID: '4c07a26f5b435c13d955cd46919e86e5', // ← Ваш ID gist
    GITHUB_TOKEN: 'ghp_...' // ← Ваш токен
};
```

**⚠️ Важно:** Файл `config.js` добавлен в `.gitignore` и НЕ будет закоммичен.

## Шаг 4: Включите GitHub Pages

1. Откройте: https://github.com/afarstic/algos/settings/pages
2. Source: **main** branch, **(root)** folder
3. **Save**

✅ Готово! Через 1-2 минуты сайт будет доступен по адресу:
**https://afarstic.github.io/algos/**

## ⚠️ Важно

Файл `config.js` с токенами:
1. ✅ Уже добавлен в `.gitignore`
2. ✅ НЕ будет закоммичен в репозиторий
3. ✅ Нужен только для локальной работы

Для GitHub Pages создайте публичную версию без токенов или используйте другой подход.

## 🔒 Безопасность

- Пароли хешируются SHA-256 + соль
- Данные в приватном Gist
- Минимальные требования: ник ≥ 3 символа, пароль ≥ 6 символов
