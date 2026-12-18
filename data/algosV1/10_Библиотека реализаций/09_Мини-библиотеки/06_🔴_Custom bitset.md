# Custom bitset

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Собственный bitset с динамическим размером: операции `|`, `&`, `^`, сдвиги, подсчёт и поиск первой единицы по словам.

## Идея
Хранит `vector<ull>`; побитовые операции — по словам; сдвиг учитывает переносы между словами. Нужен, когда размер известен только во время выполнения.

## Реализация
```cpp
struct DynBitset { int n; vector<ull> w; DynBitset(int n = 0) : n(n), w((n + 63) / 64) {} void set(int i) { w[i >> 6] |= 1ULL << (i & 63); } bool test(int i) const { return w[i >> 6] >> (i & 63) & 1; }
    DynBitset &operator|=(const DynBitset &o) { for (size_t i = 0; i < w.size(); i++) w[i] |= o.w[i]; return *this; }
    DynBitset shl(int k) const { DynBitset r(n); int ws = k >> 6, bs = k & 63; for (int i = (int)w.size() - 1; i >= ws; i--) { r.w[i] = w[i - ws] << bs; if (bs && i - ws - 1 >= 0) r.w[i] |= w[i - ws - 1] >> (64 - bs); } r.trim(); return r; }
    void trim() { if (n & 63) w.back() &= (1ULL << (n & 63)) - 1; } int count() const { int c = 0; for (ull x : w) c += __builtin_popcountll(x); return c; } };
```

## Сложность
O(n / 64) на операцию.

## Ловушки
- Обнулять «лишние» биты в последнем слове (`trim`)
- Сдвиг на `bs = 0` без `>> 64` (UB)
- Размеры операндов совпадают
