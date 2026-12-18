# Миллер–Рабин и Pollard rho

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 3 «Математика в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Тест Миллера–Рабина для 64-битных чисел и факторизация ρ-алгоритмом Полларда.

## Идея
Миллер–Рабин с фиксированным набором оснований (первые 12 простых) детерминированный для `n < 3.3·10²⁴`. Pollard ρ с функцией `x² + c` и алгоритмом Брента находит делитель за `O(n^{1/4})`. Факторизация рекурсивна: если `n` простое — добавить, иначе разделить.

## Реализация
```cpp
ull mulmod(ull a, ull b, ull m) { return (__uint128_t)a * b % m; }
ull powmod(ull a, ull e, ull m) { ull r = 1; a %= m; for (; e; e >>= 1, a = mulmod(a, a, m)) if (e & 1) r = mulmod(r, a, m); return r; }
bool isPrime(ull n) { if (n < 2) return false; for (ull p : {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37}) if (n % p == 0) return n == p; ull d = n - 1; int s = 0; while (!(d & 1)) d >>= 1, s++; for (ull a : {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37}) { ull x = powmod(a, d, n); if (x == 1 || x == n - 1) continue; bool comp = true; for (int r = 1; r < s; r++) { x = mulmod(x, x, n); if (x == n - 1) { comp = false; break; } } if (comp) return false; } return true; }
ull rho(ull n) { if (n % 2 == 0) return 2; ull c = rng() % (n - 1) + 1, x = rng() % n, y = x, d = 1; auto f = [&](ull v) { return (mulmod(v, v, n) + c) % n; }; while (d == 1) { x = f(x); y = f(f(y)); d = __gcd(x > y ? x - y : y - x, n); if (d == n) return rho(n); } return d; }
void factor(ull n, vector<ull> &out) { if (n == 1) return; if (isPrime(n)) { out.push_back(n); return; } ull d = rho(n); factor(d, out); factor(n / d, out); }
```

## Сложность
O(k log² n) для теста, O(n^{1/4}) для ρ.

## Ловушки
- `__uint128_t` для умножения
- Малые простые отдельно
- При `d == n` смена `c`
