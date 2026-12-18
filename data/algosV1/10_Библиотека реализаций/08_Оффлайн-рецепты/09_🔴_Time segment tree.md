# Time segment tree

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 8 «Оффлайн-рецепты»
**Статус:** ✅ конспект заполнен

## Краткое описание
Дерево отрезков по времени как общий шаблон: объекты на интервалах жизни, обход с откатом любой структуры.

## Идея
Каждый объект кладётся в O(log T) узлов; DFS применяет объекты узла к структуре с откатом, в листе отвечает на запрос времени `t`. Подходит для DSU, рюкзака, bitset, мультимножества.

## Реализация
```cpp
template<class Obj, class Apply, class Rollback, class Answer> void timeTree(int T, const vector<tuple<int, int, Obj>> &objs, Apply apply, Rollback rollback, Answer answer) {
    vector<vector<Obj>> node(4 * T); function<void(int, int, int, int, int, const Obj &)> add = [&](int v, int l, int r, int ql, int qr, const Obj &o) { if (qr < l || r < ql) return; if (ql <= l && r <= qr) { node[v].push_back(o); return; } int m = (l + r) / 2; add(2 * v, l, m, ql, qr, o); add(2 * v + 1, m + 1, r, ql, qr, o); };
    for (auto &[l, r, o] : objs) add(1, 0, T - 1, l, r, o);
    function<void(int, int, int)> dfs = [&](int v, int l, int r) { auto snap = apply(node[v]); if (l == r) answer(l); else { int m = (l + r) / 2; dfs(2 * v, l, m); dfs(2 * v + 1, m + 1, r); } rollback(snap); }; dfs(1, 0, T - 1);
}
```

## Сложность
O(m log T · стоимость применения).

## Ловушки
- `apply` возвращает снимок для отката
- Границы интервалов включают концы
- Память `4T` списков
