# Persistent array

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Персистентный массив: версии с доступом и изменением элемента за O(log n) на дереве с копированием путей.

## Идея
Дерево отрезков по индексам, листья хранят значения; `set` создаёт новую версию копированием O(log n) узлов; `get(version, i)` — спуск от корня версии.

## Реализация
```cpp
struct PArray { struct Node { int l = 0, r = 0, val = 0; }; vector<Node> t; vector<int> roots; int n;
    PArray(int n, const vector<int> &a) : n(n) { t.emplace_back(); roots.push_back(build(0, n - 1, a)); }
    int build(int l, int r, const vector<int> &a) { int v = t.size(); t.emplace_back(); if (l == r) { t[v].val = a[l]; return v; } int m = (l + r) / 2; int L = build(l, m, a), R = build(m + 1, r, a); t[v].l = L; t[v].r = R; return v; }
    int set(int prev, int l, int r, int pos, int val) { int v = t.size(); t.push_back(t[prev]); if (l == r) { t[v].val = val; return v; } int m = (l + r) / 2; if (pos <= m) { int x = set(t[prev].l, l, m, pos, val); t[v].l = x; } else { int x = set(t[prev].r, m + 1, r, pos, val); t[v].r = x; } return v; }
    int version(int ver, int pos, int val) { roots.push_back(set(roots[ver], 0, n - 1, pos, val)); return roots.size() - 1; }
    int get(int ver, int pos) const { int v = roots[ver], l = 0, r = n - 1; while (l < r) { int m = (l + r) / 2; if (pos <= m) v = t[v].l, r = m; else v = t[v].r, l = m + 1; } return t[v].val; } };
```

## Сложность
O(log n) на версию и чтение.

## Ловушки
- Новая версия копирует узлы по пути
- Не держать ссылки на элементы `vector` при `push_back`
- Версии образуют дерево (копирование от любой)
