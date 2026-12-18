# pb_ds и order-statistic tree

**Уровень:** 🟡 регион
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 7 «Кучи и приоритетные структуры»
**Статус:** ✅ конспект заполнен

## Краткое описание
pb_ds и order-statistic tree дают в стандартном C++ структуру с операциями «k-й элемент» и «сколько меньше x» за O(log n).

## Идея
`tree<T, null_type, less<T>, rb_tree_tag, tree_order_statistics_node_update>` — красно-чёрное дерево с размерами поддеревьев. Методы `find_by_order(k)` (итератор на k-й, с нуля) и `order_of_key(x)` (число элементов `< x`). Для мультимножества хранят пары `(значение, уникальный номер)`.

## Реализация
```cpp
#include <ext/pb_ds/assoc_container.hpp>
#include <ext/pb_ds/tree_policy.hpp>
using namespace __gnu_pbds;
typedef tree<pair<int, int>, null_type, less<pair<int, int>>, rb_tree_tag, tree_order_statistics_node_update> OST;
OST s; int uid = 0;
s.insert({x, uid++});
int cntLess = s.order_of_key({x, -1});          // сколько элементов со значением < x
auto it = s.find_by_order(k);                  // k-й с нуля
```

## Сложность
O(log n) на операцию, константа выше, чем у `set`.

## Ловушки
- Это расширение GCC; на некоторых платформах недоступно
- Дубликаты требуют уникализации ключей
- Поведение `find_by_order` при `k ≥ size` — `end()`
