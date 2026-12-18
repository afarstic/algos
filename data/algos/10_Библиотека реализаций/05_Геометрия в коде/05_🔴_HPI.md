# HPI

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 5 «Геометрия в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Пересечение полуплоскостей за O(n log n): сортировка по углу и дек границ.

## Идея
Полуплоскость: точка `p` и направление `v`, допустимая область — слева. Для одинаковых направлений остаётся строже. Дек линий и точек пересечения; чистка с обоих концов при добавлении новой линии. Для ограниченности добавляют большой bounding box.

## Реализация
```cpp
struct HP { complex<double> p, v; double ang; bool out(complex<double> q) const { return cross(v, q - p) < -1e-9; } };
double cross(complex<double> a, complex<double> b) { return imag(conj(a) * b); }
complex<double> inter(const HP &a, const HP &b) { double t = cross(b.p - a.p, b.v) / cross(a.v, b.v); return a.p + a.v * t; }
vector<complex<double>> hpi(vector<HP> h) { sort(h.begin(), h.end(), [](const HP &a, const HP &b) { return a.ang < b.ang; }); deque<HP> dq; deque<complex<double>> pts; for (auto &l : h) { while (!pts.empty() && l.out(pts.back())) pts.pop_back(), dq.pop_back(); while (!pts.empty() && l.out(pts.front())) pts.pop_front(), dq.pop_front(); if (!dq.empty() && fabs(cross(dq.back().v, l.v)) < 1e-12) { if (dot(dq.back().v, l.v) > 0) { if (l.out(dq.back().p)) { dq.pop_back(); if (!pts.empty()) pts.pop_back(); } else continue; } } if (!dq.empty()) pts.push_back(inter(dq.back(), l)); dq.push_back(l); } while (!pts.empty() && dq.front().out(pts.back())) pts.pop_back(), dq.pop_back(); if (dq.size() > 2) pts.push_back(inter(dq.back(), dq.front())); return vector<complex<double>>(pts.begin(), pts.end()); }
double dot(complex<double> a, complex<double> b) { return real(conj(a) * b); }
```

## Сложность
O(n log n).

## Ловушки
- Пересечение прямых: проверьте формулу `inter` на тестах (знаки)
- Параллельные линии с одинаковым направлением
- Пустое и неограниченное пересечение
