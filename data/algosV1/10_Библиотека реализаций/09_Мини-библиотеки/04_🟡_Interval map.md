# Interval map

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Карта интервалов (interval map): присваивание значения отрезку и запрос значения в точке на `std::map`.

## Идея
Ключ — левая граница, значение — пара (правая граница, значение). Присваивание на `[l, r]` разрезает перекрывающиеся интервалы, удаляет внутренние и вставляет новый. Амортизированно O(log n).

## Реализация
```cpp
map<int, pair<int, int>> m;                                  // l -> (r, value)
void assignRange(int l, int r, int val) { auto it = m.upper_bound(l); if (it != m.begin()) { auto p = prev(it); if (p->second.first >= l) { int pr = p->second.first, pv = p->second.second; p->second.first = l - 1; if (pr > r) m[r + 1] = {pr, pv}; } } it = m.lower_bound(l); while (it != m.end() && it->first <= r) { if (it->second.first > r) m[r + 1] = {it->second.first, it->second.second}; it = m.erase(it); } m[l] = {r, val}; }
int valueAt(int x) { auto it = m.upper_bound(x); if (it == m.begin()) return -1; --it; return it->second.first >= x ? it->second.second : -1; }
```

## Сложность
Амортизированно O(log n).

## Ловушки
- Границы включающие
- Обрезка крайних интервалов
- Склейка соседних с одинаковым значением — по необходимости
