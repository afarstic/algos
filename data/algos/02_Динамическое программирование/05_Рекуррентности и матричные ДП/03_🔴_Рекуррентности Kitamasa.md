# Рекуррентности Kitamasa

**Уровень:** 🔴 закл
**Путь:** Блок 2 «Динамическое программирование» → Тема 5 «Рекуррентности и матричные ДП»
**Статус:** ✅ конспект заполнен

## Краткое описание
Метод Китамасы находит n-й член линейной рекуррентности порядка k за O(k² log n) (или O(k log k log n) с FFT).

## Идея
Для `a_n = Σ c_i a_{n−i}` хотим выразить `x^n mod P(x)`, где `P(x) = x^k − Σ c_i x^{k−i}` — характеристический многочлен. Тогда `a_n = Σ r_j a_j`, где `x^n ≡ Σ r_j x^j (mod P)`. Возводим `x` в степень бинарным способом с умножением многочленов и взятием остатка по `P`. Если `P` задан, не нужны матрицы размера k × k (O(k³ log n)).

## Реализация
```cpp
vector<ll> mulMod(const vector<ll> &a, const vector<ll> &b, const vector<ll> &c) {   // c[i] — коэффициенты рекуррентности
    int k = c.size(); vector<ll> r(2 * k, 0);
    for (int i = 0; i < k; i++) for (int j = 0; j < k; j++) r[i + j] = (r[i + j] + a[i] * b[j]) % MOD;
    for (int i = 2 * k - 1; i >= k; i--) for (int j = 0; j < k; j++) r[i - 1 - j] = (r[i - 1 - j] + r[i] * c[j]) % MOD;
    r.resize(k); return r;
}
ll kitamasa(const vector<ll> &c, const vector<ll> &a0, ll n) {
    int k = c.size(); vector<ll> base(k), res(k);
    if (k == 1) base[0] = c[0]; else base[1] = 1;
    res[0] = 1;
    for (; n; n >>= 1, base = mulMod(base, base, c)) if (n & 1) res = mulMod(res, base, c);
    ll ans = 0; for (int i = 0; i < k; i++) ans = (ans + res[i] * a0[i]) % MOD; return ans;
}
```

## Сложность
O(k² log n).

## Ловушки
- Правильное соответствие `c[j]` и `a_{n−1−j}`
- Начальные члены `a0[0..k−1]`
- Крайний случай `k = 1`
