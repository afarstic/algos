# DSU (Disjoint Set Union) - Система непересекающихся множеств

**Уровень:** 🟢 База
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 6 «DSU и родственные структуры»
**Статус:** ✅ конспект заполнен

## Краткое описание
DSU поддерживает операции объединения множеств и проверки принадлежности за почти O(1) с эвристиками.

## Идея
Каждое множество представлено деревом. Храним родителя для каждого элемента. Эвристики: сжатие путей (path compression) и объединение по рангу (union by rank) дают амортизированную сложность O(α(n)), где α — обратная функция Аккермана.

## Реализация
```cpp
// Базовый DSU
struct DSU {
    vector<int> parent, rank;
    int num_sets;
    
    DSU(int n) : parent(n), rank(n, 0), num_sets(n) {
        iota(parent.begin(), parent.end(), 0);
    }
    
    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]); // сжатие путей
        }
        return parent[x];
    }
    
    bool unite(int x, int y) {
        x = find(x);
        y = find(y);
        if (x == y) return false;
        
        // объединение по рангу
        if (rank[x] < rank[y]) swap(x, y);
        parent[y] = x;
        if (rank[x] == rank[y]) rank[x]++;
        
        num_sets--;
        return true;
    }
    
    bool connected(int x, int y) {
        return find(x) == find(y);
    }
    
    int count_sets() {
        return num_sets;
    }
};

// DSU с размерами компонент
struct DSUSize {
    vector<int> parent, size;
    
    DSUSize(int n) : parent(n), size(n, 1) {
        iota(parent.begin(), parent.end(), 0);
    }
    
    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]);
        }
        return parent[x];
    }
    
    bool unite(int x, int y) {
        x = find(x);
        y = find(y);
        if (x == y) return false;
        
        if (size[x] < size[y]) swap(x, y);
        parent[y] = x;
        size[x] += size[y];
        return true;
    }
    
    int get_size(int x) {
        return size[find(x)];
    }
};

// DSU с откатами (без сжатия путей)
struct DSURollback {
    vector<int> parent, rank;
    stack<pair<int, int>> history;
    
    DSURollback(int n) : parent(n), rank(n, 0) {
        iota(parent.begin(), parent.end(), 0);
    }
    
    int find(int x) {
        while (parent[x] != x) x = parent[x];
        return x;
    }
    
    bool unite(int x, int y) {
        x = find(x);
        y = find(y);
        if (x == y) return false;
        
        if (rank[x] < rank[y]) swap(x, y);
        history.push({y, parent[y]});
        parent[y] = x;
        
        if (rank[x] == rank[y]) {
            history.push({x, rank[x]});
            rank[x]++;
        }
        return true;
    }
    
    void rollback() {
        if (history.empty()) return;
        auto [idx, val] = history.top(); history.pop();
        
        if (idx < parent.size() && parent[idx] != val) {
            parent[idx] = val;
        } else {
            rank[idx] = val;
            auto [idx2, val2] = history.top(); history.pop();
            parent[idx2] = val2;
        }
    }
};

// DSU с весами (для двудольных графов)
struct DSUWeighted {
    vector<int> parent, rank;
    vector<ll> weight; // weight[x] = вес относительно parent[x]
    
    DSUWeighted(int n) : parent(n), rank(n, 0), weight(n, 0) {
        iota(parent.begin(), parent.end(), 0);
    }
    
    pair<int, ll> find(int x) {
        if (parent[x] == x) return {x, 0};
        auto [root, w] = find(parent[x]);
        parent[x] = root;
        weight[x] += w;
        return {root, weight[x]};
    }
    
    bool unite(int x, int y, ll w) {
        // w = weight[y] - weight[x] в одном множестве
        auto [rx, wx] = find(x);
        auto [ry, wy] = find(y);
        
        if (rx == ry) {
            return wy - wx == w; // проверка консистентности
        }
        
        if (rank[rx] < rank[ry]) {
            swap(rx, ry);
            swap(wx, wy);
            w = -w;
        }
        
        parent[ry] = rx;
        weight[ry] = wx + w - wy;
        if (rank[rx] == rank[ry]) rank[rx]++;
        return true;
    }
    
    ll get_weight(int x, int y) {
        auto [rx, wx] = find(x);
        auto [ry, wy] = find(y);
        if (rx != ry) return LLONG_MAX; // не в одном множестве
        return wy - wx;
    }
};

// Динамическая связность (оффлайн)
struct DynamicConnectivity {
    DSURollback dsu;
    map<pair<int, int>, int> edge_time;
    vector<tuple<int, int, int, int>> queries; // {time, type, u, v}
    
    DynamicConnectivity(int n) : dsu(n) {}
    
    void add_edge(int u, int v, int time) {
        if (u > v) swap(u, v);
        edge_time[{u, v}] = time;
    }
    
    void remove_edge(int u, int v, int time) {
        if (u > v) swap(u, v);
        int start = edge_time[{u, v}];
        queries.push_back({start, time, u, v});
        edge_time.erase({u, v});
    }
    
    void solve() {
        // Обработка запросов через divide-and-conquer
    }
};
```

## Сложность
O(α(n)) на операцию, где α — обратная функция Аккермана (практически O(1)).

## Ловушки
- Без эвристик сложность O(n)
- Откаты несовместимы со сжатием путей
- Для взвешенного DSU веса могут переполниться
- num_sets нужно уменьшать только при успешном unite
