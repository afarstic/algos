# Radix trie

**Уровень:** 🔴 закл
**Путь:** Блок 5 «Строки» → Тема 3 «Бор и Ахо–Корасик»
**Статус:** ✅ конспект заполнен

## Краткое описание
Сжатое trie (radix tree) хранит рёбра как подстроки, уменьшая число узлов до O(k) для k строк.

## Идея
Цепочки узлов с одним ребёнком сворачиваются в одно ребро с меткой-подстрокой. Вставка может разделить ребро: при частичном совпадении метки создаётся промежуточный узел. Поиск идёт по меткам. Память O(k) узлов, метки хранятся как пары `(индекс строки, [l, r))` вместо копий. Суффиксное дерево — сжатое trie всех суффиксов.

## Реализация
```cpp
struct Node { map<char, int> next; int l, r, strId; bool end = false; };
void insert(int strId, const string &s) {
    int v = 0, i = 0;
    while (i < (int)s.size()) {
        auto it = nodes[v].next.find(s[i]); if (it == nodes[v].next.end()) { int u = newNode(strId, i, s.size()); nodes[u].end = true; nodes[v].next[s[i]] = u; return; }
        int u = it->second, len = nodes[u].r - nodes[u].l, k = 0; while (k < len && i + k < (int)s.size() && str[nodes[u].strId][nodes[u].l + k] == s[i + k]) k++;
        if (k == len) { v = u; i += k; continue; }
        splitEdge(v, u, k); v = nodes[v].next[s[i]]; i += k;
    }
    nodes[v].end = true;
}
```

## Сложность
O(|s| + число сравнений меток).

## Ловушки
- Метки через индексы, а не копии
- Разделение ребра создаёт узел с двумя детьми
- Конец строки отмечать в узле, а не в метке
