# SA, LCP и RMQ

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 4 «Строки в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Суффиксный массив (удвоение), массив LCP (Касаи) и RMQ: запросы LCP двух суффиксов за O(1).

## Идея
SA строится за O(n log n) сортировкой пар рангов. LCP по алгоритму Касаи за O(n). Sparse table над LCP — минимум на отрезке; LCP двух суффиксов равен минимуму между их рангами.

## Реализация
```cpp
vector<int> buildSA(string s) { s += '$'; int n = s.size(); vector<int> p(n), c(n), pn(n), cn(n); iota(p.begin(), p.end(), 0); sort(p.begin(), p.end(), [&](int a, int b) { return s[a] < s[b]; }); c[p[0]] = 0; for (int i = 1; i < n; i++) c[p[i]] = c[p[i - 1]] + (s[p[i]] != s[p[i - 1]]);
    for (int h = 0; (1 << h) < n; h++) { for (int i = 0; i < n; i++) { pn[i] = p[i] - (1 << h); if (pn[i] < 0) pn[i] += n; } vector<int> cnt(max(n, 256)); for (int i = 0; i < n; i++) cnt[c[pn[i]]]++; for (int i = 1; i < (int)cnt.size(); i++) cnt[i] += cnt[i - 1]; for (int i = n - 1; i >= 0; i--) p[--cnt[c[pn[i]]]] = pn[i]; cn[p[0]] = 0; for (int i = 1; i < n; i++) { pair<int, int> cur = {c[p[i]], c[(p[i] + (1 << h)) % n]}, prv = {c[p[i - 1]], c[(p[i - 1] + (1 << h)) % n]}; cn[p[i]] = cn[p[i - 1]] + (cur != prv); } c = cn; }
    p.erase(p.begin()); return p; }
vector<int> kasai(const string &s, const vector<int> &sa) { int n = s.size(); vector<int> rk(n), lcp(max(0, n - 1)); for (int i = 0; i < n; i++) rk[sa[i]] = i; for (int i = 0, k = 0; i < n; i++) { if (rk[i] == n - 1) { k = 0; continue; } int j = sa[rk[i] + 1]; while (i + k < n && j + k < n && s[i + k] == s[j + k]) k++; lcp[rk[i]] = k; if (k) k--; } return lcp; }
// LCP суффиксов i, j: rmq(min(rk[i], rk[j]), max(rk[i], rk[j]) - 1) над lcp
```

## Сложность
O(n log n) для SA, O(n) для LCP, O(1) запрос.

## Ловушки
- Терминатор `$` меньше всех
- `lcp[i]` — между `sa[i]` и `sa[i+1]`
- Случай `i == j` отдельно
