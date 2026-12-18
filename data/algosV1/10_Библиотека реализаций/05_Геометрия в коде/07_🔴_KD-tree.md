# KD-tree

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 5 «Геометрия в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
k-d дерево: построение по `nth_element` и запрос ближайшей точки с отсечением за O(log n) в среднем.

## Идея
Рекурсивное деление по медиане чередующихся осей; в запросе сначала ближняя половина, дальняя — только если расстояние до разделяющей плоскости меньше текущего лучшего.

## Реализация
```cpp
struct KD { vector<P> pts; void build(int l, int r, int d) { if (r - l <= 1) return; int m = (l + r) / 2; nth_element(pts.begin() + l, pts.begin() + m, pts.begin() + r, [&](P a, P b) { return d ? a.y < b.y : a.x < b.x; }); build(l, m, d ^ 1); build(m + 1, r, d ^ 1); }
    void nearest(int l, int r, int d, const P &q, ll &best) const { if (l >= r) return; int m = (l + r) / 2; const P &p = pts[m]; ll dx = p.x - q.x, dy = p.y - q.y; if (!(p == q)) best = min(best, dx * dx + dy * dy); ll diff = d ? q.y - p.y : q.x - p.x; if (diff <= 0) { nearest(l, m, d ^ 1, q, best); if (diff * diff < best) nearest(m + 1, r, d ^ 1, q, best); } else { nearest(m + 1, r, d ^ 1, q, best); if (diff * diff < best) nearest(l, m, d ^ 1, q, best); } } };
```

## Сложность
Построение O(n log n), запрос O(log n) в среднем.

## Ловушки
- Вырожденные данные (одинаковые координаты)
- Исключить саму точку при поиске соседа
- Для `k` ближайших — куча
