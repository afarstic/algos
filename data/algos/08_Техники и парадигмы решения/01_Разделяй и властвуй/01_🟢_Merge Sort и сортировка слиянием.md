# Merge Sort и сортировка слиянием

**Уровень:** 🟢 База
**Путь:** Блок 8 «Техники и парадигмы решения» → Тема 1 «Разделяй и властвуй»
**Статус:** ✅ конспект заполнен

## Краткое описание
Merge Sort — устойчивая сортировка за O(n log n), основанная на принципе "разделяй и властвуй".

## Идея
Рекурсивно делим массив пополам, сортируем каждую половину и сливаем два отсортированных массива в один. Слияние работает за O(n): поддерживаем два указателя на начала массивов и выбираем меньший элемент. Merge Sort устойчив (сохраняет относительный порядок равных элементов), работает за O(n log n) в любом случае, но требует O(n) дополнительной памяти.

## Реализация
```cpp
// Классическая реализация
void merge(vector<int>& a, int l, int m, int r) {
    vector<int> left(a.begin() + l, a.begin() + m);
    vector<int> right(a.begin() + m, a.begin() + r);
    
    int i = 0, j = 0, k = l;
    while (i < left.size() && j < right.size()) {
        if (left[i] <= right[j]) {
            a[k++] = left[i++];
        } else {
            a[k++] = right[j++];
        }
    }
    
    while (i < left.size()) a[k++] = left[i++];
    while (j < right.size()) a[k++] = right[j++];
}

void merge_sort(vector<int>& a, int l, int r) {
    if (r - l <= 1) return;
    int m = (l + r) / 2;
    merge_sort(a, l, m);
    merge_sort(a, m, r);
    merge(a, l, m, r);
}

// Оптимизированная версия (in-place с буфером)
vector<int> buffer;
void merge_sort_opt(vector<int>& a, int l, int r) {
    if (r - l <= 1) return;
    int m = (l + r) / 2;
    merge_sort_opt(a, l, m);
    merge_sort_opt(a, m, r);
    
    int i = l, j = m, k = 0;
    buffer.resize(r - l);
    while (i < m && j < r) {
        if (a[i] <= a[j]) {
            buffer[k++] = a[i++];
        } else {
            buffer[k++] = a[j++];
        }
    }
    while (i < m) buffer[k++] = a[i++];
    while (j < r) buffer[k++] = a[j++];
    
    for (int i = 0; i < k; i++) a[l + i] = buffer[i];
}

// Подсчёт инверсий
ll count_inversions(vector<int>& a, int l, int r) {
    if (r - l <= 1) return 0;
    int m = (l + r) / 2;
    ll inv = count_inversions(a, l, m) + count_inversions(a, m, r);
    
    int i = l, j = m, k = 0;
    buffer.resize(r - l);
    while (i < m && j < r) {
        if (a[i] <= a[j]) {
            buffer[k++] = a[i++];
        } else {
            buffer[k++] = a[j++];
            inv += m - i; // все элементы [i..m) больше a[j]
        }
    }
    while (i < m) buffer[k++] = a[i++];
    while (j < r) buffer[k++] = a[j++];
    
    for (int i = 0; i < k; i++) a[l + i] = buffer[i];
    return inv;
}
```

## Сложность
O(n log n) время, O(n) дополнительная память.

## Ловушки
- Граничные условия: сортировка `[l, r)` или `[l, r]`
- При слиянии используйте `<=` для устойчивости
- Глубина рекурсии O(log n), переполнение стека маловероятно
- Для подсчёта инверсий: инверсия возникает когда берём элемент из правой части
