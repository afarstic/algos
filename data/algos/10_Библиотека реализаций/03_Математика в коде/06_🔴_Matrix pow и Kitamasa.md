# Matrix pow и Kitamasa

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 3 «Математика в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Матричное возведение в степень и метод Китамасы: линейные рекуррентности порядка `k` за `O(k³ log n)` и `O(k² log n)`.

## Идея
Матрица перехода `M` возводится в степень `n`; вектор состояния — начальные члены. Китамаса оперирует с многочленами по модулю характеристического: `x^n mod P(x)`, и `a_n = Σ r_j a_j`.

## Реализация
```cpp
typedef vector<vector<ll>> Mat;
Mat mul(const Mat &A, const Mat &B) { int n = A.size(); Mat C(n, vector<ll>(n)); for (int i = 0; i < n; i++) for (int k = 0; k < n; k++) if (A[i][k]) for (int j = 0; j < n; j++) C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % MOD; return C; }
Mat mpow(Mat A, ll e) { int n = A.size(); Mat R(n, vector<ll>(n)); for (int i = 0; i < n; i++) R[i][i] = 1; for (; e; e >>= 1, A = mul(A, A)) if (e & 1) R = mul(R, A); return R; }
ll kitamasa(const vector<ll> &c, const vector<ll> &a0, ll n) { int k = c.size(); auto mulPoly = [&](const vector<ll> &a, const vector<ll> &b) { vector<ll> r(2 * k); for (int i = 0; i < k; i++) for (int j = 0; j < k; j++) r[i + j] = (r[i + j] + a[i] * b[j]) % MOD; for (int i = 2 * k - 1; i >= k; i--) for (int j = 0; j < k; j++) r[i - 1 - j] = (r[i - 1 - j] + r[i] * c[j]) % MOD; r.resize(k); return r; };
    vector<ll> base(k), res(k); if (k == 1) base[0] = c[0] % MOD; else base[1] = 1; res[0] = 1; for (; n; n >>= 1, base = mulPoly(base, base)) if (n & 1) res = mulPoly(res, base); ll ans = 0; for (int i = 0; i < k; i++) ans = (ans + res[i] * a0[i]) % MOD; return ans; }
```

## Сложность
O(k³ log n) и O(k² log n).

## Ловушки
- `a_n = Σ c_j a_{n−1−j}` — согласованное соответствие индексов
- Крайний случай `k = 1`
- Переполнение `ll` — модуль после каждого умножения
