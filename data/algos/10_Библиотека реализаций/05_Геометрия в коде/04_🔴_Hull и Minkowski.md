# Hull и Minkowski

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 5 «Геометрия в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Выпуклая оболочка (Эндрю) и сумма Минковского двух выпуклых многоугольников за O(n log n) и O(n + m).

## Идея
Оболочка: сортировка и две цепочки стеком. Минковский: нормализация начальных вершин (нижняя левая) и слияние рёбер по полярному углу.

## Реализация
```cpp
vector<P> hull(vector<P> pts) { sort(pts.begin(), pts.end()); pts.erase(unique(pts.begin(), pts.end()), pts.end()); int n = pts.size(); if (n < 3) return pts; vector<P> h(2 * n); int k = 0; for (int i = 0; i < n; i++) { while (k >= 2 && cross3(h[k - 2], h[k - 1], pts[i]) <= 0) k--; h[k++] = pts[i]; } for (int i = n - 2, t = k + 1; i >= 0; i--) { while (k >= t && cross3(h[k - 2], h[k - 1], pts[i]) <= 0) k--; h[k++] = pts[i]; } h.resize(k - 1); return h; }
vector<P> minkowski(vector<P> A, vector<P> B) { auto norm = [](vector<P> &v) { rotate(v.begin(), min_element(v.begin(), v.end(), [](P a, P b) { return make_pair(a.y, a.x) < make_pair(b.y, b.x); }), v.end()); }; norm(A); norm(B); A.push_back(A[0]); A.push_back(A[1]); B.push_back(B[0]); B.push_back(B[1]); vector<P> res; size_t i = 0, j = 0; while (i < A.size() - 2 || j < B.size() - 2) { res.push_back(A[i] + B[j]); ll c = (A[i + 1] - A[i]).cross(B[j + 1] - B[j]); if (c >= 0 && i < A.size() - 2) i++; if (c <= 0 && j < B.size() - 2) j++; } return res; }
```

## Сложность
O(n log n) и O(n + m).

## Ловушки
- `<= 0` убирает коллинеарные точки
- Ориентация против часовой
- Для оболочки менее 3 точек — вырожденный случай
