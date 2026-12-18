# Link-cut tree

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 1 «Структуры данных в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Link-cut tree: динамический лес с операциями `link`, `cut`, `makeRoot`, `findRoot` и суммой на пути за амортизированный O(log n).

## Идея
Дерево разбито на предпочитаемые пути, каждый в splay-дереве. `access(v)` строит путь корень–`v`. Разворот пути — флаг `rev`. Агрегат пути (сумма) хранится в splay-корне.

## Реализация
```cpp
struct LCT {
    vector<array<int, 2>> ch; vector<int> par; vector<bool> rev; vector<ll> val, sum;
    LCT(int n) : ch(n + 1), par(n + 1), rev(n + 1), val(n + 1), sum(n + 1) {}
    bool isRoot(int x) { return ch[par[x]][0] != x && ch[par[x]][1] != x; }
    void upd(int x) { sum[x] = sum[ch[x][0]] + sum[ch[x][1]] + val[x]; }
    void push(int x) { if (rev[x]) { swap(ch[x][0], ch[x][1]); for (int c : {ch[x][0], ch[x][1]}) if (c) rev[c] = !rev[c]; rev[x] = false; } }
    void rot(int x) { int p = par[x], g = par[p]; bool d = ch[p][1] == x; if (!isRoot(p)) ch[g][ch[g][1] == p] = x; par[x] = g; ch[p][d] = ch[x][!d]; if (ch[x][!d]) par[ch[x][!d]] = p; ch[x][!d] = p; par[p] = x; upd(p); upd(x); }
    void splay(int x) { vector<int> st = {x}; for (int y = x; !isRoot(y);) st.push_back(y = par[y]); while (!st.empty()) push(st.back()), st.pop_back(); while (!isRoot(x)) { int p = par[x]; if (!isRoot(p)) rot((ch[p][1] == x) == (ch[par[p]][1] == p) ? p : x); rot(x); } }
    void access(int x) { int last = 0; for (int y = x; y; y = par[y]) { splay(y); ch[y][1] = last; upd(y); last = y; } splay(x); }
    void makeRoot(int x) { access(x); rev[x] = !rev[x]; }
    int findRoot(int x) { access(x); push(x); while (ch[x][0]) { x = ch[x][0]; push(x); } splay(x); return x; }
    void link(int x, int y) { makeRoot(x); if (findRoot(y) != x) par[x] = y; }
    void cut(int x, int y) { makeRoot(x); access(y); if (ch[y][0] == x && !ch[x][1]) { ch[y][0] = par[x] = 0; upd(y); } }
    ll pathSum(int x, int y) { makeRoot(x); access(y); return sum[y]; }
    void setVal(int x, ll v) { access(x); val[x] = v; upd(x); }
};
```

## Сложность
O(log n) амортизированно.

## Ловушки
- Вершины нумеруются с 1 (0 — «пустой»)
- `findRoot` завершает `splay`
- Для рёберных значений — вершины-рёбра
