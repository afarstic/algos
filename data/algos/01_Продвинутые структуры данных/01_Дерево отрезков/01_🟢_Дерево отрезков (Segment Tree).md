# Дерево отрезков (Segment Tree)

**Уровень:** 🟢 База
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 1 «Дерево отрезков»
**Статус:** ✅ конспект заполнен

> 💡 **Смотри также:** =/=01_Продвинутые структуры данных/04_Фенвик, RMQ и персистентность/01_🟢_Дерево Фенвика (BIT).md=/= — альтернативная структура для запросов на отрезке

## Краткое описание
Дерево отрезков поддерживает запросы на отрезке и модификацию элемента за O(log n).

## Идея
Строим бинарное дерево, где каждый узел хранит агрегат для своего отрезка. Листья — элементы массива. Запрос и обновление спускаются вниз по дереву.

## Реализация
```cpp
// Базовое дерево отрезков (сумма)
struct SegmentTree {
    vector<ll> t;
    int n;
    
    SegmentTree(int n) : n(n), t(4 * n) {}
    
    SegmentTree(const vector<int>& a) : n(a.size()), t(4 * a.size()) {
        build(a, 1, 0, n);
    }
    
    void build(const vector<int>& a, int v, int tl, int tr) {
        if (tl + 1 == tr) {
            t[v] = a[tl];
            return;
        }
        int tm = (tl + tr) / 2;
        build(a, 2*v, tl, tm);
        build(a, 2*v+1, tm, tr);
        t[v] = t[2*v] + t[2*v+1];
    }
    
    ll query(int l, int r) {
        return query(1, 0, n, l, r);
    }
    
    ll query(int v, int tl, int tr, int l, int r) {
        if (l >= r) return 0;
        if (tl == l && tr == r) return t[v];
        int tm = (tl + tr) / 2;
        return query(2*v, tl, tm, l, min(r, tm)) +
               query(2*v+1, tm, tr, max(l, tm), r);
    }
    
    void update(int pos, ll val) {
        update(1, 0, n, pos, val);
    }
    
    void update(int v, int tl, int tr, int pos, ll val) {
        if (tl + 1 == tr) {
            t[v] = val;
            return;
        }
        int tm = (tl + tr) / 2;
        if (pos < tm) update(2*v, tl, tm, pos, val);
        else update(2*v+1, tm, tr, pos, val);
        t[v] = t[2*v] + t[2*v+1];
    }
};

// Дерево отрезков с минимумом
struct SegmentTreeMin {
    vector<int> t;
    int n;
    const int INF = 2e9;
    
    SegmentTreeMin(int n) : n(n), t(4 * n, INF) {}
    
    int query(int v, int tl, int tr, int l, int r) {
        if (l >= r) return INF;
        if (tl == l && tr == r) return t[v];
        int tm = (tl + tr) / 2;
        return min(query(2*v, tl, tm, l, min(r, tm)),
                   query(2*v+1, tm, tr, max(l, tm), r));
    }
    
    void update(int v, int tl, int tr, int pos, int val) {
        if (tl + 1 == tr) {
            t[v] = val;
            return;
        }
        int tm = (tl + tr) / 2;
        if (pos < tm) update(2*v, tl, tm, pos, val);
        else update(2*v+1, tm, tr, pos, val);
        t[v] = min(t[2*v], t[2*v+1]);
    }
    
    int query(int l, int r) { return query(1, 0, n, l, r); }
    void update(int pos, int val) { update(1, 0, n, pos, val); }
};

// Дерево отрезков с присваиванием на отрезке (lazy propagation)
struct SegmentTreeLazy {
    vector<ll> t, lazy;
    int n;
    
    SegmentTreeLazy(int n) : n(n), t(4*n), lazy(4*n, -1) {}
    
    void push(int v, int tl, int tr) {
        if (lazy[v] != -1) {
            t[v] = lazy[v] * (tr - tl);
            if (tl + 1 != tr) {
                lazy[2*v] = lazy[v];
                lazy[2*v+1] = lazy[v];
            }
            lazy[v] = -1;
        }
    }
    
    void update(int v, int tl, int tr, int l, int r, ll val) {
        push(v, tl, tr);
        if (l >= r) return;
        if (tl == l && tr == r) {
            lazy[v] = val;
            push(v, tl, tr);
            return;
        }
        int tm = (tl + tr) / 2;
        update(2*v, tl, tm, l, min(r, tm), val);
        update(2*v+1, tm, tr, max(l, tm), r, val);
        push(2*v, tl, tm);
        push(2*v+1, tm, tr);
        t[v] = t[2*v] + t[2*v+1];
    }
    
    ll query(int v, int tl, int tr, int l, int r) {
        if (l >= r) return 0;
        push(v, tl, tr);
        if (tl == l && tr == r) return t[v];
        int tm = (tl + tr) / 2;
        return query(2*v, tl, tm, l, min(r, tm)) +
               query(2*v+1, tm, tr, max(l, tm), r);
    }
    
    void update(int l, int r, ll val) { update(1, 0, n, l, r, val); }
    ll query(int l, int r) { return query(1, 0, n, l, r); }
};

// Нерекурсивное дерево отрезков
struct SegmentTreeIterative {
    vector<ll> t;
    int n;
    
    SegmentTreeIterative(int n) : n(n), t(2 * n) {}
    
    SegmentTreeIterative(const vector<int>& a) : n(a.size()), t(2 * n) {
        for (int i = 0; i < n; i++) t[n + i] = a[i];
        for (int i = n - 1; i > 0; i--) t[i] = t[2*i] + t[2*i+1];
    }
    
    void update(int pos, ll val) {
        pos += n;
        t[pos] = val;
        while (pos > 1) {
            pos /= 2;
            t[pos] = t[2*pos] + t[2*pos+1];
        }
    }
    
    ll query(int l, int r) {
        l += n; r += n;
        ll res = 0;
        while (l < r) {
            if (l & 1) res += t[l++];
            if (r & 1) res += t[--r];
            l /= 2; r /= 2;
        }
        return res;
    }
};
```

## Сложность
O(n) построение, O(log n) запрос и обновление.

## Ловушки
- Индексация: полуинтервалы [l, r) или [l, r]
- Размер массива t: 4*n достаточно
- Lazy propagation для массовых обновлений обязательна
- Нерекурсивная версия проще и быстрее
