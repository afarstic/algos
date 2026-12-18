# Karatsuba и Toom

**Уровень:** 🟡 регион
**Путь:** Блок 4 «Математика и алгебра» → Тема 6 «FFT, NTT и свёртки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Умножение Карацубы и Тум–Кука для небольших многочленов: O(n^{1.585}) и ниже без FFT, быстро на малых размерах.

## Идея
Карацуба: `A = A₀ + x^m A₁`, `B` аналогично; `AB = A₀B₀ + x^m((A₀+A₁)(B₀+B₁) − A₀B₀ − A₁B₁) + x^{2m} A₁B₁` — три рекурсивных умножения вместо четырёх. Для n ≤ 32–64 быстрее обычного умножения по школьной схеме; для больших лучше NTT. Применяется для больших целых чисел и перемножения без подходящего модуля.

## Реализация
```cpp
vector<ll> karatsuba(const vector<ll> &a, const vector<ll> &b) {
    int n = a.size(); if (n <= 32) { vector<ll> r(2 * n - 1); for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) r[i + j] += a[i] * b[j]; return r; }
    int h = n / 2; vector<ll> a0(a.begin(), a.begin() + h), a1(a.begin() + h, a.end()), b0(b.begin(), b.begin() + h), b1(b.begin() + h, b.end());
    auto z0 = karatsuba(a0, b0), z2 = karatsuba(a1, b1);
    vector<ll> sa = a1, sb = b1; for (int i = 0; i < h; i++) sa[i] += a0[i], sb[i] += b0[i];
    auto z1 = karatsuba(sa, sb); vector<ll> r(2 * n - 1);
    for (size_t i = 0; i < z0.size(); i++) r[i] += z0[i], z1[i] -= z0[i];
    for (size_t i = 0; i < z2.size(); i++) r[i + 2 * h] += z2[i], z1[i] -= z2[i];
    for (size_t i = 0; i < z1.size(); i++) r[i + h] += z1[i]; return r;
}
```

## Сложность
O(n^{1.585}).

## Ловушки
- Размеры должны быть одинаковыми (дополнять нулями)
- Нечётная длина требует аккуратного деления
- Для больших n NTT выигрывает
