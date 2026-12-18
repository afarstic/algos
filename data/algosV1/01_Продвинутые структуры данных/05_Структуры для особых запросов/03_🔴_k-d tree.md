# k-d tree

**Уровень:** 🔴 закл
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 5 «Структуры для особых запросов»
**Статус:** ✅ конспект заполнен

## Краткое описание
k-d дерево — разбиение точек плоскости (пространства) по очереди по осям; ускоряет поиск ближайшего соседа и запросы на прямоугольнике.

## Идея
Строим рекурсивно: выбираем ось, берём медиану через `nth_element`, делим на левую и правую половины. Запрос ближайшей точки: спускаемся в ближайшую к запросу половину, затем проверяем вторую, только если расстояние до разделяющей гиперплоскости меньше текущего лучшего. Средняя стоимость для случайных данных O(log n), запрос прямоугольника в худшем O(√n) в 2D.

## Реализация
```cpp
struct P { ll x, y; };
vector<P> pts;
void build(int l, int r, int d) {
    if (r - l <= 1) return;
    int m = (l + r) / 2;
    nth_element(pts.begin() + l, pts.begin() + m, pts.begin() + r,
                [&](const P &a, const P &b) { return d ? a.y < b.y : a.x < b.x; });
    build(l, m, d ^ 1); build(m + 1, r, d ^ 1);
}
void nearest(int l, int r, int d, const P &q, ll &best) {
    if (l >= r) return;
    int m = (l + r) / 2; const P &p = pts[m];
    ll dx = p.x - q.x, dy = p.y - q.y;
    if (p.x != q.x || p.y != q.y) best = min(best, dx * dx + dy * dy);
    ll diff = d ? q.y - p.y : q.x - p.x;
    if (diff <= 0) { nearest(l, m, d ^ 1, q, best); if (diff * diff < best) nearest(m + 1, r, d ^ 1, q, best); }
    else { nearest(m + 1, r, d ^ 1, q, best); if (diff * diff < best) nearest(l, m, d ^ 1, q, best); }
}
```

## Сложность
Построение O(n log n), NN в среднем O(log n), в худшем O(n).

## Ловушки
- Вырожденные данные (много одинаковых координат) ухудшают дерево
- Сравнение расстояний в квадратах без `sqrt`
- Для динамики нужны перестройки (scapegoat/Bentley–Saxe)
