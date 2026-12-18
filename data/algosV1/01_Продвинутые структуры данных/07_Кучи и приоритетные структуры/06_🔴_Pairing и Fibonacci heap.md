# Pairing и Fibonacci heap

**Уровень:** 🔴 закл
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 7 «Кучи и приоритетные структуры»
**Статус:** ✅ конспект заполнен

## Краткое описание
Pairing и Fibonacci heap — кучи с амортизированным O(1) вставкой и `decrease-key`; в соревнованиях чаще используют pairing как простую в реализации.

## Идея
Fibonacci heap: вставка и `decrease-key` за амортизированное O(1), удаление минимума O(log n), что даёт Дейкстру за O(E + V log V). Использует каскадные вырезания и консолидацию корней по степеням. Pairing heap проще: слияние — подвешивание большего корня к меньшему; удаление минимума — попарное слияние детей слева направо, затем справа налево. Для `decrease-key` точная амортизация известна как O(2^{2√log log n}) и на практике быстрая.

## Реализация
```cpp
struct Node { ll key; int child = -1, sibling = -1; };
int meld(int a, int b) {
    if (a < 0) return b; if (b < 0) return a;
    if (t[a].key > t[b].key) swap(a, b);
    t[b].sibling = t[a].child; t[a].child = b; return a;
}
int mergePairs(int c) {
    if (c < 0 || t[c].sibling < 0) return c;
    int a = c, b = t[c].sibling, rest = t[b].sibling;
    t[a].sibling = t[b].sibling = -1;
    return meld(meld(a, b), mergePairs(rest));
}
// pop: root = mergePairs(t[root].child)
```

## Сложность
Pairing: вставка O(1), pop O(log n) амортизированно; Fibonacci: decrease-key O(1) амортизированно.

## Ловушки
- Рекурсия `mergePairs` глубока для длинного списка детей, делайте итеративно
- Для Fibonacci heap важны каскадные вырезания и метки
- В задачах на Дейкстру обычная двоичная куча часто быстрее из-за констант
