# Splay

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 1 «Структуры данных в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Splay-дерево: самобалансирующееся BST с амортизированным O(log n); шаблон для последовательностей (k-й, вставка, разворот).

## Идея
`splay(x)` поднимает узел в корень тройными поворотами. Для последовательностей ключ — неявная позиция; `kth(k)` ищет по размерам. Разворот — флаг в узле, `push` при спуске.

## Реализация
```cpp
struct Splay {
    vector<array<int, 2>> ch; vector<int> par, sz, val; vector<bool> rev; int root = 0;
    Splay() : ch(1), par(1), sz(1), val(1), rev(1) {}
    int newNode(int v, int p) { ch.push_back({0, 0}); par.push_back(p); sz.push_back(1); val.push_back(v); rev.push_back(false); return ch.size() - 1; }
    bool dir(int x) { return ch[par[x]][1] == x; }
    void upd(int x) { sz[x] = sz[ch[x][0]] + sz[ch[x][1]] + 1; }
    void push(int x) { if (rev[x]) { swap(ch[x][0], ch[x][1]); for (int c : {ch[x][0], ch[x][1]}) if (c) rev[c] = !rev[c]; rev[x] = false; } }
    void rot(int x) { int p = par[x], g = par[p]; bool d = dir(x), dp = g ? dir(p) : 0; ch[p][d] = ch[x][!d]; if (ch[x][!d]) par[ch[x][!d]] = p; ch[x][!d] = p; par[p] = x; par[x] = g; if (g) ch[g][dp] = x; upd(p); upd(x); }
    void pushPath(int x) { if (par[x]) pushPath(par[x]); push(x); }
    void splay(int x, int goal = 0) { pushPath(x); while (par[x] != goal) { int p = par[x]; if (par[p] != goal) rot(dir(x) == dir(p) ? p : x); rot(x); } if (!goal) root = x; }
    int kth(int k) { int x = root; while (true) { push(x); int ls = sz[ch[x][0]]; if (k < ls) x = ch[x][0]; else if (k == ls) { splay(x); return x; } else k -= ls + 1, x = ch[x][1]; } }
};
```

## Сложность
Амортизированно O(log n).

## Ловушки
- `pushPath` перед `splay`
- После `kth` узел становится корнем (иначе потеряется амортизация)
- Рекурсия `pushPath` глубока: итеративная версия на больших деревьях
