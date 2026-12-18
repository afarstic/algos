# FFT и точность

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 3 «Математика в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
FFT на `complex<double>` с контролем точности: умножение многочленов с целыми коэффициентами до ~10⁶ при значениях до 10⁵ без потери.

## Идея
Точность определяется `n · max² · eps`; для больших значений — разбиение коэффициентов на части по 15 бит. Предвычисление корней через `cos/sin` для каждой степени устойчивее накопления умножением. Результат округляется `llround`.

## Реализация
```cpp
typedef complex<double> cd;
void fft(vector<cd> &a, bool inv) {
    int n = a.size(); for (int i = 1, j = 0; i < n; i++) { int bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) swap(a[i], a[j]); }
    for (int len = 2; len <= n; len <<= 1) { double ang = 2 * M_PI / len * (inv ? -1 : 1); for (int i = 0; i < n; i += len) for (int j = 0; j < len / 2; j++) { cd w(cos(ang * j), sin(ang * j)), u = a[i + j], v = a[i + j + len / 2] * w; a[i + j] = u + v; a[i + j + len / 2] = u - v; } }
    if (inv) for (auto &x : a) x /= n;
}
vector<ll> multiplyFFT(const vector<ll> &a, const vector<ll> &b) { int need = a.size() + b.size() - 1, n = 1; while (n < need) n <<= 1; vector<cd> fa(a.begin(), a.end()), fb(b.begin(), b.end()); fa.resize(n); fb.resize(n); fft(fa, false); fft(fb, false); for (int i = 0; i < n; i++) fa[i] *= fb[i]; fft(fa, true); vector<ll> r(need); for (int i = 0; i < need; i++) r[i] = llround(fa[i].real()); return r; }
```

## Сложность
O(n log n).

## Ловушки
- Точность ограничена: проверять границы значений
- Для произвольного модуля — разбиение коэффициентов
- `cos/sin` в цикле дорого: предвычислить корни
