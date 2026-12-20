# LCS (Longest Common Subsequence)

**Уровень:** 🟢 База
**Путь:** Блок 2 «Динамическое программирование» → Тема 4 «ДП на строках и последовательностях»
**Статус:** ✅ конспект заполнен

## Краткое описание
LCS находит длину и саму наибольшую общую подпоследовательность двух строк за O(n·m).

## Идея
`dp[i][j]` — длина LCS первых i символов первой строки и первых j символов второй. Переход: если `s[i] == t[j]`, то `dp[i][j] = dp[i-1][j-1] + 1`, иначе `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`. Восстановление: идём от `dp[n][m]` назад, следуя переходам. Оптимизация памяти: храним только две строки (текущую и предыдущую), но тогда восстановление требует пересчёта.

## Реализация
```cpp
// Только длина
int lcs_length(const string& s, const string& t) {
    int n = s.size(), m = t.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (s[i-1] == t[j-1]) {
                dp[i][j] = dp[i-1][j-1] + 1;
            } else {
                dp[i][j] = max(dp[i-1][j], dp[i][j-1]);
            }
        }
    }
    return dp[n][m];
}

// С восстановлением
string lcs(const string& s, const string& t) {
    int n = s.size(), m = t.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (s[i-1] == t[j-1]) {
                dp[i][j] = dp[i-1][j-1] + 1;
            } else {
                dp[i][j] = max(dp[i-1][j], dp[i][j-1]);
            }
        }
    }
    
    // Восстановление
    string result;
    int i = n, j = m;
    while (i > 0 && j > 0) {
        if (s[i-1] == t[j-1]) {
            result += s[i-1];
            i--; j--;
        } else if (dp[i-1][j] > dp[i][j-1]) {
            i--;
        } else {
            j--;
        }
    }
    reverse(result.begin(), result.end());
    return result;
}

// Оптимизация памяти (только длина)
int lcs_opt(const string& s, const string& t) {
    int n = s.size(), m = t.size();
    vector<int> prev(m + 1, 0), curr(m + 1, 0);
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (s[i-1] == t[j-1]) {
                curr[j] = prev[j-1] + 1;
            } else {
                curr[j] = max(prev[j], curr[j-1]);
            }
        }
        swap(prev, curr);
    }
    return prev[m];
}
```

## Сложность
O(n·m) время, O(n·m) память для полной версии, O(min(n,m)) для оптимизированной.

## Ловушки
- Индексация: `dp[i][j]` соответствует `s[i-1]` и `t[j-1]`
- При восстановлении результат нужно развернуть
- Для SCS (Shortest Common Supersequence) используется похожая техника
- LCS можно считать через Edit Distance
