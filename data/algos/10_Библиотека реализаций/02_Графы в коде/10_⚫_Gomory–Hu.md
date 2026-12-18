# Gomory–Hu

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 2 «Графы в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Дерево Гомори–Ху (алгоритм Гасфилда): минимальные разрезы между всеми парами вершин неориентированного графа за `n − 1` вычислений потока.

## Идея
Все вершины изначально подвешены к вершине 0. Для `i = 1..n−1` считаем поток между `i` и `par[i]`, получаем минимальный разрез; вершины `j > i` на стороне `i` с `par[j] = par[i]` переподвешиваем к `i`. Вес ребра `(i, par[i])` — величина потока. Минимальный разрез между `u` и `v` — минимум на пути в дереве.

## Реализация
```cpp
vector<tuple<int, int, ll>> gomoryHu(int n, const vector<tuple<int, int, ll>> &edges) {
    vector<int> par(n, 0); vector<ll> w(n, 0);
    for (int i = 1; i < n; i++) { Dinic din(n); for (auto [a, b, c] : edges) din.add(a, b, c, c); w[i] = din.maxflow(i, par[i]); vector<bool> inS(n); queue<int> q; q.push(i); inS[i] = true; while (!q.empty()) { int v = q.front(); q.pop(); for (int id : din.g[v]) if (din.e[id].cap > 0 && !inS[din.e[id].to]) inS[din.e[id].to] = true, q.push(din.e[id].to); } for (int j = i + 1; j < n; j++) if (inS[j] && par[j] == par[i]) par[j] = i; }
    vector<tuple<int, int, ll>> tree; for (int i = 1; i < n; i++) tree.push_back({i, par[i], w[i]}); return tree;
}
```

## Сложность
`n − 1` вызовов maxflow.

## Ловушки
- Свежая сеть для каждого потока
- Только неориентированные графы
- Минимальный разрез между `u` и `v` — минимум веса на пути в дереве
