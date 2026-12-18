# Delaunay

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 5 «Геометрия в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Триангуляция Делоне (инкрементальный алгоритм Бойера–Ватсона) для небольших наборов точек за O(n²) в простой реализации.

## Идея
Супертреугольник вокруг точек; для каждой новой точки находим треугольники, чья описанная окружность содержит точку («плохие»), удаляем их, ограничиваем полость рёбрами и соединяем с точкой. В конце убираем треугольники с вершинами супертреугольника.

## Реализация
```cpp
bool inCircle(P a, P b, P c, P d) { __int128 ax = a.x - d.x, ay = a.y - d.y, bx = b.x - d.x, by = b.y - d.y, cx = c.x - d.x, cy = c.y - d.y; __int128 det = (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay); return det > 0; }
struct Tri { int a, b, c; };
vector<Tri> delaunay(vector<P> pts) { int n = pts.size(); /* добавить три вершины супертреугольника */ vector<Tri> tris = {{n, n + 1, n + 2}}; for (int i = 0; i < n; i++) { vector<Tri> bad, keep; for (auto &t : tris) (inCircle(pts[t.a], pts[t.b], pts[t.c], pts[i]) ? bad : keep).push_back(t); map<pair<int, int>, int> edges; for (auto &t : bad) for (auto [u, v] : {make_pair(t.a, t.b), make_pair(t.b, t.c), make_pair(t.c, t.a)}) edges[{min(u, v), max(u, v)}]++; for (auto &[e, c] : edges) if (c == 1) keep.push_back({e.first, e.second, i}); tris = keep; } return tris; /* затем удалить треугольники с индексами >= n */ }
```

## Сложность
O(n²) в этой реализации, O(n log n) с локализацией.

## Ловушки
- Ориентация треугольников для `inCircle`
- Супертреугольник достаточно большой (и в `pts` добавлены его вершины)
- Коллинеарные/конциклические точки
