# Virtual tree

**Уровень:** 🔴 закл
**Путь:** Блок 3 «Графы» → Тема 5 «Деревья и разложения»
**Статус:** ✅ конспект заполнен

## Краткое описание
Virtual tree (auxiliary tree) строит сжатое дерево по k выбранным вершинам и их LCA за O(k log k).

## Идея
Сортируем вершины по `tin`, добавляем LCA соседних, убираем дубликаты. Родители в виртуальном дереве находятся стеком по `tin/tout`. ДП на запросах с общим размером Σk решается за O(Σk log), независимо от n. Длина рёбер — расстояние в исходном дереве.

## Реализация
```cpp
vector<int> build(vector<int> a) {
    auto cmp = [&](int x, int y) { return tin[x] < tin[y]; };
    sort(a.begin(), a.end(), cmp);
    for (int i = (int)a.size() - 1; i > 0; i--) a.push_back(lca(a[i], a[i - 1]));
    sort(a.begin(), a.end(), cmp); a.erase(unique(a.begin(), a.end()), a.end());
    vector<int> st;
    for (int v : a) { while (!st.empty() && tout[st.back()] < tin[v]) st.pop_back(); if (!st.empty()) vg[st.back()].push_back(v); st.push_back(v); }
    return a;
}
```

## Сложность
O(k log k) на запрос.

## Ловушки
- Очищать `vg` для вершин запроса
- Корень может не входить в множество
- Нужен быстрый LCA (O(1) для больших Σk)
