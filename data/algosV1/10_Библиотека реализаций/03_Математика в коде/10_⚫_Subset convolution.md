# Subset convolution

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 3 «Математика в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Subset convolution и зета/Мёбиус-преобразования: `h[S] = Σ_{A ⊔ B = S} f[A] g[B]` за O(2ⁿ n²).

## Идея
Ранжированные преобразования: для каждого `k` берём `f` на масках размера `k`, делаем зета-преобразование, перемножаем ранги (`ĥ_k = Σ_{i+j=k} f̂_i ĝ_j`), обратное преобразование, берём ранг, равный `|S|`.

## Реализация
```cpp
void zeta(vector<ll> &a, int n) { for (int i = 0; i < n; i++) for (int m = 0; m < (1 << n); m++) if (m >> i & 1) a[m] = (a[m] + a[m ^ (1 << i)]) % MOD; }
void mobius(vector<ll> &a, int n) { for (int i = 0; i < n; i++) for (int m = 0; m < (1 << n); m++) if (m >> i & 1) a[m] = (a[m] - a[m ^ (1 << i)] + MOD) % MOD; }
vector<ll> subsetConv(const vector<ll> &f, const vector<ll> &g, int n) { int N = 1 << n; vector<vector<ll>> F(n + 1, vector<ll>(N)), G = F, H(n + 1, vector<ll>(N)); for (int m = 0; m < N; m++) F[__builtin_popcount(m)][m] = f[m], G[__builtin_popcount(m)][m] = g[m]; for (int k = 0; k <= n; k++) zeta(F[k], n), zeta(G[k], n); for (int k = 0; k <= n; k++) for (int i = 0; i <= k; i++) for (int m = 0; m < N; m++) H[k][m] = (H[k][m] + F[i][m] * G[k - i][m]) % MOD; vector<ll> h(N); for (int k = 0; k <= n; k++) mobius(H[k], n); for (int m = 0; m < N; m++) h[m] = H[__builtin_popcount(m)][m]; return h; }
```

## Сложность
O(2ⁿ n²), память O(2ⁿ n).

## Ловушки
- Модуль при вычитании
- Память `2ⁿ · (n + 1)` на три массива
- Для OR-свёртки достаточно одного зета-преобразования
