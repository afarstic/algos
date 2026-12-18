# Hopcroft–Karp

**Уровень:** 🔴 закл
**Путь:** Блок 3 «Графы» → Тема 7 «Потоки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Алгоритм Хопкрофта–Карпа находит максимальное паросочетание в двудольном графе за O(E√V).

## Идея
Фаза: BFS от свободных вершин левой доли строит слои, затем DFS находит максимальный набор непересекающихся кратчайших увеличивающих путей. Число фаз O(√V): после `√V` фаз длина кратчайшего пути ≥ `√V`, остаётся не более `√V` путей. Эквивалентно Диницу на единичной сети.

## Реализация
```cpp
bool bfs() {
    queue<int> q; fill(dist.begin(), dist.end(), -1);
    for (int u = 0; u < L; u++) if (mt[u] == -1) dist[u] = 0, q.push(u);
    bool found = false;
    while (!q.empty()) { int u = q.front(); q.pop(); for (int v : g[u]) { int w = mr[v]; if (w == -1) found = true; else if (dist[w] == -1) dist[w] = dist[u] + 1, q.push(w); } }
    return found;
}
bool dfs(int u) {
    for (int &i = it[u]; i < (int)g[u].size(); i++) { int v = g[u][i], w = mr[v]; if (w == -1 || (dist[w] == dist[u] + 1 && dfs(w))) { mt[u] = v; mr[v] = u; return true; } }
    dist[u] = -1; return false;
}
int matching() { int res = 0; while (bfs()) { fill(it.begin(), it.end(), 0); for (int u = 0; u < L; u++) if (mt[u] == -1 && dfs(u)) res++; } return res; }
```

## Сложность
O(E√V).

## Ловушки
- Итераторы `it[u]` сбрасываются на каждой фазе
- `dist[u] = -1` при неудаче (отсечение)
- Рекурсия глубока на больших графах
