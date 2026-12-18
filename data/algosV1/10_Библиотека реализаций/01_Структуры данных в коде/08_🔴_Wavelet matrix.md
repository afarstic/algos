# Wavelet matrix

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 1 «Структуры данных в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Wavelet matrix: k-й на отрезке, число элементов меньше `x`, `rank` за O(log σ); компактная замена персистентному ДО.

## Идея
Значения (неотрицательные, до `2^LOG`) раскладываются по битам от старшего; на каждом уровне — устойчивое разбиение на нули и единицы и префиксные счётчики нулей. Запросы — спуск по уровням, пересчитывая границы отрезка.

## Реализация
```cpp
struct WaveletMatrix {
    int n, LOG; vector<vector<int>> rk; vector<int> zeros;
    WaveletMatrix(vector<int> a, int LOG = 20) : n(a.size()), LOG(LOG), rk(LOG, vector<int>(a.size() + 1)), zeros(LOG) {
        for (int lv = 0; lv < LOG; lv++) { int bit = LOG - 1 - lv; vector<int> z, o; for (int i = 0; i < n; i++) { rk[lv][i + 1] = rk[lv][i] + !((a[i] >> bit) & 1); ((a[i] >> bit) & 1 ? o : z).push_back(a[i]); } zeros[lv] = z.size(); a = z; a.insert(a.end(), o.begin(), o.end()); }
    }
    int kth(int l, int r, int k) const { int res = 0; for (int lv = 0; lv < LOG; lv++) { int bit = LOG - 1 - lv, zl = rk[lv][l], zr = rk[lv][r], c0 = zr - zl; if (k < c0) { l = zl; r = zr; } else { k -= c0; res |= 1 << bit; l = zeros[lv] + l - zl; r = zeros[lv] + r - zr; } } return res; }
    int countLess(int l, int r, int x) const { int res = 0; for (int lv = 0; lv < LOG; lv++) { int bit = LOG - 1 - lv, zl = rk[lv][l], zr = rk[lv][r]; if ((x >> bit) & 1) { res += zr - zl; l = zeros[lv] + l - zl; r = zeros[lv] + r - zr; } else { l = zl; r = zr; } } return res; }
};
```

## Сложность
O(LOG) на запрос, O(n LOG) память.

## Ловушки
- Значения неотрицательны (сжать при необходимости)
- `[l, r)` полуоткрытый, `k` с нуля
- `LOG` достаточно для максимального значения
