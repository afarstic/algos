# Sweep пересечений

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 5 «Геометрия в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Пересечение отрезков сканирующей прямой (Шамос–Хой): определение существования пересечения среди `n` отрезков за O(n log n).

## Идея
События слева направо; `set` отрезков по `y` на текущей `x`; при вставке проверяем соседей сверху и снизу, при удалении — новых соседей. Вертикальные отрезки и общие концы требуют аккуратной обработки.

## Реализация
```cpp
struct Seg { P a, b; int id; double yAt(double x) const { if (a.x == b.x) return a.y; return a.y + (double)(b.y - a.y) * (x - a.x) / (b.x - a.x); } };
double curX; struct Cmp { bool operator()(const Seg &s, const Seg &t) const { return s.yAt(curX) < t.yAt(curX) - 1e-9; } };
bool inter(const Seg &s, const Seg &t) { /* ориентации + onSegment */ return segInter(s.a, s.b, t.a, t.b); }
bool anyIntersection(vector<Seg> segs) { vector<tuple<ll, int, int>> ev; for (auto &s : segs) { if (s.a.x > s.b.x) swap(s.a, s.b); ev.push_back({s.a.x, 0, s.id}); ev.push_back({s.b.x, 1, s.id}); } sort(ev.begin(), ev.end()); set<Seg, Cmp> S; vector<set<Seg, Cmp>::iterator> where(segs.size()); for (auto [x, type, id] : ev) { curX = x; if (type == 0) { auto it = S.lower_bound(segs[id]); if (it != S.end() && inter(*it, segs[id])) return true; if (it != S.begin() && inter(*prev(it), segs[id])) return true; where[id] = S.insert(it, segs[id]); } else { auto it = where[id]; auto nx = next(it); if (it != S.begin() && nx != S.end() && inter(*prev(it), *nx)) return true; S.erase(it); } } return false; }
```

## Сложность
O(n log n).

## Ловушки
- Компаратор зависит от глобальной `curX`
- Вертикальные отрезки — отдельная логика
- Eps/точность: используйте точную арифметику для предикатов
