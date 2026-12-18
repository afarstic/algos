# Dancing links

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 9 «Мини-библиотеки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Dancing links (DLX): алгоритм X для задач точного покрытия с обратимым удалением столбцов и строк.

## Идея
Матрица 0/1 в четырёх связных списках; выбор столбца с минимальным числом единиц; `cover/uncover` обратимы. Найденное решение — набор строк.

## Реализация
```cpp
struct DLX { int n, cnt; vector<int> L, R, U, D, col, S, row; vector<int> sol; DLX(int cols) : n(cols) { cnt = cols + 1; L.resize(cnt); R.resize(cnt); U.resize(cnt); D.resize(cnt); col.resize(cnt); S.assign(cnt, 0); row.resize(cnt); for (int i = 0; i <= n; i++) L[i] = i - 1, R[i] = i + 1, U[i] = D[i] = i, col[i] = i; L[0] = n; R[n] = 0; }
    void addRow(int r, const vector<int> &cs) { int first = -1; for (int c : cs) { int id = cnt++; L.push_back(0); R.push_back(0); U.push_back(0); D.push_back(0); col.push_back(c); row.push_back(r); U[id] = U[c]; D[id] = c; D[U[c]] = id; U[c] = id; S[c]++; if (first == -1) first = L[id] = R[id] = id; else { L[id] = L[first]; R[id] = first; R[L[first]] = id; L[first] = id; } } }
    void cover(int c) { L[R[c]] = L[c]; R[L[c]] = R[c]; for (int i = D[c]; i != c; i = D[i]) for (int j = R[i]; j != i; j = R[j]) U[D[j]] = U[j], D[U[j]] = D[j], S[col[j]]--; }
    void uncover(int c) { for (int i = U[c]; i != c; i = U[i]) for (int j = L[i]; j != i; j = L[j]) S[col[j]]++, U[D[j]] = j, D[U[j]] = j; L[R[c]] = c; R[L[c]] = c; }
    bool search() { if (R[0] == 0) return true; int c = R[0]; for (int j = R[0]; j; j = R[j]) if (S[j] < S[c]) c = j; cover(c); for (int r = D[c]; r != c; r = D[r]) { sol.push_back(row[r]); for (int j = R[r]; j != r; j = R[j]) cover(col[j]); if (search()) return true; for (int j = L[r]; j != r; j = L[j]) uncover(col[j]); sol.pop_back(); } uncover(c); return false; } };
```

## Сложность
Экспоненциально в худшем случае, быстро на практике.

## Ловушки
- Столбцы нумеруются с 1
- Порядок `uncover` обратный `cover`
- Для необязательных столбцов — отдельный список
