# A* (A-star) алгоритм поиска пути

**Уровень:** 🟡 Регион
**Путь:** Блок 3 «Графы» → Тема 1 «Кратчайшие пути и потенциалы»
**Статус:** ✅ конспект заполнен

## Краткое описание
A* находит кратчайший путь используя эвристическую функцию для направленного поиска, работает быстрее Дейкстры на практике.

## Идея
Используем функцию f(n) = g(n) + h(n), где g(n) — стоимость пути от старта, h(n) — эвристическая оценка до цели. Если h допустима (не переоценивает), A* находит оптимальный путь. Популярные эвристики: Манхэттенское, Евклидово расстояние.

## Реализация
```cpp
struct Node {
    int x, y;
    int g, h;
    int f() const { return g + h; }
    bool operator>(const Node& o) const { return f() > o.f(); }
};

// Манхэттенская эвристика
int manhattan(int x1, int y1, int x2, int y2) {
    return abs(x1 - x2) + abs(y1 - y2);
}

// Евклидова эвристика
double euclidean(int x1, int y1, int x2, int y2) {
    return sqrt((x1 - x2) * (x1 - x2) + (y1 - y2) * (y1 - y2));
}

// A* на сетке
vector<pair<int,int>> astar(vector<vector<int>>& grid, 
                            pair<int,int> start, pair<int,int> goal) {
    int n = grid.size(), m = grid[0].size();
    vector<vector<int>> dist(n, vector<int>(m, INT_MAX));
    vector<vector<pair<int,int>>> parent(n, vector<pair<int,int>>(m, {-1,-1}));
    
    priority_queue<Node, vector<Node>, greater<Node>> pq;
    
    int sx = start.first, sy = start.second;
    int gx = goal.first, gy = goal.second;
    
    dist[sx][sy] = 0;
    pq.push({sx, sy, 0, manhattan(sx, sy, gx, gy)});
    
    int dx[] = {-1, 1, 0, 0};
    int dy[] = {0, 0, -1, 1};
    
    while (!pq.empty()) {
        Node cur = pq.top(); pq.pop();
        
        if (cur.x == gx && cur.y == gy) break;
        if (cur.g > dist[cur.x][cur.y]) continue;
        
        for (int i = 0; i < 4; i++) {
            int nx = cur.x + dx[i];
            int ny = cur.y + dy[i];
            
            if (nx < 0 || nx >= n || ny < 0 || ny >= m) continue;
            if (grid[nx][ny] == 1) continue; // стена
            
            int new_g = cur.g + 1;
            if (new_g < dist[nx][ny]) {
                dist[nx][ny] = new_g;
                parent[nx][ny] = {cur.x, cur.y};
                int h = manhattan(nx, ny, gx, gy);
                pq.push({nx, ny, new_g, h});
            }
        }
    }
    
    // Восстановление пути
    vector<pair<int,int>> path;
    if (dist[gx][gy] == INT_MAX) return path;
    
    int x = gx, y = gy;
    while (x != -1) {
        path.push_back({x, y});
        auto [px, py] = parent[x][y];
        x = px; y = py;
    }
    reverse(path.begin(), path.end());
    return path;
}

// A* на графе
vector<int> astar_graph(int n, const vector<vector<pair<int,int>>>& g,
                        int start, int goal, function<int(int)> heuristic) {
    vector<int> dist(n, INT_MAX);
    vector<int> parent(n, -1);
    
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    dist[start] = 0;
    pq.push({heuristic(start), start});
    
    while (!pq.empty()) {
        auto [f, v] = pq.top(); pq.pop();
        
        if (v == goal) break;
        
        int g = dist[v];
        if (f - heuristic(v) > g) continue;
        
        for (auto [u, w] : g[v]) {
            int new_g = g + w;
            if (new_g < dist[u]) {
                dist[u] = new_g;
                parent[u] = v;
                pq.push({new_g + heuristic(u), u});
            }
        }
    }
    
    // Восстановление
    vector<int> path;
    if (dist[goal] == INT_MAX) return path;
    for (int v = goal; v != -1; v = parent[v]) path.push_back(v);
    reverse(path.begin(), path.end());
    return path;
}

// Bidirectional A*
vector<pair<int,int>> bidirectional_astar(vector<vector<int>>& grid,
                                          pair<int,int> start, pair<int,int> goal) {
    // Запускаем A* одновременно от старта и цели
    // Встречаемся посередине
    // Реализация аналогична, но с двумя очередями
    return {};
}

// Jump Point Search (оптимизация A* для сеток)
vector<pair<int,int>> jps(vector<vector<int>>& grid,
                          pair<int,int> start, pair<int,int> goal) {
    // Прыгаем через симметричные пути
    // Пропускаем промежуточные точки
    return {};
}
```

## Сложность
O(E log V) в среднем, но зависит от качества эвристики. С хорошей эвристикой может быть O(d log d), где d — длина пути.

## Ловушки
- Эвристика должна быть допустимой (h(n) ≤ реальная стоимость)
- Для диагональных движений используйте Чебышева или Октильное расстояние
- На больших сетках JPS может быть эффективнее
- Bidirectional A* в 2 раза быстрее классического
