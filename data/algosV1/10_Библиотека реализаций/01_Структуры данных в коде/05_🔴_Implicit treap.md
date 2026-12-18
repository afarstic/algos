# Implicit treap

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 1 «Структуры данных в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Неявное декартово дерево (implicit treap): вставка/удаление по позиции, разворот и сумма на отрезке, разрезание и склейка за O(log n).

## Идея
Ключ — позиция (по размерам поддеревьев); приоритеты случайны. `split(t, k)` отделяет первые `k` элементов, `merge` склеивает. Теги разворота и сумма поддерживаются в `push`/`upd`. Индексация с нуля.

## Реализация
```cpp
struct Treap {
    struct Node { int l = 0, r = 0, sz = 1; unsigned pri; ll val, sum; bool rev = false; }; vector<Node> t; mt19937 rng{712367};
    Treap() { t.emplace_back(); t[0].sz = 0; }
    int newNode(ll v) { Node x; x.pri = rng(); x.val = x.sum = v; t.push_back(x); return t.size() - 1; }
    void upd(int v) { t[v].sz = t[t[v].l].sz + t[t[v].r].sz + 1; t[v].sum = t[t[v].l].sum + t[t[v].r].sum + t[v].val; }
    void push(int v) { if (t[v].rev) { swap(t[v].l, t[v].r); if (t[v].l) t[t[v].l].rev ^= 1; if (t[v].r) t[t[v].r].rev ^= 1; t[v].rev = false; } }
    void split(int v, int k, int &a, int &b) { if (!v) { a = b = 0; return; } push(v); if (t[t[v].l].sz < k) { a = v; split(t[v].r, k - t[t[v].l].sz - 1, t[a].r, b); } else { b = v; split(t[v].l, k, a, t[b].l); } upd(v); }
    int merge(int a, int b) { if (!a || !b) return a ? a : b; if (t[a].pri > t[b].pri) { push(a); int x = merge(t[a].r, b); t[a].r = x; upd(a); return a; } push(b); int x = merge(a, t[b].l); t[b].l = x; upd(b); return b; }
    void reverse(int &root, int l, int r) { int a, b, c; split(root, l, a, b); split(b, r - l + 1, b, c); t[b].rev ^= 1; root = merge(merge(a, b), c); }
    ll query(int &root, int l, int r) { int a, b, c; split(root, l, a, b); split(b, r - l + 1, b, c); push(b); ll res = t[b].sum; root = merge(merge(a, b), c); return res; }
};
```

## Сложность
O(log n) ожидаемо на операцию.

## Ловушки
- В `reverse` поменять местами сумму не нужно (сумма симметрична)
- `push` до обращения к детям
- Не держать ссылки на элементы `vector` при `push_back`
