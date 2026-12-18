# Li Chao

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 1 «Структуры данных в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Дерево Ли Чао: онлайн-добавление прямых и минимум по `x` на целочисленном диапазоне за O(log C).

## Идея
Каждый узел отрезка `[l, r]` хранит одну прямую, оптимальную в середине. При вставке сравниваем с хранимой в середине; худшая спускается в сторону, где она может победить. Динамические узлы позволяют диапазон до 10⁹ и более.

## Реализация
```cpp
struct LiChao {
    struct Line { ll k, b; ll eval(ll x) const { return k * x + b; } };
    struct Node { Line ln; int l = -1, r = -1; }; vector<Node> t; ll lo, hi;
    LiChao(ll lo, ll hi) : lo(lo), hi(hi) { t.push_back({{0, LLONG_MAX / 4}}); }
    void add(Line nw) { int v = 0; ll l = lo, r = hi; while (true) { ll m = l + (r - l) / 2; bool lef = nw.eval(l) < t[v].ln.eval(l), mid = nw.eval(m) < t[v].ln.eval(m); if (mid) swap(t[v].ln, nw); if (l == r) return; if (lef != mid) { if (t[v].l == -1) { t[v].l = t.size(); t.push_back({nw}); return; } v = t[v].l; r = m; } else { if (t[v].r == -1) { t[v].r = t.size(); t.push_back({nw}); return; } v = t[v].r; l = m + 1; } } }
    ll query(ll x) const { int v = 0; ll l = lo, r = hi, res = LLONG_MAX; while (v != -1) { res = min(res, t[v].ln.eval(x)); if (l == r) break; ll m = l + (r - l) / 2; if (x <= m) v = t[v].l, r = m; else v = t[v].r, l = m + 1; } return res; }
};
```

## Сложность
O(log C) на операцию.

## Ловушки
- `LLONG_MAX / 4` как «пустая» прямая во избежание переполнения
- Запрашиваемые `x` внутри `[lo, hi]`
- Для максимума инвертировать знаки
