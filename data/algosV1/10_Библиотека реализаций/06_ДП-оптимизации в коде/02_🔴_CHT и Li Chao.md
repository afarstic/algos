# CHT и Li Chao

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 6 «ДП-оптимизации в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
CHT (монотонная) и Li Chao в ДП: ускорение переходов `dp[i] = min_j (dp[j] + b[j] · a[i])`.

## Идея
Монотонные наклоны и запросы — дек и указатель (амортизированно O(1)); произвольные запросы — бинпоиск по оболочке или Li Chao. Сравнение пересечений через `__int128`.

## Реализация
```cpp
struct Line { ll k, b; ll eval(ll x) const { return k * x + b; } };
struct CHT { deque<Line> h; bool bad(Line a, Line b, Line c) { return (__int128)(c.b - a.b) * (a.k - b.k) <= (__int128)(b.b - a.b) * (a.k - c.k); }          // убывающие k, минимум
    void add(Line l) { while (h.size() >= 2 && bad(h[h.size() - 2], h.back(), l)) h.pop_back(); h.push_back(l); }
    ll query(ll x) { while (h.size() >= 2 && h[0].eval(x) >= h[1].eval(x)) h.pop_front(); return h[0].eval(x); } };
// ДП: dp[0] = 0; add({b[0], dp[0]}); for i: dp[i] = query(a[i]); add({b[i], dp[i]});
```

## Сложность
Амортизированно O(1) на операцию.

## Ловушки
- Монотонность наклонов и запросов обязательна
- Для произвольных запросов — Li Chao
- Одинаковые наклоны: оставлять лучшую
