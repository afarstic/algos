# SA и sparse table на запросы

**Уровень:** 🔴 закл
**Путь:** Блок 5 «Строки» → Тема 4 «Суффиксный массив и LCP»
**Статус:** ✅ конспект заполнен

## Краткое описание
Суффиксный массив + sparse table отвечает на «LCP двух суффиксов» за O(1) и сравнивает подстроки за O(1).

## Идея
LCP суффиксов `i` и `j` = `min(lcp[rank[i]..rank[j]−1])` при `rank[i] < rank[j]`. Sparse table над LCP — O(1) запрос. Сравнение подстрок `s[a..a+len)` и `s[b..b+len)`: `lcp(a, b) ≥ len`. Для лексикографического сравнения подстрок — LCP + сравнение следующего символа.

## Реализация
```cpp
int lcpQuery(int i, int j) { if (i == j) return n - i; int a = rank[i], b = rank[j]; if (a > b) swap(a, b); return rmqMin(a, b - 1); }
bool equalSub(int a, int b, int len) { return lcpQuery(a, b) >= len; }
```

## Сложность
Предобработка O(n log n), запрос O(1).

## Ловушки
- Случай `i == j`
- Порядок рангов
- Границы RMQ — включительно
