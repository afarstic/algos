# Order-statistic через pb_ds

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Order-statistic дерево из `pb_ds`: `find_by_order` и `order_of_key` за O(log n) в стандартном GCC.

## Идея
`tree<..., tree_order_statistics_node_update>` — красно-чёрное дерево с размерами поддеревьев. Для мультимножества хранятся пары `(значение, уникальный номер)`.

## Реализация
```cpp
#include <ext/pb_ds/assoc_container.hpp>
#include <ext/pb_ds/tree_policy.hpp>
using namespace __gnu_pbds;
typedef tree<pair<int, int>, null_type, less<pair<int, int>>, rb_tree_tag, tree_order_statistics_node_update> OST;
OST s; int uid = 0; s.insert({x, uid++}); int less_cnt = s.order_of_key({x, -1}); auto it = s.find_by_order(k);
```

## Сложность
O(log n) на операцию.

## Ловушки
- Дубликаты — уникальные номера
- `find_by_order(k)` при `k ≥ size` возвращает `end()`
- Расширение GCC: не везде доступно
