# SAM

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 4 «Строки в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Суффиксный автомат (SAM): построение за O(n), число различных подстрок, вхождения, k-я подстрока.

## Идея
Состояния соответствуют классам `endpos`; переход `extend(c)` создаёт состояние, добавляет переходы по суффиксным ссылкам и при необходимости клонирует. Подсчёт `cnt` — накопление по ссылкам в порядке убывания `len`.

## Реализация
```cpp
struct SAM {
    struct St { int len = 0, link = -1; array<int, 26> nx; St() { nx.fill(-1); } }; vector<St> st; int last = 0; vector<ll> cnt;
    SAM() { st.emplace_back(); }
    void extend(char ch) { int c = ch - 'a', cur = st.size(); st.emplace_back(); st[cur].len = st[last].len + 1; cnt.resize(st.size()); cnt[cur] = 1; int p = last; while (p != -1 && st[p].nx[c] == -1) st[p].nx[c] = cur, p = st[p].link; if (p == -1) st[cur].link = 0; else { int q = st[p].nx[c]; if (st[p].len + 1 == st[q].len) st[cur].link = q; else { int cl = st.size(); st.push_back(st[q]); cnt.resize(st.size()); cnt[cl] = 0; st[cl].len = st[p].len + 1; while (p != -1 && st[p].nx[c] == q) st[p].nx[c] = cl, p = st[p].link; st[q].link = st[cur].link = cl; } } last = cur; }
    void finalize() { vector<int> order(st.size()); iota(order.begin(), order.end(), 0); sort(order.begin(), order.end(), [&](int a, int b) { return st[a].len > st[b].len; }); cnt.resize(st.size()); for (int v : order) if (st[v].link >= 0) cnt[st[v].link] += cnt[v]; }
    ll distinct() const { ll r = 0; for (size_t v = 1; v < st.size(); v++) r += st[v].len - st[st[v].link].len; return r; }
};
```

## Сложность
O(n |Σ|) построение.

## Ловушки
- Клоны получают `cnt = 0`
- Не держать ссылки на `st[...]` после `push_back`
- Сортировка по `len` — подсчётом для O(n)
