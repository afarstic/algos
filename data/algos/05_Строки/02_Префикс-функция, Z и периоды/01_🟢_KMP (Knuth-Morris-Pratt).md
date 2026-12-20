# KMP (Knuth-Morris-Pratt)

**Уровень:** 🟢 База
**Путь:** Блок 5 «Строки» → Тема 2 «Префикс-функция, Z и периоды»
**Статус:** ✅ конспект заполнен

## Краткое описание
Алгоритм КМП ищет все вхождения подстроки в строку за O(n + m) используя префикс-функцию.

## Идея
Префикс-функция π[i] — длина наибольшего собственного префикса s[0..i], который является суффиксом. При несовпадении сдвигаемся не на 1, а на π[j], избегая лишних сравнений.

## Реализация
```cpp
// Префикс-функция
vector<int> prefix_function(const string& s) {
    int n = s.size();
    vector<int> pi(n);
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    return pi;
}

// KMP поиск
vector<int> kmp_search(const string& text, const string& pattern) {
    string s = pattern + "#" + text;
    vector<int> pi = prefix_function(s);
    
    vector<int> positions;
    for (int i = pattern.size() + 1; i < s.size(); i++) {
        if (pi[i] == pattern.size()) {
            positions.push_back(i - 2 * pattern.size());
        }
    }
    return positions;
}

// Количество вхождений
int count_occurrences(const string& text, const string& pattern) {
    return kmp_search(text, pattern).size();
}

// Минимальный период строки
int min_period(const string& s) {
    int n = s.size();
    vector<int> pi = prefix_function(s);
    int len = n - pi[n - 1];
    return (n % len == 0) ? len : n;
}

// Все периоды строки
vector<int> all_periods(const string& s) {
    int n = s.size();
    vector<int> pi = prefix_function(s);
    vector<int> periods;
    
    int cur = n;
    while (cur > 0) {
        cur = pi[cur - 1];
        if (cur > 0) periods.push_back(n - cur);
    }
    reverse(periods.begin(), periods.end());
    return periods;
}

// Поиск с wildcards (? = любой символ)
vector<int> kmp_with_wildcard(const string& text, const string& pattern) {
    int n = text.size(), m = pattern.size();
    vector<int> positions;
    
    auto match = [&](int pos) {
        for (int i = 0; i < m; i++) {
            if (pattern[i] != '?' && text[pos + i] != pattern[i]) {
                return false;
            }
        }
        return true;
    };
    
    for (int i = 0; i <= n - m; i++) {
        if (match(i)) positions.push_back(i);
    }
    return positions;
}

// КМП автомат
struct KMPAutomaton {
    vector<vector<int>> aut;
    string pattern;
    int m;
    
    KMPAutomaton(const string& p) : pattern(p), m(p.size()) {
        aut.assign(m + 1, vector<int>(256, 0));
        vector<int> pi = prefix_function(p);
        
        for (int i = 0; i <= m; i++) {
            for (int c = 0; c < 256; c++) {
                if (i < m && c == pattern[i]) {
                    aut[i][c] = i + 1;
                } else {
                    aut[i][c] = (i == 0) ? 0 : aut[pi[i - 1]][c];
                }
            }
        }
    }
    
    vector<int> search(const string& text) {
        vector<int> positions;
        int state = 0;
        for (int i = 0; i < text.size(); i++) {
            state = aut[state][text[i]];
            if (state == m) {
                positions.push_back(i - m + 1);
            }
        }
        return positions;
    }
};
```

## Сложность
O(n + m) время, O(m) память.

## Ловушки
- Разделитель # между pattern и text обязателен
- π[0] всегда 0
- Для подсчёта вхождений с перекрытиями не сбрасывайте состояние
