# Dominator tree

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 2 «Графы в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Дерево доминаторов (алгоритм Купера–Харви–Кеннеди): итеративное вычисление непосредственных доминаторов за O(V²) в худшем и почти линейное на практике.

## Идея
Нумеруем вершины в обратном порядке DFS (RPO); `idom` уточняется пересечением цепочек предков по номерам RPO до неподвижной точки. Результат — дерево `idom[v]`.

## Реализация
```cpp
vector<int> dominators(int n, int root, const vector<vector<int>> &g) {
    vector<vector<int>> pred(n); vector<int> order, num(n, -1), idom(n, -1); vector<bool> vis(n);
    function<void(int)> dfs = [&](int v) { vis[v] = true; for (int u : g[v]) { pred[u].push_back(v); if (!vis[u]) dfs(u); } order.push_back(v); }; dfs(root);
    reverse(order.begin(), order.end()); for (size_t i = 0; i < order.size(); i++) num[order[i]] = i; idom[root] = root;
    auto intersect = [&](int a, int b) { while (a != b) { while (num[a] > num[b]) a = idom[a]; while (num[b] > num[a]) b = idom[b]; } return a; };
    for (bool ch = true; ch;) { ch = false; for (int v : order) { if (v == root) continue; int ni = -1; for (int p : pred[v]) if (num[p] != -1 && idom[p] != -1) ni = ni == -1 ? p : intersect(p, ni); if (ni != idom[v]) idom[v] = ni, ch = true; } }
    return idom;
}
```

## Сложность
O(V²) в худшем случае, быстро на практике.

## Ловушки
- `pred` строится только для достижимых вершин
- Недостижимые вершины остаются `-1`
- Для ориентированного графа в обратном направлении получаются постдоминаторы
