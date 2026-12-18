# Blossom Эдмондса

**Уровень:** ⚫ хардкор
**Путь:** Блок 3 «Графы» → Тема 8 «Паросочетания и покрытия»
**Статус:** ✅ конспект заполнен

## Краткое описание
Алгоритм Эдмондса (blossom) находит максимальное паросочетание в произвольном (недвудольном) графе за O(V³).

## Идея
Ищем увеличивающий путь BFS по чередующимся рёбрам. Если встречаем нечётный цикл («соцветие»), стягиваем его в одну вершину (базу) и продолжаем; после нахождения пути соцветия разворачиваются. Теорема Бёрджа: паросочетание максимально ⇔ нет увеличивающего пути. Реализация с массивами `base`, `p`, `match`, `used` — компактные ~60 строк.

## Реализация
```cpp
int lca(int a, int b) { vector<bool> used(n); for (;;) { a = base[a]; used[a] = true; if (match[a] == -1) break; a = p[match[a]]; } for (;;) { b = base[b]; if (used[b]) return b; b = p[match[b]]; } }
void markPath(int v, int b, int children) { while (base[v] != b) { blossom[base[v]] = blossom[base[match[v]]] = true; p[v] = children; children = match[v]; v = p[match[v]]; } }
int findPath(int root) {
    fill(used.begin(), used.end(), false); fill(p.begin(), p.end(), -1);
    for (int i = 0; i < n; i++) base[i] = i;
    used[root] = true; queue<int> q; q.push(root);
    while (!q.empty()) {
        int v = q.front(); q.pop();
        for (int to : g[v]) {
            if (base[v] == base[to] || match[v] == to) continue;
            if (to == root || (match[to] != -1 && p[match[to]] != -1)) {
                int cb = lca(v, to); fill(blossom.begin(), blossom.end(), false);
                markPath(v, cb, to); markPath(to, cb, v);
                for (int i = 0; i < n; i++) if (blossom[base[i]]) { base[i] = cb; if (!used[i]) used[i] = true, q.push(i); }
            } else if (p[to] == -1) { p[to] = v; if (match[to] == -1) return to; to = match[to]; used[to] = true; q.push(to); }
        }
    }
    return -1;
}
```

## Сложность
O(V³), O(VE) с хорошей реализацией.

## Ловушки
- Реализация деликатна: стоит брать проверенный шаблон
- Для 10⁵ вершин нужен O(E√V) вариант
- Границы массивов и сброс на каждый корень
