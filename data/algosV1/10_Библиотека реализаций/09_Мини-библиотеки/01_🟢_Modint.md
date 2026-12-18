# Modint

**Уровень:** 🟢 база
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Класс `Modint`: арифметика по модулю с перегруженными операторами, быстрым возведением в степень и обратным элементом.

## Идея
Хранит значение в `[0, MOD)`; сложение/вычитание/умножение с нормализацией; деление через `inv` (малая теорема Ферма для простого модуля).

## Реализация
```cpp
template<ll M> struct Modint { ll v; Modint(ll x = 0) : v((x % M + M) % M) {}
    Modint operator+(Modint o) const { return Modint(v + o.v); } Modint operator-(Modint o) const { return Modint(v - o.v); } Modint operator*(Modint o) const { return Modint(v * o.v); }
    Modint pow(ll e) const { Modint r(1), b = *this; for (; e; e >>= 1, b = b * b) if (e & 1) r = r * b; return r; }
    Modint inv() const { return pow(M - 2); } Modint operator/(Modint o) const { return *this * o.inv(); }
    bool operator==(Modint o) const { return v == o.v; } };
using mint = Modint<998244353>;
```

## Сложность
O(1) арифметика, O(log M) `pow`.

## Ловушки
- Модуль простой для `inv`
- Входные значения нормализуются
- Для 64-битных модулей — `__int128`
