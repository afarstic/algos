# 🚀 Инструкция по деплою Cloudflare Worker

## Что изменилось

1. **Прогресс теперь сохраняется на сервере** (Cloudflare Worker + GitHub Gist)
2. **Убрана информация о пользователе** из интерфейса (остался только ключ доступа)
3. **Список алгоритмов показывается только после входа** (не открывается пустым)

## Деплой обновлённого Worker

### Вариант 1: Через Cloudflare Dashboard (рекомендуется)

1. Откройте [Cloudflare Dashboard → Workers & Pages](https://dash.cloudflare.com/)
2. Найдите Worker `algos-auth`
3. Нажмите **Quick Edit**
4. Скопируйте содержимое файла `cloudflare-worker-deploy/worker.js`
5. Вставьте в редактор
6. Нажмите **Save and Deploy**

### Вариант 2: Через Wrangler CLI

```bash
cd cloudflare-worker-deploy
wrangler deploy
```

## Проверка переменных окружения

Убедитесь, что в настройках Worker установлены:

- `GIST_ID` - ID вашего GitHub Gist
- `GITHUB_TOKEN` - Personal Access Token с правами на gist

## Структура данных в Gist

Файл `users.json` должен иметь структуру:

```json
{
  "progress": {
    "01.01.01": true,
    "01.01.02": false
  }
}
```

**Важно:** Больше не нужно поле `users`, теперь только `progress`.

## Тестирование

После деплоя проверьте:

1. ✅ Форма авторизации появляется сразу
2. ✅ После ввода правильного ключа показывается список алгоритмов
3. ✅ Прогресс сохраняется и загружается с сервера
4. ✅ При выходе и повторном входе прогресс сохраняется

## Текущий ключ доступа

Текущий SHA-256 хэш ключа: `fe74019de3adeef2cb20ee630d359507e5a73c8502cdd0e6825cb76694aa5048`

Чтобы изменить ключ:
1. Сгенерируйте новый SHA-256 хэш вашего ключа
2. Замените `ACCESS_KEY_HASH` в `auth.js`

Генерация хэша:
```javascript
const crypto = require('crypto');
const key = 'ваш_новый_ключ';
const hash = crypto.createHash('sha256').update(key).digest('hex');
console.log(hash);
```

## API Endpoints

- `GET /load` - загрузить прогресс
- `POST /save` - сохранить прогресс (тело: `{"progress": {...}}`)
