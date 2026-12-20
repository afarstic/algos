# Алгоритм Кадане (Maximum Subarray)

**Уровень:** 🟢 База
**Путь:** Блок 2 «Динамическое программирование» → Тема 1 «Оптимизации ДП»
**Статус:** ✅ конспект заполнен

## Краткое описание
Алгоритм Кадане находит подмассив с максимальной суммой за O(n).

## Идея
Поддерживаем текущую максимальную сумму, заканчивающуюся в позиции i. Если она отрицательная, сбрасываем в 0. Вариации: с восстановлением границ, для циклического массива, 2D версия, с ограничением длины.

## Реализация
```cpp
// Базовая версия
ll max_subarray_sum(const vector<int>& a) {
    ll max_sum = LLONG_MIN, current_sum = 0;
    for (int x : a) {
        current_sum = max((ll)x, current_sum + x);
        max_sum = max(max_sum, current_sum);
    }
    return max_sum;
}

// С восстановлением границ
pair<ll, pair<int, int>> max_subarray_with_bounds(const vector<int>& a) {
    ll max_sum = LLONG_MIN, current_sum = 0;
    int start = 0, end = 0, temp_start = 0;
    
    for (int i = 0; i < a.size(); i++) {
        current_sum += a[i];
        if (current_sum > max_sum) {
            max_sum = current_sum;
            start = temp_start;
            end = i;
        }
        if (current_sum < 0) {
            current_sum = 0;
            temp_start = i + 1;
        }
    }
    return {max_sum, {start, end}};
}

// Максимальный подмассив в циклическом массиве
ll max_circular_subarray(const vector<int>& a) {
    ll max_kadane = max_subarray_sum(a);
    ll total_sum = accumulate(a.begin(), a.end(), 0LL);
    
    // Инвертируем и ищем минимум
    vector<int> inverted(a.size());
    for (int i = 0; i < a.size(); i++) inverted[i] = -a[i];
    ll min_subarray = -max_subarray_sum(inverted);
    
    ll max_circular = total_sum - min_subarray;
    if (max_circular == 0) return max_kadane; // все отрицательные
    return max(max_kadane, max_circular);
}

// 2D версия (максимальная подматрица)
ll max_submatrix_sum(const vector<vector<int>>& matrix) {
    int n = matrix.size(), m = matrix[0].size();
    ll max_sum = LLONG_MIN;
    
    for (int left = 0; left < m; left++) {
        vector<ll> temp(n, 0);
        for (int right = left; right < m; right++) {
            for (int i = 0; i < n; i++) {
                temp[i] += matrix[i][right];
            }
            ll current_max = max_subarray_sum(temp);
            max_sum = max(max_sum, current_max);
        }
    }
    return max_sum;
}

// С ограничением длины подмассива
ll max_subarray_with_length_limit(const vector<int>& a, int max_len) {
    int n = a.size();
    deque<pair<ll, int>> dq; // {prefix_sum, index}
    ll max_sum = LLONG_MIN;
    ll prefix = 0;
    
    dq.push_back({0, -1});
    for (int i = 0; i < n; i++) {
        prefix += a[i];
        
        // Удаляем элементы вне окна
        while (!dq.empty() && dq.front().second < i - max_len) {
            dq.pop_front();
        }
        
        max_sum = max(max_sum, prefix - dq.front().first);
        
        // Поддерживаем монотонность
        while (!dq.empty() && dq.back().first >= prefix) {
            dq.pop_back();
        }
        dq.push_back({prefix, i});
    }
    return max_sum;
}

// K максимальных непересекающихся подмассивов
vector<ll> k_max_subarrays(const vector<int>& a, int k) {
    // Используем ДП с приоритетной очередью
    int n = a.size();
    vector<vector<ll>> dp(k + 1, vector<ll>(n + 1, LLONG_MIN));
    dp[0][0] = 0;
    
    for (int j = 1; j <= k; j++) {
        for (int i = j; i <= n; i++) {
            dp[j][i] = dp[j][i-1];
            ll sum = 0;
            for (int l = i; l >= j; l--) {
                sum += a[l-1];
                if (dp[j-1][l-1] != LLONG_MIN) {
                    dp[j][i] = max(dp[j][i], dp[j-1][l-1] + sum);
                }
            }
        }
    }
    
    vector<ll> result(k);
    result[k-1] = dp[k][n];
    return result;
}
```

## Сложность
O(n) для 1D, O(n²m) для 2D версии.

## Ловушки
- Если все элементы отрицательные, максимум = max(a[i])
- Циклическая версия: проверьте случай всех отрицательных
- 2D версия: фиксируем столбцы и применяем Кадане к строкам
