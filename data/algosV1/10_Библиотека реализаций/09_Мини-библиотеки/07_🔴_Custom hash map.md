# Custom hash map

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Собственная хеш-таблица с открытой адресацией: быстрее `unordered_map` и устойчива к антихеш-тестам за счёт случайного хеша.

## Идея
Массив степени двойки, линейное пробирование, пустые ячейки помечены специальным ключом. Хеш — `splitmix64` со случайной добавкой. Удаление — через «надгробия» или перестройку.

## Реализация
```cpp
struct HashMap { vector<ull> keys, vals; vector<bool> used; int mask, cnt = 0; ull salt = rng(); HashMap(int cap = 1 << 20) : keys(cap), vals(cap), used(cap), mask(cap - 1) {}
    static ull mix(ull x) { x += 0x9e3779b97f4a7c15ULL; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL; x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL; return x ^ (x >> 31); }
    ull &operator[](ull k) { int i = mix(k ^ salt) & mask; while (used[i] && keys[i] != k) i = (i + 1) & mask; if (!used[i]) used[i] = true, keys[i] = k, vals[i] = 0, cnt++; return vals[i]; }
    bool contains(ull k) const { int i = mix(k ^ salt) & mask; while (used[i]) { if (keys[i] == k) return true; i = (i + 1) & mask; } return false; } };
```

## Сложность
O(1) ожидаемо.

## Ловушки
- Ёмкость степень двойки и с запасом (загрузка ≤ 0.5)
- Расширение таблицы при росте
- Удаление без надгробий нарушает пробирование
