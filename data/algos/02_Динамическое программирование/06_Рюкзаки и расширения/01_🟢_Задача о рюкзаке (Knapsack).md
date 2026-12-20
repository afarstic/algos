# Задача о рюкзаке (Knapsack)

**Уровень:** 🟢 База
**Путь:** Блок 2 «Динамическое программирование» → Тема 6 «Рюкзаки и расширения»
**Статус:** ✅ конспект заполнен

## Краткое описание
Классическая задача о рюкзаке: выбрать предметы максимальной стоимости с ограничением по весу.

## Идея
0-1 рюкзак: `dp[i][w]` — максимальная стоимость из первых i предметов с весом ≤ w. Переход: берём или не берём предмет i. Неограниченный рюкзак: можно брать предметы многократно. Оптимизация памяти: храним только один массив dp[w]. Восстановление ответа: храним выборы или пересчитываем.

## Реализация
```cpp
// 0-1 рюкзак (базовая версия)
int knapsack_01(int W, const vector<int>& weight, const vector<int>& value) {
    int n = weight.size();
    vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));
    
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            dp[i][w] = dp[i-1][w]; // не берём
            if (w >= weight[i-1]) {
                dp[i][w] = max(dp[i][w], dp[i-1][w - weight[i-1]] + value[i-1]);
            }
        }
    }
    return dp[n][W];
}

// 0-1 рюкзак (оптимизация памяти)
int knapsack_01_opt(int W, const vector<int>& weight, const vector<int>& value) {
    int n = weight.size();
    vector<int> dp(W + 1, 0);
    
    for (int i = 0; i < n; i++) {
        for (int w = W; w >= weight[i]; w--) {
            dp[w] = max(dp[w], dp[w - weight[i]] + value[i]);
        }
    }
    return dp[W];
}

// Восстановление ответа
vector<int> knapsack_01_restore(int W, const vector<int>& weight, const vector<int>& value) {
    int n = weight.size();
    vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));
    
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            dp[i][w] = dp[i-1][w];
            if (w >= weight[i-1]) {
                dp[i][w] = max(dp[i][w], dp[i-1][w - weight[i-1]] + value[i-1]);
            }
        }
    }
    
    // Восстановление
    vector<int> items;
    int w = W;
    for (int i = n; i > 0; i--) {
        if (dp[i][w] != dp[i-1][w]) {
            items.push_back(i - 1);
            w -= weight[i-1];
        }
    }
    reverse(items.begin(), items.end());
    return items;
}

// Неограниченный рюкзак
int knapsack_unbounded(int W, const vector<int>& weight, const vector<int>& value) {
    vector<int> dp(W + 1, 0);
    
    for (int w = 1; w <= W; w++) {
        for (int i = 0; i < weight.size(); i++) {
            if (w >= weight[i]) {
                dp[w] = max(dp[w], dp[w - weight[i]] + value[i]);
            }
        }
    }
    return dp[W];
}

// Рюкзак с точным весом
int knapsack_exact(int W, const vector<int>& weight, const vector<int>& value) {
    vector<int> dp(W + 1, INT_MIN);
    dp[0] = 0;
    
    for (int i = 0; i < weight.size(); i++) {
        for (int w = W; w >= weight[i]; w--) {
            if (dp[w - weight[i]] != INT_MIN) {
                dp[w] = max(dp[w], dp[w - weight[i]] + value[i]);
            }
        }
    }
    return dp[W] == INT_MIN ? -1 : dp[W];
}

// Рюкзак с ограничением количества
int knapsack_bounded(int W, const vector<int>& weight, const vector<int>& value, 
                     const vector<int>& count) {
    vector<int> dp(W + 1, 0);
    
    for (int i = 0; i < weight.size(); i++) {
        // Бинарное разложение count[i]
        int cnt = count[i];
        for (int k = 1; cnt > 0; k <<= 1) {
            int take = min(k, cnt);
            int w = weight[i] * take;
            int v = value[i] * take;
            
            for (int j = W; j >= w; j--) {
                dp[j] = max(dp[j], dp[j - w] + v);
            }
            cnt -= take;
        }
    }
    return dp[W];
}

// Рюкзак с двумя ограничениями (вес и объём)
int knapsack_2d(int W, int V, const vector<int>& weight, const vector<int>& volume,
                const vector<int>& value) {
    vector<vector<int>> dp(W + 1, vector<int>(V + 1, 0));
    
    for (int i = 0; i < weight.size(); i++) {
        for (int w = W; w >= weight[i]; w--) {
            for (int v = V; v >= volume[i]; v--) {
                dp[w][v] = max(dp[w][v], dp[w - weight[i]][v - volume[i]] + value[i]);
            }
        }
    }
    return dp[W][V];
}
```

## Сложность
O(n·W) для 0-1 рюкзака, O(n·W) память или O(W) с оптимизацией.

## Ловушки
- Обратный порядок по w в 0-1 рюкзаке обязателен
- В неограниченном порядок прямой
- Для больших W используйте рюкзак по стоимости
- Восстановление ответа требует полной таблицы dp
