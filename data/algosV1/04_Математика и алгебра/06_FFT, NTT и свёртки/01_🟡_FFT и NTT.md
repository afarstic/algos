# FFT и NTT

**Уровень:** 🟡 регион
**Путь:** Блок 4 «Математика и алгебра» → Тема 6 «FFT, NTT и свёртки»
**Статус:** ✅ конспект заполнен

## Краткое описание
FFT и NTT перемножают многочлены за O(n log n); NTT работает в кольце вычетов по подходящему простому модулю без погрешности.

## Идея
Свёртка `c_k = Σ a_i b_{k−i}` через прямое преобразование, поточечное произведение и обратное. NTT требует `p = c · 2^k + 1` и первообразного корня (например, `998244353 = 119 · 2²³ + 1`, `g = 3`). FFT на `complex<double>` проще для вещественных данных, но даёт погрешность — безопасен при значениях до ~10⁵ и длине 10⁶ (иначе разбиение).

## Реализация
```cpp
void ntt(vector<ll> &a, bool inv) {
    int n = a.size();
    for (int i = 1, j = 0; i < n; i++) { int bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) swap(a[i], a[j]); }
    for (int len = 2; len <= n; len <<= 1) {
        ll w = power(3, (MOD - 1) / len); if (inv) w = power(w, MOD - 2);
        for (int i = 0; i < n; i += len) { ll cur = 1; for (int j = 0; j < len / 2; j++) { ll u = a[i + j], v = a[i + j + len / 2] * cur % MOD; a[i + j] = (u + v) % MOD; a[i + j + len / 2] = (u - v + MOD) % MOD; cur = cur * w % MOD; } }
    }
    if (inv) { ll ni = power(n, MOD - 2); for (auto &x : a) x = x * ni % MOD; }
}
```

## Сложность
O(n log n).

## Ловушки
- Размер — степень двойки ≥ `deg A + deg B + 1`
- Модуль должен допускать корень порядка `n`
- Для FFT с double: округление `llround`
