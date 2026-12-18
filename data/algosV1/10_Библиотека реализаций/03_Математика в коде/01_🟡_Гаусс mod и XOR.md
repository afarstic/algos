# Гаусс mod и XOR

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 3 «Математика в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Гаусс над полем вычетов и над GF(2): решение систем линейных уравнений, ранг и определитель.

## Идея
Над простым модулем — деление через обратный элемент, выбор ненулевого опорного. Над GF(2) строки — `bitset`, вычитание — XOR, сложность `O(n³/64)`. Функция возвращает ранг и одно решение (свободные переменные = 0).

## Реализация
```cpp
// по модулю простого p: a — расширенная матрица n × (m + 1)
int gaussMod(vector<vector<ll>> &a, int n, int m, vector<ll> &x) {
    vector<int> where(m, -1); int row = 0;
    for (int col = 0; col < m && row < n; col++) { int sel = -1; for (int i = row; i < n; i++) if (a[i][col]) { sel = i; break; } if (sel < 0) continue; swap(a[sel], a[row]); where[col] = row; ll iv = power(a[row][col], MOD - 2); for (int j = col; j <= m; j++) a[row][j] = a[row][j] * iv % MOD;
        for (int i = 0; i < n; i++) if (i != row && a[i][col]) { ll f = a[i][col]; for (int j = col; j <= m; j++) a[i][j] = ((a[i][j] - f * a[row][j]) % MOD + MOD) % MOD; } row++; }
    for (int i = row; i < n; i++) if (a[i][m]) return -1;
    x.assign(m, 0); for (int c = 0; c < m; c++) if (where[c] >= 0) x[c] = a[where[c]][m]; return row;
}
// GF(2): bitset<N + 1> a[M]; элиминация: if (i != row && a[i][col]) a[i] ^= a[row];
```

## Сложность
O(n²m) (O(n³/64) для GF(2)).

## Ловушки
- Несовместность — нулевая строка с ненулевым свободным членом
- Для вещественных — частичный выбор опорного и eps
- Модуль простой
