# Centroid decomposition

**Уровень:** 🟡 регион
**Путь:** Блок 3 «Графы» → Тема 5 «Деревья и разложения»
**Статус:** ✅ конспект заполнен

## Краткое описание
Centroid decomposition рекурсивно делит дерево по центроиду (вершине, удаление которой оставляет компоненты не больше n/2).

## Идея
Центроид существует всегда. После его удаления дерево распадается на компоненты размером ≤ n/2, рекурсия имеет глубину O(log n). Каждая вершина участвует в O(log n) компонентах, поэтому суммарная работа по всем уровням O(n log n). Любой путь `u–v` проходит через центроид самой верхней компоненты, содержащей обе вершины, что позволяет считать пути «через центр».

## Реализация
```cpp
int calcSize(int v, int p) { sz[v] = 1; for (int u : g[v]) if (u != p && !removed[u]) sz[v] += calcSize(u, v); return sz[v]; }
int findCentroid(int v, int p, int total) {
    for (int u : g[v]) if (u != p && !removed[u] && sz[u] * 2 > total) return findCentroid(u, v, total);
    return v;
}
void decompose(int v, int parentCentroid) {
    int total = calcSize(v, -1); int c = findCentroid(v, -1, total);
    removed[c] = true; cpar[c] = parentCentroid;
    for (int u : g[c]) if (!removed[u]) decompose(u, c);
}
```

## Сложность
O(n log n).

## Ловушки
- Пересчитывать размеры перед поиском центроида
- Удалённые вершины пропускать
- Рекурсия по дереву глубока
