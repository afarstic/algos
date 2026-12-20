# Wavelet tree и wavelet matrix

**Уровень:** 🔴 закл
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 4 «Фенвик, RMQ и персистентность»
**Статус:** ✅ конспект заполнен

## Краткое описание
Wavelet tree и wavelet matrix — компактные структуры для запросов k-й, ранг и частота значения на отрезке за O(log σ).

## Идея
Значения разбиваются по битам от старшего. На каждом уровне элементы стабильно разделяются на «нули» и «единицы»; хранится префиксный счётчик нулей. Wavelet matrix отличается тем, что на каждом уровне все нули идут перед единицами в одной общей строке, что упрощает реализацию. Запрос k-го на `[l, r)`: на каждом уровне считаем, сколько нулей в отрезке; если `k` меньше, идём в нули, иначе вычитаем и идём в единицы.

## Реализация
```cpp
struct WaveletMatrix {
    int n, LOG; vector<vector<int>> rk; vector<int> z;
    WaveletMatrix(vector<int> a, int LOG = 20) : n(a.size()), LOG(LOG), rk(LOG, vector<int>(a.size() + 1)), z(LOG) {
        for (int lv = 0; lv < LOG; lv++) {
            int bit = LOG - 1 - lv; vector<int> zero, one;
            for (int i = 0; i < n; i++) {
                rk[lv][i + 1] = rk[lv][i] + (((a[i] >> bit) & 1) == 0);
                (((a[i] >> bit) & 1) ? one : zero).push_back(a[i]);
            }
            z[lv] = zero.size();
            a = zero; a.insert(a.end(), one.begin(), one.end());
        }
    }
    int kth(int l, int r, int k) {            // k с нуля, отрезок [l, r)
        int res = 0;
        for (int lv = 0; lv < LOG; lv++) {
            int bit = LOG - 1 - lv, zl = rk[lv][l], zr = rk[lv][r], c0 = zr - zl;
            if (k < c0) { l = zl; r = zr; }
            else { k -= c0; res |= 1 << bit; l = z[lv] + l - zl; r = z[lv] + r - zr; }
        }
        return res;
    }
};
```

## Сложность
Построение O(n log σ), запрос O(log σ), память O(n log σ) целых (можно сжать до битов).

## Ловушки
- Значения должны быть неотрицательными (сжатие координат)
- Границы отрезка полуинтервальные
- Для дополнительных запросов (count ≤ x) считают аналогично по уровням
