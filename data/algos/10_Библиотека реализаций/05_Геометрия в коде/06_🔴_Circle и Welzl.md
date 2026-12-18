# Circle и Welzl

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 5 «Геометрия в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Минимальная охватывающая окружность (Welzl) за ожидаемое O(n) и построение окружности по двум и трём точкам.

## Идея
Случайно перемешанные точки; если новая точка вне текущего круга, пересчитываем с этой точкой на границе (два вложенных цикла). Для трёх точек — описанная окружность.

## Реализация
```cpp
struct Circ { double x, y, r2; }; typedef pair<double, double> PD;
bool inside(const Circ &c, PD p) { return (p.first - c.x) * (p.first - c.x) + (p.second - c.y) * (p.second - c.y) <= c.r2 + 1e-9; }
Circ fromTwo(PD a, PD b) { double x = (a.first + b.first) / 2, y = (a.second + b.second) / 2; return {x, y, (a.first - x) * (a.first - x) + (a.second - y) * (a.second - y)}; }
Circ fromThree(PD a, PD b, PD c) { double bx = b.first - a.first, by = b.second - a.second, cx = c.first - a.first, cy = c.second - a.second, d = 2 * (bx * cy - by * cx); if (fabs(d) < 1e-12) return fromTwo(a, b); double ux = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d, uy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d; return {a.first + ux, a.second + uy, ux * ux + uy * uy}; }
Circ mec(vector<PD> p) { shuffle(p.begin(), p.end(), rng); Circ c = {p[0].first, p[0].second, 0}; for (size_t i = 1; i < p.size(); i++) if (!inside(c, p[i])) { c = {p[i].first, p[i].second, 0}; for (size_t j = 0; j < i; j++) if (!inside(c, p[j])) { c = fromTwo(p[i], p[j]); for (size_t k = 0; k < j; k++) if (!inside(c, p[k])) c = fromThree(p[i], p[j], p[k]); } } return c; }
```

## Сложность
Ожидаемое O(n).

## Ловушки
- Перемешивание обязательно
- Коллинеарные тройки — окружность по двум крайним
- Eps в `inside`
