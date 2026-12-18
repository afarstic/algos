# Closest pair

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 5 «Геометрия в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Ближайшая пара точек: разделяй-и-властвуй с полосой за O(n log n).

## Идея
Сортировка по `x`, рекурсивное решение половин, полоса шириной `2d` вокруг разреза сортируется по `y` (слиянием) и сравнивает каждую точку с ограниченным числом соседей. Возвращает минимальное квадрат расстояния для целых координат.

## Реализация
```cpp
ll closest(vector<P> &p, int l, int r, vector<P> &buf) {
    if (r - l <= 3) { ll d = LLONG_MAX; for (int i = l; i < r; i++) for (int j = i + 1; j < r; j++) d = min(d, (p[i] - p[j]).dot(p[i] - p[j])); sort(p.begin() + l, p.begin() + r, [](P a, P b) { return a.y < b.y; }); return d; }
    int m = (l + r) / 2; ll midx = p[m].x; ll d = min(closest(p, l, m, buf), closest(p, m, r, buf)); inplace_merge(p.begin() + l, p.begin() + m, p.begin() + r, [](P a, P b) { return a.y < b.y; });
    buf.clear(); for (int i = l; i < r; i++) if ((p[i].x - midx) * (p[i].x - midx) < d) { for (int j = (int)buf.size() - 1; j >= 0 && (p[i].y - buf[j].y) * (p[i].y - buf[j].y) < d; j--) d = min(d, (p[i] - buf[j]).dot(p[i] - buf[j])); buf.push_back(p[i]); }
    return d;
}
// вызов: sort(p.begin(), p.end()); closest(p, 0, n, buf)
```

## Сложность
O(n log n).

## Ловушки
- Исходно сортировка по `x`
- Квадраты расстояний — без `sqrt`
- Одинаковые точки дают 0
