# Point и предикаты

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 5 «Геометрия в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Структура точки и базовые предикаты геометрии в целых числах: ориентация, скалярное/векторное произведение, сортировка по углу.

## Идея
Все предикаты без `eps` при целых координатах: `cross`, `dot`, `sgn`. Для координат до 10⁹ произведения требуют `__int128` или `ll` при координатах до 10⁹ (разности до 2·10⁹, произведения до 4·10¹⁸ — на границе `ll`).

## Реализация
```cpp
struct P { ll x, y; P operator+(P o) const { return {x + o.x, y + o.y}; } P operator-(P o) const { return {x - o.x, y - o.y}; } ll dot(P o) const { return x * o.x + y * o.y; } ll cross(P o) const { return x * o.y - y * o.x; } bool operator<(P o) const { return tie(x, y) < tie(o.x, o.y); } bool operator==(P o) const { return x == o.x && y == o.y; } };
int sgn(ll v) { return (v > 0) - (v < 0); }
ll cross3(P o, P a, P b) { return (a - o).cross(b - o); }
int half(P p) { return p.y > 0 || (p.y == 0 && p.x > 0) ? 0 : 1; }
bool angleLess(P a, P b) { if (half(a) != half(b)) return half(a) < half(b); return a.cross(b) > 0; }
```

## Сложность
O(1).

## Ловушки
- Переполнение `ll` при больших координатах — `__int128`
- Нулевой вектор в полярной сортировке
- Целые предикаты надёжнее вещественных
