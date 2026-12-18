# LRU и LFU за O(1)

**Уровень:** 🟡 регион
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 10 «Структуры над последовательностями»
**Статус:** ✅ конспект заполнен

## Краткое описание
LRU и LFU кэши с операциями get и put за O(1) на хеш-таблице и связном списке.

## Идея
LRU: хеш-таблица `ключ → итератор` и список по недавности, при доступе элемент переносится в голову, при переполнении удаляется хвост. LFU: список частот, внутри каждой частоты список элементов в порядке недавности; ключи хранят частоту и итератор. Обновление частоты переносит элемент в следующий список. Минимальная частота поддерживается указателем.

## Реализация
```cpp
list<pair<int, int>> items; unordered_map<int, list<pair<int, int>>::iterator> pos; int cap;
int get(int k) {
    auto it = pos.find(k); if (it == pos.end()) return -1;
    items.splice(items.begin(), items, it->second);
    return it->second->second;
}
void put(int k, int v) {
    auto it = pos.find(k);
    if (it != pos.end()) { it->second->second = v; items.splice(items.begin(), items, it->second); return; }
    if ((int)items.size() == cap) { pos.erase(items.back().first); items.pop_back(); }
    items.push_front({k, v}); pos[k] = items.begin();
}
```

## Сложность
O(1) ожидаемо на операцию.

## Ловушки
- `splice` не инвалидирует итераторы, это важно
- В LFU при равных частотах удаляется самый давний
- Ёмкость 0 нужно обработать отдельно
