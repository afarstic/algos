# Stoer–Wagner

**Уровень:** 🔴 закл
**Путь:** Блок 3 «Графы» → Тема 2 «Связность и декомпозиции»
**Статус:** ✅ конспект заполнен

## Краткое описание
Алгоритм Штор–Вагнера находит глобальный минимальный разрез неориентированного взвешенного графа за O(V³) или O(VE + V² log V).

## Идея
Фазы: в каждой фазе строим «максимальную смежность» (как Прим): добавляем в множество вершину с наибольшим суммарным весом связей с уже добавленными. Последняя вершина `t` и предпоследняя `s`; вес разреза `{t}` — кандидат на минимальный разрез; затем `s` и `t` сливаются. После `V − 1` фаз берём минимум кандидатов. Простая реализация на матрице смежности — O(V³).

## Реализация
```cpp
ll stoerWagner(vector<vector<ll>> w) {
    int n = w.size(); vector<int> id(n); iota(id.begin(), id.end(), 0); ll best = LLONG_MAX;
    for (int phase = n; phase > 1; phase--) {
        vector<ll> key(n, 0); vector<bool> used(n, false); int prev = -1, last = -1;
        for (int i = 0; i < phase; i++) {
            int sel = -1;
            for (int j = 0; j < phase; j++) if (!used[j] && (sel == -1 || key[j] > key[sel])) sel = j;
            if (i == phase - 1) {
                best = min(best, key[sel]);
                for (int j = 0; j < phase; j++) { w[prev][j] += w[sel][j]; w[j][prev] = w[prev][j]; }
                swap(w[sel], w[phase - 1]); for (auto &r : w) swap(r[sel], r[phase - 1]);
            } else { used[sel] = true; for (int j = 0; j < phase; j++) key[j] += w[sel][j]; prev = sel; }
        }
    }
    return best;
}
```

## Сложность
O(V³).

## Ловушки
- После слияния нужно сжать матрицу
- Только неотрицательные веса
- Для s–t разреза используйте поток
