# Eertree

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 4 «Строки в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Палиндромное дерево (eertree): все различные палиндромные подстроки онлайн за O(n), подсчёт вхождений.

## Идея
Две корневые вершины (длины −1 и 0), суффиксные ссылки на наибольший палиндромный суффикс. При добавлении символа ищем по ссылкам подходящее продолжение, создаём вершину и её ссылку. `occ` накапливается по ссылкам в порядке убывания длины.

## Реализация
```cpp
struct Eertree {
    struct Node { int len, link; array<int, 26> nx; Node(int l = 0, int k = 0) : len(l), link(k) { nx.fill(0); } };
    vector<Node> t; string s; int last; vector<ll> occ;
    Eertree() : last(1) { t.push_back(Node(-1, 0)); t.push_back(Node(0, 0)); occ.assign(2, 0); }
    int getLink(int v, int i) { while (i - t[v].len - 1 < 0 || s[i - t[v].len - 1] != s[i]) v = t[v].link; return v; }
    void add(char ch) { s += ch; int i = s.size() - 1, c = ch - 'a', cur = getLink(last, i); if (!t[cur].nx[c]) { int nw = t.size(); t.push_back(Node(t[cur].len + 2)); occ.push_back(0); t[nw].link = t[cur].len == -1 ? 1 : t[getLink(t[cur].link, i)].nx[c]; t[cur].nx[c] = nw; } last = t[cur].nx[c]; occ[last]++; }
    void finalize() { for (int v = t.size() - 1; v >= 2; v--) occ[t[v].link] += occ[v]; }
};
```

## Сложность
O(n |Σ|).

## Ловушки
- Вершина 0 — длина −1, вершина 1 — длина 0
- Ссылка вычисляется до записи перехода
- Число различных палиндромов = `t.size() − 2`
