# Rational

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Класс `Rational`: точная арифметика дробей с автоматическим сокращением и сравнением перекрёстным умножением.

## Идея
Хранит числитель и знаменатель (знаменатель > 0), после каждой операции делит на `gcd`. Сравнение `a/b < c/d` ⇔ `a d < c b`. Для больших значений — `__int128`.

## Реализация
```cpp
struct Rat { __int128 n, d; Rat(__int128 a = 0, __int128 b = 1) : n(a), d(b) { norm(); } static __int128 g(__int128 a, __int128 b) { if (a < 0) a = -a; if (b < 0) b = -b; while (b) { a %= b; swap(a, b); } return a; } void norm() { if (d < 0) n = -n, d = -d; __int128 x = g(n, d); if (x > 1) n /= x, d /= x; }
    Rat operator+(const Rat &o) const { return Rat(n * o.d + o.n * d, d * o.d); } Rat operator-(const Rat &o) const { return Rat(n * o.d - o.n * d, d * o.d); } Rat operator*(const Rat &o) const { return Rat(n * o.n, d * o.d); } Rat operator/(const Rat &o) const { return Rat(n * o.d, d * o.n); } bool operator<(const Rat &o) const { return n * o.d < o.n * d; } };
```

## Сложность
O(log) на операцию (`gcd`).

## Ловушки
- Знаменатель не ноль
- Рост чисел в цепочке операций
- Печать `__int128` — вручную
