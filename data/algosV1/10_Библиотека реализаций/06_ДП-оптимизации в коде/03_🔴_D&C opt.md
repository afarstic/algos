# D&C opt

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 6 «ДП-оптимизации в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Divide and conquer optimization: слой ДП `dp[j] = min_k (prev[k] + cost(k, j))` за O(n log n) при монотонности `opt`.

## Идея
`compute(l, r, optL, optR)` берёт середину `mid`, перебирает `k ∈ [optL, min(mid, optR)]`, находит оптимальное `opt`, рекурсивно решает половины с суженными диапазонами. Условие — квадранговое неравенство (Monge).

## Реализация
```cpp
vector<ll> prevDp, curDp;
void compute(int l, int r, int optL, int optR) { if (l > r) return; int mid = (l + r) / 2; ll best = LLONG_MAX; int opt = optL; for (int k = optL; k <= min(mid - 1, optR); k++) { ll v = prevDp[k] + cost(k + 1, mid); if (v < best) best = v, opt = k; } curDp[mid] = best; compute(l, mid - 1, optL, opt); compute(mid + 1, r, opt, optR); }
// слой: compute(1, n, 0, n - 1)
```

## Сложность
O(k n log n) для `k` слоёв.

## Ловушки
- Монотонность `opt` — доказать
- `cost` за O(1) через префиксные суммы
- Границы `k ≤ mid − 1`
