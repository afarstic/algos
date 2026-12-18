# Blossom

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 2 «Графы в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Blossom (Эдмондс): максимальное паросочетание в произвольном графе за O(V³).

## Идея
Для каждой свободной вершины ищем увеличивающий путь BFS с обработкой нечётных циклов («соцветий»): стягиваем соцветие в базу, продолжаем поиск, затем разворачиваем. Реализация с массивами `base`, `p`, `match`, `used`, `blossom`.

## Реализация
```cpp
struct Blossom {
    int n; vector<vector<int>> g; vector<int> match, p, base, q; vector<bool> used, blossom;
    Blossom(int n) : n(n), g(n), match(n, -1), p(n), base(n), used(n), blossom(n) {}
    void add(int a, int b) { g[a].push_back(b); g[b].push_back(a); }
    int lca(int a, int b) { vector<bool> u(n); for (;;) { a = base[a]; u[a] = true; if (match[a] == -1) break; a = p[match[a]]; } for (;;) { b = base[b]; if (u[b]) return b; b = p[match[b]]; } }
    void markPath(int v, int b, int child) { while (base[v] != b) { blossom[base[v]] = blossom[base[match[v]]] = true; p[v] = child; child = match[v]; v = p[match[v]]; } }
    int findPath(int root) { fill(used.begin(), used.end(), false); fill(p.begin(), p.end(), -1); for (int i = 0; i < n; i++) base[i] = i; used[root] = true; q.assign(1, root); for (size_t qh = 0; qh < q.size(); qh++) { int v = q[qh]; for (int to : g[v]) { if (base[v] == base[to] || match[v] == to) continue; if (to == root || (match[to] != -1 && p[match[to]] != -1)) { int cb = lca(v, to); fill(blossom.begin(), blossom.end(), false); markPath(v, cb, to); markPath(to, cb, v); for (int i = 0; i < n; i++) if (blossom[base[i]]) { base[i] = cb; if (!used[i]) used[i] = true, q.push_back(i); } } else if (p[to] == -1) { p[to] = v; if (match[to] == -1) return to; used[match[to]] = true; q.push_back(match[to]); } } } return -1; }
    int run() { int res = 0; for (int i = 0; i < n; i++) if (match[i] == -1) { int v = findPath(i); if (v != -1) { res++; while (v != -1) { int pv = p[v], ppv = match[pv]; match[v] = pv; match[pv] = v; v = ppv; } } } return res; }
};
```

## Сложность
O(V³) (O(VE) на проход).

## Ловушки
- Для плотных графов — быстрый, для 10⁵ вершин нужен O(E√V) вариант
- Сброс массивов на каждую вершину
- Жадная инициализация ускоряет
