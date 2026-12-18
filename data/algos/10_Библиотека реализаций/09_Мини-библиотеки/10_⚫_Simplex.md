# Simplex

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Симплекс-метод для задач ЛП `max cᵀx, Ax ≤ b, x ≥ 0` в таблице (tableau) с правилом Бланда.

## Идея
Таблица с базисными и небазисными переменными; поворот по минимальному отношению; двухфазный запуск при отрицательных `b`. Возвращает оптимум и вектор решения (или признак неограниченности/несовместности).

## Реализация
```cpp
struct Simplex { int m, n; vector<int> B, N; vector<vector<double>> D; const double EPS = 1e-9;
    Simplex(const vector<vector<double>> &A, const vector<double> &b, const vector<double> &c) : m(b.size()), n(c.size()), B(m), N(n + 1), D(m + 2, vector<double>(n + 2)) { for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) D[i][j] = A[i][j]; for (int i = 0; i < m; i++) B[i] = n + i, D[i][n] = -1, D[i][n + 1] = b[i]; for (int j = 0; j < n; j++) N[j] = j, D[m][j] = -c[j]; N[n] = -1; D[m + 1][n] = 1; }
    void pivot(int r, int s) { double inv = 1.0 / D[r][s]; for (int i = 0; i < m + 2; i++) if (i != r) for (int j = 0; j < n + 2; j++) if (j != s) D[i][j] -= D[r][j] * D[i][s] * inv; for (int j = 0; j < n + 2; j++) if (j != s) D[r][j] *= inv; for (int i = 0; i < m + 2; i++) if (i != r) D[i][s] *= -inv; D[r][s] = inv; swap(B[r], N[s]); }
    bool simplexPhase(int phase) { int x = phase == 1 ? m + 1 : m; while (true) { int s = -1; for (int j = 0; j <= n; j++) { if (phase == 2 && N[j] == -1) continue; if (s == -1 || D[x][j] < D[x][s] || (D[x][j] == D[x][s] && N[j] < N[s])) s = j; } if (D[x][s] > -EPS) return true; int r = -1; for (int i = 0; i < m; i++) { if (D[i][s] < EPS) continue; if (r == -1 || D[i][n + 1] / D[i][s] < D[r][n + 1] / D[r][s] || (D[i][n + 1] / D[i][s] == D[r][n + 1] / D[r][s] && B[i] < B[r])) r = i; } if (r == -1) return false; pivot(r, s); } }
    double solve(vector<double> &x) { int r = 0; for (int i = 1; i < m; i++) if (D[i][n + 1] < D[r][n + 1]) r = i; if (D[r][n + 1] < -EPS) { pivot(r, n); if (!simplexPhase(1) || D[m + 1][n + 1] < -EPS) return -numeric_limits<double>::infinity(); for (int i = 0; i < m; i++) if (B[i] == -1) { int s = -1; for (int j = 0; j <= n; j++) if (s == -1 || D[i][j] < D[i][s] || (D[i][j] == D[i][s] && N[j] < N[s])) s = j; pivot(i, s); } } if (!simplexPhase(2)) return numeric_limits<double>::infinity(); x.assign(n, 0); for (int i = 0; i < m; i++) if (B[i] < n) x[B[i]] = D[i][n + 1]; return D[m][n + 1]; } };
```

## Сложность
Практически быстро, худший случай экспоненциален.

## Ловушки
- Eps для сравнений
- Правило Бланда против зацикливания
- `+∞` — неограниченность, `−∞` — несовместность
