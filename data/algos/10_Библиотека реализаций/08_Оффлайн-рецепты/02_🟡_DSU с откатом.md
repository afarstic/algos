# DSU с откатом

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 8 «Оффлайн-рецепты»
**Статус:** ✅ конспект заполнен

## Краткое описание
DSU с откатом: объединение по размеру без сжатия путей, стек изменений и `rollback(snapshot)`.

## Идея
`unite` пишет в стек пару корней, `rollback` возвращает состояние. `find` без сжатия путей работает за O(log n). Основа оффлайн-связности и DFS по версиям.

## Реализация
```cpp
struct DSU { vector<int> p, sz; vector<pair<int, int>> st; int comps; DSU(int n) : p(n), sz(n, 1), comps(n) { iota(p.begin(), p.end(), 0); } int find(int x) const { while (p[x] != x) x = p[x]; return x; } bool unite(int a, int b) { a = find(a); b = find(b); if (a == b) return false; if (sz[a] < sz[b]) swap(a, b); p[b] = a; sz[a] += sz[b]; comps--; st.push_back({a, b}); return true; } void rollback(size_t snap) { while (st.size() > snap) { auto [a, b] = st.back(); st.pop_back(); sz[a] -= sz[b]; p[b] = b; comps++; } } };
```

## Сложность
O(log n) на операцию.

## Ловушки
- Нельзя сжимать пути
- Неуспешный `unite` ничего не пишет в стек
- Откат строго LIFO
