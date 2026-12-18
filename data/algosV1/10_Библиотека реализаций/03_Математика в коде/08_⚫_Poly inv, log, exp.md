# Poly inv, log, exp

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 3 «Математика в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Операции над формальными рядами: обратный ряд, логарифм, экспонента (метод Ньютона) на NTT.

## Идея
`inv`: `B ← B(2 − AB)` удвоением; `log A = ∫ A'/A`; `exp`: `E ← E(1 − log E + A)`. Условия: `A(0) ≠ 0` для `inv`, `A(0) = 1` для `log`, `A(0) = 0` для `exp`.

## Реализация
```cpp
vector<ll> inv(const vector<ll> &a, int n) { vector<ll> b = {power(a[0], MOD - 2)}; for (int m = 1; m < n; m <<= 1) { vector<ll> cut(a.begin(), a.begin() + min((int)a.size(), 2 * m)); auto t = multiply(multiply(b, b), cut); t.resize(2 * m); vector<ll> nb(2 * m); for (int i = 0; i < 2 * m; i++) nb[i] = ((i < m ? 2 * b[i] : 0) - t[i] + MOD) % MOD; b = nb; } b.resize(n); return b; }
vector<ll> deriv(const vector<ll> &a) { vector<ll> r; for (size_t i = 1; i < a.size(); i++) r.push_back(a[i] * i % MOD); return r; }
vector<ll> integ(const vector<ll> &a) { vector<ll> r(a.size() + 1); for (size_t i = 0; i < a.size(); i++) r[i + 1] = a[i] * power(i + 1, MOD - 2) % MOD; return r; }
vector<ll> logSeries(const vector<ll> &a, int n) { auto r = multiply(deriv(a), inv(a, n)); r.resize(n - 1); auto res = integ(r); res.resize(n); return res; }
vector<ll> expSeries(const vector<ll> &a, int n) { vector<ll> e = {1}; for (int m = 1; m < n; m <<= 1) { auto l = logSeries(e, 2 * m); vector<ll> t(2 * m); for (int i = 0; i < 2 * m; i++) t[i] = ((i < (int)a.size() ? a[i] : 0) - (i < (int)l.size() ? l[i] : 0) + MOD) % MOD; t[0] = (t[0] + 1) % MOD; e = multiply(e, t); e.resize(2 * m); } e.resize(n); return e; }
```

## Сложность
O(n log n) для `inv`, `log`; `exp` с большей константой.

## Ловушки
- Усечение до нужной длины после каждой операции
- Свободные члены в допустимых пределах
- Обратные `i` в `integ` через предвычисленные инверсы
