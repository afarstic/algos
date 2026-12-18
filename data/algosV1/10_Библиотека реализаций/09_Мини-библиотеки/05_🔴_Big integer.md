# Big integer

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Длинная арифметика: сложение, вычитание, умножение и деление на `int` для больших неотрицательных чисел в базе 10⁹.

## Идея
Число — вектор «цифр» в базе `10⁹` (младшая первой). Сложение и вычитание с переносом, умножение школьное (или через FFT для больших), деление на малое число с остатком.

## Реализация
```cpp
struct Big { vector<int> d; static const int BASE = 1000000000; Big(ll x = 0) { while (x) d.push_back(x % BASE), x /= BASE; }
    Big operator+(const Big &o) const { Big r; int carry = 0; for (size_t i = 0; i < max(d.size(), o.d.size()) || carry; i++) { ll s = carry + (i < d.size() ? d[i] : 0) + (i < o.d.size() ? o.d[i] : 0); r.d.push_back(s % BASE); carry = s / BASE; } return r; }
    Big operator*(const Big &o) const { Big r; r.d.assign(d.size() + o.d.size() + 1, 0); for (size_t i = 0; i < d.size(); i++) { ll carry = 0; for (size_t j = 0; j < o.d.size() || carry; j++) { ll cur = r.d[i + j] + carry + (ll)d[i] * (j < o.d.size() ? o.d[j] : 0); r.d[i + j] = cur % BASE; carry = cur / BASE; } } while (!r.d.empty() && r.d.back() == 0) r.d.pop_back(); return r; }
    string str() const { if (d.empty()) return "0"; string s = to_string(d.back()); for (int i = (int)d.size() - 2; i >= 0; i--) { string t = to_string(d[i]); s += string(9 - t.size(), '0') + t; } return s; } };
```

## Сложность
Умножение O(nm), сложение O(n).

## Ловушки
- Нулевое число — пустой вектор
- Нули в старших разрядах
- Для больших чисел — Карацуба/FFT
