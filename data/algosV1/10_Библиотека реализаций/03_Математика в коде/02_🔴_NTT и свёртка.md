# NTT и свёртка

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 3 «Математика в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
NTT и свёртка по модулю 998244353: перемножение многочленов за O(n log n).

## Идея
Размер — степень двойки `≥ deg A + deg B + 1`; корень порядка `2^k` — `3^{(p−1)/len}`. Результат обрезается до нужной длины. Для других модулей — три NTT и КТО.

## Реализация
```cpp
const ll MOD = 998244353, G = 3;
void ntt(vector<ll> &a, bool inv) {
    int n = a.size(); for (int i = 1, j = 0; i < n; i++) { int bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) swap(a[i], a[j]); }
    for (int len = 2; len <= n; len <<= 1) { ll w = power(G, (MOD - 1) / len); if (inv) w = power(w, MOD - 2); for (int i = 0; i < n; i += len) { ll cur = 1; for (int j = 0; j < len / 2; j++) { ll u = a[i + j], v = a[i + j + len / 2] * cur % MOD; a[i + j] = (u + v) % MOD; a[i + j + len / 2] = (u - v + MOD) % MOD; cur = cur * w % MOD; } } }
    if (inv) { ll ni = power(n, MOD - 2); for (auto &x : a) x = x * ni % MOD; }
}
vector<ll> multiply(vector<ll> a, vector<ll> b) { int need = a.size() + b.size() - 1, n = 1; while (n < need) n <<= 1; a.resize(n); b.resize(n); ntt(a, false); ntt(b, false); for (int i = 0; i < n; i++) a[i] = a[i] * b[i] % MOD; ntt(a, true); a.resize(need); return a; }
```

## Сложность
O(n log n).

## Ловушки
- Модуль должен допускать корень нужного порядка
- Нулевая длина входа
- Для малых размеров — наивное умножение
