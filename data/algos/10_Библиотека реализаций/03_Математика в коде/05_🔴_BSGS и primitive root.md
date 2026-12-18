# BSGS и primitive root

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 3 «Математика в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
BSGS и первообразный корень: дискретный логарифм `aˣ ≡ b (mod p)` за O(√p) и поиск генератора мультипликативной группы.

## Идея
BSGS: `x = i·m − j`, таблица значений `b·a^j`. Первообразный корень: `g^{(p−1)/q} ≢ 1` для всех простых `q | p − 1`. Для составного модуля с `gcd(a, m) > 1` — модифицированный алгоритм.

## Реализация
```cpp
ll bsgs(ll a, ll b, ll p) { a %= p; b %= p; ll m = sqrtl(p) + 1; unordered_map<ll, ll> tbl; ll cur = b; for (ll j = 0; j < m; j++) { tbl[cur] = j; cur = cur * a % p; } ll am = power(a, m, p); cur = 1; for (ll i = 1; i <= m; i++) { cur = cur * am % p; auto it = tbl.find(cur); if (it != tbl.end()) return i * m - it->second; } return -1; }
ll primitiveRoot(ll p) { vector<ll> fac; ll ph = p - 1, n = ph; for (ll i = 2; i * i <= n; i++) if (n % i == 0) { fac.push_back(i); while (n % i == 0) n /= i; } if (n > 1) fac.push_back(n); for (ll g = 2; g < p; g++) { bool ok = true; for (ll q : fac) if (power(g, ph / q, p) == 1) { ok = false; break; } if (ok) return g; } return -1; }
```

## Сложность
O(√p) для BSGS.

## Ловушки
- `gcd(a, p) = 1`
- Минимальное решение — сохранять наибольшее `j` для значения
- Хеш-таблица может быть медленной: сортировка + бинпоиск
