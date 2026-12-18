# Divide and conquer optimization

**Уровень:** 🔴 закл
**Путь:** Блок 2 «Динамическое программирование» → Тема 1 «Оптимизации ДП»
**Статус:** ✅ конспект заполнен

## Краткое описание
Divide and conquer optimization: если оптимальная точка перехода монотонна, слой ДП считается за O(n log n) вместо O(n²).

## Идея
Для `dp[i][j] = min_k (dp[i−1][k] + cost(k, j))`, где `opt(j)` не убывает с ростом `j`, решаем `compute(l, r, optL, optR)`: берём `mid = (l + r)/2`, перебираем `k ∈ [optL, optR]`, находим `opt(mid)`, затем рекурсивно решаем левую половину с `[optL, opt]` и правую с `[opt, optR]`. На каждом уровне рекурсии суммарная длина перебора O(n), уровней log n. Достаточное условие: `cost` удовлетворяет неравенству четырёхугольника (Monge).

## Реализация
```cpp
void compute(int l, int r, int optL, int optR) {
    if (l > r) return;
    int mid = (l + r) / 2; ll best = INF; int opt = -1;
    for (int k = optL; k <= min(mid - 1, optR); k++) {
        ll v = prev[k] + cost(k + 1, mid);
        if (v < best) best = v, opt = k;
    }
    cur[mid] = best;
    compute(l, mid - 1, optL, opt); compute(mid + 1, r, opt, optR);
}
// слой: compute(1, n, 0, n - 1)
```

## Сложность
O(k · n log n) для k слоёв, при условии быстрого `cost` (O(1)).

## Ловушки
- Нужно доказать монотонность `opt` (Monge)
- `cost(k+1, mid)` должна считаться за O(1) через префиксные суммы
- Границы `k ≤ mid − 1`
