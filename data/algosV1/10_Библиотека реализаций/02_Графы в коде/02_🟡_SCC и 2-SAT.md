# SCC и 2-SAT

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 2 «Графы в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
SCC (Тарьян) и 2-SAT: сильносвязные компоненты и решение 2-выполнимости за O(V + E).

## Идея
Тарьян даёт номера компонент в обратном топологическом порядке. 2-SAT: переменная `i` ↔ вершины `2i` (истина) и `2i+1` (ложь); клоз `(a ∨ b)` даёт рёбра `¬a → b`, `¬b → a`. Решение существует, если `x` и `¬x` в разных компонентах; значение `x = comp[x] < comp[¬x]`.

## Реализация
```cpp
struct SCC {
    int n, timer = 0, cc = 0; vector<vector<int>> g; vector<int> tin, low, comp, st; vector<bool> on;
    SCC(int n) : n(n), g(n), tin(n), low(n), comp(n, -1), on(n) {}
    void add(int a, int b) { g[a].push_back(b); }
    void dfs(int v) { tin[v] = low[v] = ++timer; st.push_back(v); on[v] = true; for (int u : g[v]) { if (!tin[u]) dfs(u), low[v] = min(low[v], low[u]); else if (on[u]) low[v] = min(low[v], tin[u]); } if (low[v] == tin[v]) { for (;;) { int u = st.back(); st.pop_back(); on[u] = false; comp[u] = cc; if (u == v) break; } cc++; } }
    void run() { for (int i = 0; i < n; i++) if (!tin[i]) dfs(i); }
};
// 2-SAT: SCC s(2 * vars); клоз (x or y): литерал 2*i = x_i, 2*i+1 = not x_i
// addClause(a, b): s.add(a ^ 1, b); s.add(b ^ 1, a); после s.run(): значение x_i = s.comp[2*i] < s.comp[2*i+1]
```

## Сложность
O(V + E).

## Ловушки
- Рекурсия глубока — итеративная версия на 10⁶ вершин
- Клоз из одной переменной `(a ∨ a)`
- Сравнение `comp` зависит от порядка Тарьяна
