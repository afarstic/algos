# Segment tree beats

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 1 «Структуры данных в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Segment tree beats: операции `chmin` на отрезке и запросы суммы/максимума за амортизированный O((n + q) log n).

## Идея
Узел хранит максимум, строгий второй максимум, количество максимумов, сумму. `chmin(x)` применяется как тег, если `se < x < mx`, иначе рекурсия вглубь. Тег `chmin` спускается детям с максимумом больше родительского.

## Реализация
```cpp
struct Beats {
    int n; vector<ll> sum; vector<int> mx, se, cnt; const int NEG = INT_MIN;
    Beats(const vector<int> &a) : n(a.size()), sum(4 * n), mx(4 * n), se(4 * n), cnt(4 * n) { build(1, 0, n - 1, a); }
    void pull(int v) { int L = 2 * v, R = L + 1; sum[v] = sum[L] + sum[R]; if (mx[L] > mx[R]) mx[v] = mx[L], cnt[v] = cnt[L], se[v] = max(se[L], mx[R]); else if (mx[L] < mx[R]) mx[v] = mx[R], cnt[v] = cnt[R], se[v] = max(mx[L], se[R]); else mx[v] = mx[L], cnt[v] = cnt[L] + cnt[R], se[v] = max(se[L], se[R]); }
    void build(int v, int l, int r, const vector<int> &a) { if (l == r) { mx[v] = a[l]; sum[v] = a[l]; se[v] = NEG; cnt[v] = 1; return; } int m = (l + r) / 2; build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a); pull(v); }
    void apply(int v, int x) { if (mx[v] <= x) return; sum[v] -= (ll)(mx[v] - x) * cnt[v]; mx[v] = x; }
    void push(int v) { apply(2 * v, mx[v]); apply(2 * v + 1, mx[v]); }
    void chmin(int v, int l, int r, int ql, int qr, int x) { if (qr < l || r < ql || mx[v] <= x) return; if (ql <= l && r <= qr && se[v] < x) { apply(v, x); return; } push(v); int m = (l + r) / 2; chmin(2 * v, l, m, ql, qr, x); chmin(2 * v + 1, m + 1, r, ql, qr, x); pull(v); }
    ll qsum(int v, int l, int r, int ql, int qr) { if (qr < l || r < ql) return 0; if (ql <= l && r <= qr) return sum[v]; push(v); int m = (l + r) / 2; return qsum(2 * v, l, m, ql, qr) + qsum(2 * v + 1, m + 1, r, ql, qr); }
};
```

## Сложность
Амортизированно O((n + q) log n).

## Ловушки
- `se` — строгий второй максимум
- Тег применяется только при `se < x`
- С range add нужна расширенная версия (два тега add)
