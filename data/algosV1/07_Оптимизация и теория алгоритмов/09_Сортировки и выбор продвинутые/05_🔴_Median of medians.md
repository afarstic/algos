# Median of medians

**Уровень:** 🔴 закл
**Путь:** Блок 7 «Оптимизация и теория алгоритмов» → Тема 9 «Сортировки и выбор продвинутые»
**Статус:** ✅ конспект заполнен

## Краткое описание
Медиана медиан (BFPRT) — детерминированный выбор k-го элемента за O(n) гарантированно.

## Идея
Разбиваем элементы на группы по 5, находим медиану каждой, рекурсивно берём медиану медиан как опорный. Он гарантирует, что минимум `3n/10` элементов меньше и `3n/10` больше. Рекуррентность `T(n) ≤ T(n/5) + T(7n/10) + O(n)` даёт `O(n)`. Константа велика, поэтому на практике чаще рандомизированный quickselect или introselect.

## Реализация
```cpp
int select(vector<int> a, int k) { if (a.size() <= 5) { sort(a.begin(), a.end()); return a[k]; } vector<int> meds; for (size_t i = 0; i < a.size(); i += 5) { vector<int> g(a.begin() + i, a.begin() + min(a.size(), i + 5)); sort(g.begin(), g.end()); meds.push_back(g[g.size() / 2]); } int pivot = select(meds, meds.size() / 2); vector<int> lo, eq, hi; for (int x : a) (x < pivot ? lo : x == pivot ? eq : hi).push_back(x); if (k < (int)lo.size()) return select(lo, k); if (k < (int)(lo.size() + eq.size())) return pivot; return select(hi, k - lo.size() - eq.size()); }
```

## Сложность
O(n) в худшем случае.

## Ловушки
- Группы по 5 (по 3 не даёт линейности)
- Обработка равных элементов
- Большая константа — в практике вариант с рандомизацией
