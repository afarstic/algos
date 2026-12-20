# Edit Distance (Расстояние Левенштейна)

**Уровень:** 🟢 База
**Путь:** Блок 2 «Динамическое программирование» → Тема 4 «ДП на строках и последовательностях»
**Статус:** ✅ конспект заполнен

## Краткое описание
Edit Distance находит минимальное число операций (вставка, удаление, замена) для преобразования одной строки в другую за O(n·m).

## Идея
`dp[i][j]` — минимальное число операций для преобразования первых i символов первой строки в первые j символов второй. Переходы: если `s[i] == t[j]`, то `dp[i][j] = dp[i-1][j-1]` (ничего не делаем), иначе `dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])` (удаление, вставка, замена). База: `dp[i][0] = i` и `dp[0][j] = j`. Оптимизация памяти: храним только две строки.

## Реализация
```cpp
// Базовая версия
int edit_distance(const string& s, const string& t) {
    int n = s.size(), m = t.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1));
    
    for (int i = 0; i <= n; i++) dp[i][0] = i;
    for (int j = 0; j <= m; j++) dp[0][j] = j;
    
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (s[i-1] == t[j-1]) {
                dp[i][j] = dp[i-1][j-1];
            } else {
                dp[i][j] = 1 + min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]});
            }
        }
    }
    return dp[n][m];
}

// С восстановлением операций
struct Operation {
    char type; // 'I'-insert, 'D'-delete, 'R'-replace, 'M'-match
    int pos;
    char ch;
};

vector<Operation> edit_ops(const string& s, const string& t) {
    int n = s.size(), m = t.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1));
    
    for (int i = 0; i <= n; i++) dp[i][0] = i;
    for (int j = 0; j <= m; j++) dp[0][j] = j;
    
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (s[i-1] == t[j-1]) {
                dp[i][j] = dp[i-1][j-1];
            } else {
                dp[i][j] = 1 + min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]});
            }
        }
    }
    
    // Восстановление
    vector<Operation> ops;
    int i = n, j = m;
    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && s[i-1] == t[j-1]) {
            ops.push_back({'M', i, s[i-1]});
            i--; j--;
        } else if (i > 0 && j > 0 && dp[i][j] == dp[i-1][j-1] + 1) {
            ops.push_back({'R', i, t[j-1]});
            i--; j--;
        } else if (j > 0 && dp[i][j] == dp[i][j-1] + 1) {
            ops.push_back({'I', i + 1, t[j-1]});
            j--;
        } else {
            ops.push_back({'D', i, s[i-1]});
            i--;
        }
    }
    reverse(ops.begin(), ops.end());
    return ops;
}

// Оптимизация памяти
int edit_distance_opt(const string& s, const string& t) {
    int n = s.size(), m = t.size();
    vector<int> prev(m + 1), curr(m + 1);
    
    for (int j = 0; j <= m; j++) prev[j] = j;
    
    for (int i = 1; i <= n; i++) {
        curr[0] = i;
        for (int j = 1; j <= m; j++) {
            if (s[i-1] == t[j-1]) {
                curr[j] = prev[j-1];
            } else {
                curr[j] = 1 + min({prev[j], curr[j-1], prev[j-1]});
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
- База инициализации важна: `dp[i][0] = i` и `dp[0][j] = j`
- Вариации: с разными весами операций, с ограничением на число операций
- LCS можно выразить через Edit Distance и наоборот
