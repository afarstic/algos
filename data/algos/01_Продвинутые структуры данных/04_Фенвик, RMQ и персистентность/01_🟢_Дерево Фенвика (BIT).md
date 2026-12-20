# Дерево Фенвика (BIT)

**Уровень:** 🟢 База
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 4 «Фенвик, RMQ и персистентность»
**Статус:** ✅ конспект заполнен

## Краткое описание
Дерево Фенвика (Binary Indexed Tree) поддерживает операции суммы на префиксе и обновление элемента за O(log n).

## Идея
Используем битовые операции для навигации по дереву. t[i] хранит сумму на отрезке длины (i & -i). Префиксная сумма вычисляется суммированием нескольких ячеек.

## Реализация
```cpp
// Базовое дерево Фенвика
struct Fenwick {
    vector<ll> t;
    int n;
    
    Fenwick(int n) : n(n), t(n + 1) {}
    
    // Добавить val к элементу pos
    void add(int pos, ll val) {
        for (++pos; pos <= n; pos += pos & -pos) {
            t[pos] += val;
        }
    }
    
    // Сумма на префиксе [0, pos)
    ll sum(int pos) {
        ll res = 0;
        for (; pos > 0; pos -= pos & -pos) {
            res += t[pos];
        }
        return res;
    }
    
    // Сумма на отрезке [l, r)
    ll sum(int l, int r) {
        return sum(r) - sum(l);
    }
    
    // Построение за O(n)
    void build(const vector<int>& a) {
        for (int i = 0; i < a.size(); i++) {
            add(i, a[i]);
        }
    }
};

// Дерево Фенвика с обновлением на отрезке
struct FenwickRange {
    Fenwick diff;
    int n;
    
    FenwickRange(int n) : n(n), diff(n) {}
    
    // Добавить val на отрезке [l, r)
    void add(int l, int r, ll val) {
        diff.add(l, val);
        if (r < n) diff.add(r, -val);
    }
    
    // Получить значение в позиции pos
    ll get(int pos) {
        return diff.sum(pos + 1);
    }
};

// 2D дерево Фенвика
struct Fenwick2D {
    vector<vector<ll>> t;
    int n, m;
    
    Fenwick2D(int n, int m) : n(n), m(m), t(n + 1, vector<ll>(m + 1)) {}
    
    void add(int x, int y, ll val) {
        for (int i = x + 1; i <= n; i += i & -i) {
            for (int j = y + 1; j <= m; j += j & -j) {
                t[i][j] += val;
            }
        }
    }
    
    ll sum(int x, int y) {
        ll res = 0;
        for (int i = x; i > 0; i -= i & -i) {
            for (int j = y; j > 0; j -= j & -j) {
                res += t[i][j];
            }
        }
        return res;
    }
    
    // Сумма на прямоугольнике [x1, x2) × [y1, y2)
    ll sum(int x1, int y1, int x2, int y2) {
        return sum(x2, y2) - sum(x1, y2) - sum(x2, y1) + sum(x1, y1);
    }
};

// Поиск k-го элемента на префиксе
struct FenwickKth {
    vector<ll> t;
    int n;
    
    FenwickKth(int n) : n(n), t(n + 1) {}
    
    void add(int pos, ll val) {
        for (++pos; pos <= n; pos += pos & -pos) {
            t[pos] += val;
        }
    }
    
    ll sum(int pos) {
        ll res = 0;
        for (; pos > 0; pos -= pos & -pos) {
            res += t[pos];
        }
        return res;
    }
    
    // Найти минимальный индекс i: sum(i) >= k
    int kth(ll k) {
        int pos = 0;
        int pw = 1;
        while (pw * 2 <= n) pw *= 2;
        
        for (int i = pw; i > 0; i /= 2) {
            if (pos + i <= n && t[pos + i] < k) {
                pos += i;
                k -= t[pos];
            }
        }
        return pos;
    }
};

// Дерево Фенвика для минимума (на степенях 2)
struct FenwickMin {
    vector<int> t;
    int n;
    const int INF = 2e9;
    
    FenwickMin(int n) : n(n), t(n + 1, INF) {}
    
    void update(int pos, int val) {
        for (++pos; pos <= n; pos += pos & -pos) {
            t[pos] = min(t[pos], val);
        }
    }
    
    int query(int pos) {
        int res = INF;
        for (; pos > 0; pos -= pos & -pos) {
            res = min(res, t[pos]);
        }
        return res;
    }
};

// Инверсии через Фенвика
ll count_inversions(vector<int> a) {
    // Сжатие координат
    vector<int> b = a;
    sort(b.begin(), b.end());
    b.erase(unique(b.begin(), b.end()), b.end());
    for (int& x : a) {
        x = lower_bound(b.begin(), b.end(), x) - b.begin();
    }
    
    Fenwick fw(b.size());
    ll inv = 0;
    for (int i = a.size() - 1; i >= 0; i--) {
        inv += fw.sum(a[i]);
        fw.add(a[i], 1);
    }
    return inv;
}
```

## Сложность
O(log n) для add и sum, O(n log n) для построения через add.

## Ловушки
- Индексация с 1, не с 0 (или ++pos в начале)
- Для минимума нужна специальная реализация
- 2D версия: O(log² n) на операцию
- k-й элемент: n должно быть степенью 2 или близко
