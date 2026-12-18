# MCMF

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 2 «Графы в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Min-cost max-flow: поток минимальной стоимости последовательными кратчайшими путями (SPFA/Беллман–Форд, допускает отрицательные стоимости).

## Идея
В остаточной сети ищем кратчайший по стоимости путь, пропускаем максимальный поток по нему. Обратные рёбра имеют стоимость `−c`. Для больших графов — Дейкстра с потенциалами.

## Реализация
```cpp
struct MCMF {
    struct E { int to; ll cap, cost; }; vector<E> e; vector<vector<int>> g; int n;
    MCMF(int n) : g(n), n(n) {}
    void add(int a, int b, ll cap, ll cost) { g[a].push_back(e.size()); e.push_back({b, cap, cost}); g[b].push_back(e.size()); e.push_back({a, 0, -cost}); }
    pair<ll, ll> run(int s, int t) { ll flow = 0, cost = 0; while (true) { vector<ll> d(n, LLONG_MAX); vector<int> pe(n, -1); vector<bool> inq(n); deque<int> q; d[s] = 0; q.push_back(s); while (!q.empty()) { int v = q.front(); q.pop_front(); inq[v] = false; for (int id : g[v]) if (e[id].cap > 0 && d[v] + e[id].cost < d[e[id].to]) { d[e[id].to] = d[v] + e[id].cost; pe[e[id].to] = id; if (!inq[e[id].to]) inq[e[id].to] = true, q.push_back(e[id].to); } }
        if (d[t] == LLONG_MAX) break; ll f = LLONG_MAX; for (int v = t; v != s; v = e[pe[v] ^ 1].to) f = min(f, e[pe[v]].cap); for (int v = t; v != s; v = e[pe[v] ^ 1].to) e[pe[v]].cap -= f, e[pe[v] ^ 1].cap += f; flow += f; cost += f * d[t]; } return {flow, cost}; }
};
```

## Сложность
O(F · VE) для SPFA в худшем, обычно быстро.

## Ловушки
- Нет отрицательных циклов в начальной сети
- `LLONG_MAX` в расстояниях — проверка достижимости
- Для ограниченного потока — добавить фиктивный источник
