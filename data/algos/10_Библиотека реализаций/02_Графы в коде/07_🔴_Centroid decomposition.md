# Centroid decomposition

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 2 «Графы в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Центроидная декомпозиция: разбиение дерева по центроидам с деревом центроидов для запросов «до ближайшей помеченной» и подсчёта путей.

## Идея
Рекурсивно находим центроид, помечаем удалённым, обходим компоненты. `cpar[v]` — родитель в дереве центроидов. Для запросов расстояний храним `dist[level][v]`.

## Реализация
```cpp
struct CD {
    int n; vector<vector<int>> g; vector<int> sz, cpar, level; vector<bool> removed; vector<vector<int>> dist;
    CD(int n) : n(n), g(n), sz(n), cpar(n, -1), level(n), removed(n), dist(20, vector<int>(n)) {}
    void add(int a, int b) { g[a].push_back(b); g[b].push_back(a); }
    int calc(int v, int p) { sz[v] = 1; for (int u : g[v]) if (u != p && !removed[u]) sz[v] += calc(u, v); return sz[v]; }
    int centroid(int v, int p, int tot) { for (int u : g[v]) if (u != p && !removed[u] && sz[u] * 2 > tot) return centroid(u, v, tot); return v; }
    void fill(int v, int p, int lv, int d) { dist[lv][v] = d; for (int u : g[v]) if (u != p && !removed[u]) fill(u, v, lv, d + 1); }
    void build(int v, int parent, int lv) { int tot = calc(v, -1), c = centroid(v, -1, tot); cpar[c] = parent; level[c] = lv; fill(c, -1, lv, 0); removed[c] = true; for (int u : g[c]) if (!removed[u]) build(u, c, lv + 1); }
};
// ближайшая помеченная: update(v): for (c = v; c != -1; c = cpar[c]) best[c] = min(best[c], dist[level[c]][v]);  query(v): min over c = v..root of best[c] + dist[level[c]][v]
```

## Сложность
O(n log n) построение, O(log n) запрос.

## Ловушки
- Глубина дерева центроидов ≤ ~17 при n ≤ 10⁵ (массив `dist[20]`)
- Расстояния на уровне `level[c]`
- Рекурсия по дереву — глубокая
