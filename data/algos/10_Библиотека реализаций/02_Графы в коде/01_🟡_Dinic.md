# Dinic

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 2 «Графы в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Dinic: максимальный поток в орграфе за O(V²E), на единичных сетях за O(E√V).

## Идея
BFS строит уровневый граф, DFS с указателями `ptr` проталкивает блокирующий поток. Ребра хранятся парами `(прямое, обратное)` с индексами `i` и `i ^ 1`.

## Реализация
```cpp
struct Dinic {
    struct E { int to; ll cap; }; vector<E> e; vector<vector<int>> g; vector<int> lvl, ptr;
    Dinic(int n) : g(n), lvl(n), ptr(n) {}
    void add(int a, int b, ll c, ll rc = 0) { g[a].push_back(e.size()); e.push_back({b, c}); g[b].push_back(e.size()); e.push_back({a, rc}); }
    bool bfs(int s, int t) { fill(lvl.begin(), lvl.end(), -1); lvl[s] = 0; queue<int> q; q.push(s); while (!q.empty()) { int v = q.front(); q.pop(); for (int id : g[v]) if (e[id].cap > 0 && lvl[e[id].to] < 0) lvl[e[id].to] = lvl[v] + 1, q.push(e[id].to); } return lvl[t] >= 0; }
    ll dfs(int v, int t, ll f) { if (v == t || !f) return f; for (int &i = ptr[v]; i < (int)g[v].size(); i++) { int id = g[v][i], u = e[id].to; if (e[id].cap > 0 && lvl[u] == lvl[v] + 1) if (ll d = dfs(u, t, min(f, e[id].cap))) { e[id].cap -= d; e[id ^ 1].cap += d; return d; } } return 0; }
    ll maxflow(int s, int t) { ll fl = 0; while (bfs(s, t)) { fill(ptr.begin(), ptr.end(), 0); while (ll f = dfs(s, t, LLONG_MAX)) fl += f; } return fl; }
};
```

## Сложность
O(V²E).

## Ловушки
- Для неориентированных рёбер `rc = c`
- `ptr` сбрасывается каждую фазу
- `LLONG_MAX` как «бесконечный» начальный поток
