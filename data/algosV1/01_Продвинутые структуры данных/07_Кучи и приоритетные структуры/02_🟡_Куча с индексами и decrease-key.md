# Куча с индексами и decrease-key

**Уровень:** 🟡 регион
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 7 «Кучи и приоритетные структуры»
**Статус:** ✅ конспект заполнен

## Краткое описание
Куча с индексами поддерживает `decrease-key` и удаление произвольного элемента за O(log n), что нужно для Дейкстры и Прима.

## Идея
Храним позицию каждого элемента в массиве кучи `pos[id]`. При обмене двух узлов обновляем их позиции. `decreaseKey(id, v)` просто изменяет ключ и делает `siftUp` с позиции `pos[id]`. Удаление произвольного — меняем с последним, уменьшаем размер, делаем `siftUp` и `siftDown`. Альтернатива в STL: `set<pair<key, id>>` с `erase` + `insert`.

## Реализация
```cpp
vector<int> heap, pos; vector<ll> key;       // heap — id'ы, pos[id] = индекс в heap
void swapNodes(int i, int j) { swap(heap[i], heap[j]); pos[heap[i]] = i; pos[heap[j]] = j; }
void siftUp(int i) { while (i > 0 && key[heap[i]] < key[heap[(i - 1) / 2]]) { swapNodes(i, (i - 1) / 2); i = (i - 1) / 2; } }
void siftDown(int i) {
    for (int n = heap.size();;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < n && key[heap[l]] < key[heap[m]]) m = l;
        if (r < n && key[heap[r]] < key[heap[m]]) m = r;
        if (m == i) return; swapNodes(i, m); i = m;
    }
}
void decreaseKey(int id, ll v) { key[id] = v; siftUp(pos[id]); }
```

## Сложность
O(log n) на операцию.

## Ловушки
- Забытое обновление `pos` ломает всё
- Для нового id нужно `pos[id] = heap.size()` перед вставкой
- `decreaseKey` не должен увеличивать ключ
