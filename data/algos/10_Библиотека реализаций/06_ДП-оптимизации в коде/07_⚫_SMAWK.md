# SMAWK

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 6 «ДП-оптимизации в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
SMAWK: минимумы строк вполне монотонной (Monge) матрицы за O(n + m); ускоряет слои ДП с Monge-стоимостью.

## Идея
REDUCE стеком удаляет бесперспективные столбцы; рекурсивное решение для нечётных строк; INTERPOLATE находит минимумы чётных строк между минимумами соседей. Контракт: `lookup(i, j)` — значение матрицы.

## Реализация
```cpp
vector<int> smawk(const vector<int> &rows, const vector<int> &cols, const function<ll(int, int)> &A) {
    vector<int> ans(rows.size(), -1); if (rows.empty()) return ans;
    vector<int> st; for (int c : cols) { while (!st.empty()) { int r = rows[st.size() - 1]; if (A(r, st.back()) <= A(r, c)) break; st.pop_back(); } if (st.size() < rows.size()) st.push_back(c); }
    vector<int> odd; for (size_t i = 1; i < rows.size(); i += 2) odd.push_back(rows[i]); auto oans = smawk(odd, st, A);
    // присвоить ответы нечётным строкам, затем для чётных перебрать столбцы между соседними найденными
    for (size_t i = 1; i < rows.size(); i += 2) ans[i] = oans[i / 2];
    size_t k = 0; for (size_t i = 0; i < rows.size(); i += 2) { int hi = i + 1 < rows.size() ? ans[i + 1] : st.back(); int best = st[k]; while (true) { if (A(rows[i], st[k]) < A(rows[i], best)) best = st[k]; if (st[k] == hi) break; k++; } ans[i] = best; }
    return ans;
}
```

## Сложность
O(n + m).

## Ловушки
- Условие Monge строго
- Равные значения — единое правило выбора
- Реализация тонкая: сверяйте с D&C-оптимизацией на тестах
