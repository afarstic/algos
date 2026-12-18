# HLD

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 2 «Графы в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Heavy-light decomposition (HLD) с деревом отрезков: запросы на путях и поддеревьях за O(log² n) и O(log n).

## Идея
`head[v]` — вершина верха тяжёлой цепочки, `pos[v]` — позиция в линейном порядке (тяжёлая цепочка занимает отрезок). Запрос на пути — подъём по цепочкам с запросами к структуре; для рёберных значений значение хранится в нижней вершине ребра.

## Реализация
```cpp
struct HLD {
    int n, timer = 0; vector<vector<int>> g; vector<int> par, sz, heavy, head, pos, dep;
    HLD(int n) : n(n), g(n), par(n, -1), sz(n, 1), heavy(n, -1), head(n), pos(n), dep(n) {}
    void add(int a, int b) { g[a].push_back(b); g[b].push_back(a); }
    void dfs1(int v) { for (int u : g[v]) if (u != par[v]) { par[u] = v; dep[u] = dep[v] + 1; dfs1(u); sz[v] += sz[u]; if (heavy[v] == -1 || sz[u] > sz[heavy[v]]) heavy[v] = u; } }
    void dfs2(int v, int h) { head[v] = h; pos[v] = timer++; if (heavy[v] != -1) dfs2(heavy[v], h); for (int u : g[v]) if (u != par[v] && u != heavy[v]) dfs2(u, u); }
    void build(int root = 0) { dfs1(root); dfs2(root, root); }
    template<class F> void path(int u, int v, F f) { for (; head[u] != head[v]; v = par[head[v]]) { if (dep[head[u]] > dep[head[v]]) swap(u, v); f(pos[head[v]], pos[v]); } if (dep[u] > dep[v]) swap(u, v); f(pos[u], pos[v]); }      // вершинные значения; для рёбер: f(pos[u] + 1, pos[v])
    pair<int, int> subtree(int v) const { return {pos[v], pos[v] + sz[v] - 1}; }
};
```

## Сложность
O(n) построение, O(log² n) на путь.

## Ловушки
- Для рёберных значений — `pos[u] + 1` на последнем шаге
- Для некоммутативных агрегатов следить за направлением
- Рекурсия глубока — итеративная версия
