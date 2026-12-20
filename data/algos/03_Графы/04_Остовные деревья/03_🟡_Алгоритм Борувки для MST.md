# Алгоритм Борувки для MST

**Уровень:** 🟡 Регион
**Путь:** Блок 3 «Графы» → Тема 4 «Остовные деревья»
**Статус:** ✅ конспект заполнен

## Краткое описание
Алгоритм Борувки строит MST за O(E log V), работая параллельно со всеми компонентами связности одновременно.

## Идея
На каждой итерации каждая компонента выбирает минимальное ребро наружу и добавляет его. Количество компонент уменьшается минимум вдвое, поэтому итераций O(log V). Хорошо параллелится, подходит для неявных графов.

## Реализация
```cpp
struct Edge {
    int u, v;
    ll w;
    bool operator<(const Edge& e) const { return w < e.w; }
};

struct DSU {
    vector<int> p, rank;
    DSU(int n) : p(n), rank(n, 0) {
        iota(p.begin(), p.end(), 0);
    }
    int find(int x) {
        return p[x] == x ? x : p[x] = find(p[x]);
    }
    bool unite(int x, int y) {
        x = find(x); y = find(y);
        if (x == y) return false;
        if (rank[x] < rank[y]) swap(x, y);
        p[y] = x;
        if (rank[x] == rank[y]) rank[x]++;
        return true;
    }
};

// Классический алгоритм Борувки
pair<ll, vector<Edge>> boruvka(int n, vector<Edge> edges) {
    DSU dsu(n);
    vector<Edge> mst;
    ll cost = 0;
    
    bool changed = true;
    while (changed) {
        changed = false;
        
        // Для каждой компоненты находим минимальное ребро наружу
        vector<int> cheapest(n, -1);
        
        for (int i = 0; i < edges.size(); i++) {
            int u = dsu.find(edges[i].u);
            int v = dsu.find(edges[i].v);
            
            if (u != v) {
                if (cheapest[u] == -1 || edges[i].w < edges[cheapest[u]].w) {
                    cheapest[u] = i;
                }
                if (cheapest[v] == -1 || edges[i].w < edges[cheapest[v]].w) {
                    cheapest[v] = i;
                }
            }
        }
        
        // Добавляем выбранные рёбра
        for (int i = 0; i < n; i++) {
            if (cheapest[i] != -1) {
                Edge& e = edges[cheapest[i]];
                if (dsu.unite(e.u, e.v)) {
                    cost += e.w;
                    mst.push_back(e);
                    changed = true;
                }
            }
        }
    }
    
    return {cost, mst};
}

// Борувка для полного графа (неявного)
ll boruvka_complete_graph(int n, function<ll(int, int)> weight) {
    DSU dsu(n);
    ll cost = 0;
    int edges_added = 0;
    
    while (edges_added < n - 1) {
        vector<pair<ll, pair<int,int>>> cheapest(n, {LLONG_MAX, {-1, -1}});
        
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int ui = dsu.find(i);
                int uj = dsu.find(j);
                
                if (ui != uj) {
                    ll w = weight(i, j);
                    if (w < cheapest[ui].first) {
                        cheapest[ui] = {w, {i, j}};
                    }
                    if (w < cheapest[uj].first) {
                        cheapest[uj] = {w, {i, j}};
                    }
                }
            }
        }
        
        for (int i = 0; i < n; i++) {
            if (cheapest[i].second.first != -1) {
                auto [u, v] = cheapest[i].second;
                if (dsu.unite(u, v)) {
                    cost += cheapest[i].first;
                    edges_added++;
                }
            }
        }
    }
    
    return cost;
}

// Евклидов MST через Борувку
ll euclidean_mst(vector<pair<double, double>>& points) {
    int n = points.size();
    
    auto dist = [&](int i, int j) {
        double dx = points[i].first - points[j].first;
        double dy = points[i].second - points[j].second;
        return sqrt(dx * dx + dy * dy);
    };
    
    return boruvka_complete_graph(n, [&](int i, int j) {
        return (ll)(dist(i, j) * 1e9); // масштабируем для целых чисел
    });
}

// Манхэттенский MST
ll manhattan_mst(vector<pair<int, int>>& points) {
    int n = points.size();
    
    auto manhattan = [&](int i, int j) {
        return abs(points[i].first - points[j].first) + 
               abs(points[i].second - points[j].second);
    };
    
    // Строим рёбра только к ближайшим соседям (8 направлений)
    vector<Edge> edges;
    
    for (int dir = 0; dir < 4; dir++) {
        vector<int> indices(n);
        iota(indices.begin(), indices.end(), 0);
        
        sort(indices.begin(), indices.end(), [&](int i, int j) {
            int xi = points[i].first, yi = points[i].second;
            int xj = points[j].first, yj = points[j].second;
            
            if (dir == 0) return xi - yi < xj - yj;
            if (dir == 1) return xi + yi < xj + yj;
            if (dir == 2) return -xi - yi < -xj - yj;
            return -xi + yi < -xj + yj;
        });
        
        map<int, int> active;
        for (int idx : indices) {
            int x = points[idx].first;
            int y = points[idx].second;
            
            auto it = active.lower_bound(x);
            if (it != active.end()) {
                int j = it->second;
                edges.push_back({idx, j, manhattan(idx, j)});
            }
            active[x] = idx;
        }
    }
    
    return boruvka(n, edges).first;
}
```

## Сложность
O(E log V) — количество итераций O(log V), на каждой обрабатываем все рёбра.

## Ловушки
- На каждой итерации компоненты уменьшаются минимум вдвое
- Хорошо параллелится (каждая компонента независима)
- Для разреженных графов Крускал/Прим быстрее
- Для Манхэттенского MST нужна специальная техника
