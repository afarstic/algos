# LIS (Longest Increasing Subsequence)

**Уровень:** 🟢 База
**Путь:** Блок 2 «Динамическое программирование» → Тема 4 «ДП на строках и последовательностях»
**Статус:** ✅ конспект заполнен

## Краткое описание
LIS находит длину и саму наибольшую возрастающую подпоследовательность за O(n log n).

## Идея
Две версии: наивная ДП за O(n²) и оптимизированная за O(n log n) с бинпоиском. Оптимизированная версия поддерживает массив `dp`, где `dp[len]` — минимальный элемент, которым может заканчиваться возрастающая подпоследовательность длины `len`. Для каждого нового элемента находим бинпоиском позицию и обновляем массив. Вариации: строго возрастающая, невозрастающая, невозрастающая.

## Реализация
```cpp
// O(n log n) - только длина
int lis_length(const vector<int>& a) {
    vector<int> dp;
    for (int x : a) {
        auto it = lower_bound(dp.begin(), dp.end(), x);
        if (it == dp.end()) {
            dp.push_back(x);
        } else {
            *it = x;
        }
    }
    return dp.size();
}

// С восстановлением
vector<int> lis(const vector<int>& a) {
    int n = a.size();
    vector<int> dp, parent(n, -1), pos(n);
    
    for (int i = 0; i < n; i++) {
        auto it = lower_bound(dp.begin(), dp.end(), a[i]);
        int idx = it - dp.begin();
        
        if (it == dp.end()) {
            dp.push_back(a[i]);
        } else {
            *it = a[i];
        }
        
        pos[i] = idx;
        if (idx > 0) {
            // Находим предыдущий элемент
            for (int j = i - 1; j >= 0; j--) {
                if (pos[j] == idx - 1 && a[j] < a[i]) {
                    parent[i] = j;
                    break;
                }
            }
        }
    }
    
    // Находим конец LIS
    int len = dp.size();
    int last = -1;
    for (int i = n - 1; i >= 0; i--) {
        if (pos[i] == len - 1) {
            last = i;
            break;
        }
    }
    
    // Восстанавливаем
    vector<int> result;
    for (int i = last; i != -1; i = parent[i]) {
        result.push_back(a[i]);
    }
    reverse(result.begin(), result.end());
    return result;
}

// Наивная O(n²) версия
int lis_n2(const vector<int>& a) {
    int n = a.size();
    vector<int> dp(n, 1);
    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (a[j] < a[i]) {
                dp[i] = max(dp[i], dp[j] + 1);
            }
        }
    }
    return *max_element(dp.begin(), dp.end());
}

// Нестрого возрастающая (≤)
int lis_non_decreasing(const vector<int>& a) {
    vector<int> dp;
    for (int x : a) {
        auto it = upper_bound(dp.begin(), dp.end(), x);
        if (it == dp.end()) {
            dp.push_back(x);
        } else {
            *it = x;
        }
    }
    return dp.size();
}
```

## Сложность
O(n log n) время, O(n) память для оптимизированной версии; O(n²) для наивной.

## Ловушки
- `lower_bound` для строго возрастающей, `upper_bound` для нестрого возрастающей
- Восстановление требует хранения дополнительных массивов
- Для убывающей подпоследовательности используйте `greater<>`
- LIS на перестановке связана с числом Эрдёша-Секереша
