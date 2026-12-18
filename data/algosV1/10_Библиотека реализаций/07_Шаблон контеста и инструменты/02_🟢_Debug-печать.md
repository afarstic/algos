# Debug-печать

**Уровень:** 🟢 база
**Путь:** Блок 10 «Библиотека реализаций» → Тема 7 «Шаблон контеста и инструменты»
**Статус:** ✅ конспект заполнен

## Краткое описание
Debug-печать: макросы вывода переменных в `cerr`, отключаемые при сдаче.

## Идея
Макрос `dbg(x)` выводит имя и значение в `cerr` только при определённом `LOCAL`. Для контейнеров — шаблонные перегрузки вывода. Удобно запускать локально с `-DLOCAL`.

## Реализация
```cpp
#ifdef LOCAL
#define dbg(...) cerr << "[" << #__VA_ARGS__ << "]: ", dbgOut(__VA_ARGS__)
template<class T> void dbgOut(const T &x) { cerr << x << '\n'; }
template<class T, class... A> void dbgOut(const T &x, const A &...a) { cerr << x << ", "; dbgOut(a...); }
template<class T> ostream &operator<<(ostream &o, const vector<T> &v) { o << "["; for (size_t i = 0; i < v.size(); i++) o << (i ? ", " : "") << v[i]; return o << "]"; }
#else
#define dbg(...)
#endif
```

## Сложность
O(1) в обычной сборке.

## Ловушки
- Не оставлять вывод в `cout`
- Макрос с запятыми — через `__VA_ARGS__`
- Следить, чтобы `dbg` не менял состояние программы
