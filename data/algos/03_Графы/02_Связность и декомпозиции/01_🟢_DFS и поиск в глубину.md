# Поиск компонент связности

**Уровень:** 🟢 База
**Путь:** Блок 3 «Графы» → Тема 2 «Связность и декомпозиции»
**Статус:** ✅ конспект заполнен

## Краткое описание
Поиск компонент связности в неориентированном графе и сильно связных компонент в ориентированном за O(V + E).

## Идея
Неориентированный граф: запускаем DFS/BFS от каждой непосещённой вершины, все достижимые вершины образуют одну компоненту. Ориентированный граф (SCC): алгоритм Косарайю (два DFS) или Тарьяна (один DFS со стеком). Применения: анализ связности, конденсация графа, решение 2-SAT.

## Реализация
```cpp
// Компоненты связности (неориентированный)
vector<int> find_components(int n, const vector<vector<int>>& g) {
    vector<int> comp(n, -1);
    int num_comp = 0;
    
    function<void(int)> dfs = [&](int v) {
        comp[v] = num_comp;
        for (int u : g[v]) {
            if (comp[u] == -1) dfs(u);
        }
    };
    
    for (int i = 0; i < n; i++) {
        if (comp[i] == -1) {
            dfs(i);
            num_comp++;
        }
    }
    return comp;
}

// DSU для компонент связности
struct DSU {
    vector<int> p, size;
    int num_comp;
    
    DSU(int n) : p(n), size(n, 1), num_comp(n) {
        iota(p.begin(), p.end(), 0);
    }
    
    int find(int x) {
        return p[x] == x ? x : p[x] = find(p[x]);
    }
    
    bool unite(int x, int y) {
        x = find(x); y = find(y);
        if (x == y) return false;
        if (size[x] < size[y]) swap(x, y);
        p[y] = x;
        size[x] += size[y];
        num_comp--;
        return true;
    }
    
    int component_size(int x) {
        return size[find(x)];
    }
};

// SCC алгоритм Косарайю
vector<int> find_scc_kosaraju(int n, const vector<vector<int>>& g) {
    // Строим транспонированный граф
    vector<vector<int>> gt(n);
    for (int v = 0; v < n; v++) {
        for (int u : g[v]) {
            gt[u].push_back(v);
        }
    }
    
    // Первый DFS - получаем порядок выхода
    vector<bool> visited(n, false);
    vector<int> order;
    
    function<void(int)> dfs1 = [&](int v) {
        visited[v] = true;
        for (int u : g[v]) {
            if (!visited[u]) dfs1(u);
        }
        order.push_back(v);
    };
    
    for (int i = 0; i < n; i++) {
        if (!visited[i]) dfs1(i);
    }
    
    // Второй DFS на транспонированном графе
    vector<int> comp(n, -1);
    int num_comp = 0;
    
    function<void(int)> dfs2 = [&](int v) {
        comp[v] = num_comp;
        for (int u : gt[v]) {
            if (comp[u] == -1) dfs2(u);
        }
    };
    
    reverse(order.begin(), order.end());
    for (int v : order) {
        if (comp[v] == -1) {
            dfs2(v);
            num_comp++;
        }
    }
    
    return comp;
}

// SCC алгоритм Тарьяна
vector<int> find_scc_tarjan(int n, const vector<vector<int>>& g) {
    vector<int> ids(n, -1), low(n), comp(n, -1);
    vector<bool> on_stack(n, false);
    stack<int> st;
    int timer = 0, num_comp = 0;
    
    function<void(int)> dfs = [&](int v) {
        ids[v] = low[v] = timer++;
        st.push(v);
        on_stack[v] = true;
        
        for (int u : g[v]) {
            if (ids[u] == -1) {
                dfs(u);
                low[v] = min(low[v], low[u]);
            } else if (on_stack[u]) {
                low[v] = min(low[v], ids[u]);
            }
        }
        
        if (ids[v] == low[v]) {
            while (true) {
                int u = st.top(); st.pop();
                on_stack[u] = false;
                comp[u] = num_comp;
                if (u == v) break;
            }
            num_comp++;
        }
    };
    
    for (int i = 0; i < n; i++) {
        if (ids[i] == -1) dfs(i);
    }
    
    return comp;
}

// Конденсация графа
vector<vector<int>> condensation(int n, const vector<vector<int>>& g, const vector<int>& comp) {
    int num_comp = *max_element(comp.begin(), comp.end()) + 1;
    vector<set<int>> edges(num_comp);
    
    for (int v = 0; v < n; v++) {
        for (int u : g[v]) {
            if (comp[v] != comp[u]) {
                edges[comp[v]].insert(comp[u]);
            }
        }
    }
    
    vector<vector<int>> result(num_comp);
    for (int i = 0; i < num_comp; i++) {
        result[i].assign(edges[i].begin(), edges[i].end());
    }
    return result;
}
```

## Сложность
O(V + E) для всех алгоритмов.

## Ловушки
- Косарайю требует два DFS и транспонированный граф
- Тарьян сложнее, но делает один проход
- Нумерация SCC в Косарайю — в обратном топологическом порядке
- DSU проще для динамических компонент
