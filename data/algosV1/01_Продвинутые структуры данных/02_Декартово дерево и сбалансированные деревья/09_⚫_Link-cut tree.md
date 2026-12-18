# Link-cut tree

**Уровень:** ⚫ хардкор
**Путь:** Блок 1 «Продвинутые структуры данных» → Тема 2 «Декартово дерево и сбалансированные деревья»
**Статус:** ✅ конспект заполнен

## Краткое описание
Link-cut tree хранит динамический лес и умеет соединять/разрезать деревья, менять корень и считать агрегаты на путях за амортизированный O(log n).

## Идея
Дерево разбивается на «предпочитаемые пути», каждый хранится в splay-дереве по глубине. `access(v)` делает путь от корня до `v` предпочитаемым: поднимаем по ссылкам «путь-родитель», на каждом шаге делаем splay и переключаем правого ребёнка. `makeRoot(v)` — access плюс разворот пути (ленивый флаг). `link(u,v)`: makeRoot(u), затем ссылка на `v`. `cut(u,v)`: makeRoot(u), access(v), отсоединить `u`. Амортизационный анализ по тяжёлым/лёгким предпочитаемым рёбрам даёт O(log n).

## Реализация
```cpp
int ch[N][2], par[N]; bool rev[N];
bool isRoot(int x) { return ch[par[x]][0] != x && ch[par[x]][1] != x; }
void push(int x) {
    if (!rev[x]) return;
    swap(ch[x][0], ch[x][1]);
    for (int c : {ch[x][0], ch[x][1]}) if (c) rev[c] ^= 1;
    rev[x] = 0;
}
void rot(int x) {
    int p = par[x], g = par[p]; bool d = ch[p][1] == x;
    if (!isRoot(p)) ch[g][ch[g][1] == p] = x;
    par[x] = g; ch[p][d] = ch[x][!d];
    if (ch[x][!d]) par[ch[x][!d]] = p;
    ch[x][!d] = p; par[p] = x; upd(p); upd(x);
}
void splay(int x) {
    static int st[N]; int top = 0, y = x; st[top++] = y;
    while (!isRoot(y)) st[top++] = y = par[y];
    while (top) push(st[--top]);
    while (!isRoot(x)) {
        int p = par[x];
        if (!isRoot(p)) rot((ch[p][1] == x) == (ch[par[p]][1] == p) ? p : x);
        rot(x);
    }
}
void access(int x) { int last = 0; for (int y = x; y; y = par[y]) { splay(y); ch[y][1] = last; upd(y); last = y; } splay(x); }
void makeRoot(int x) { access(x); rev[x] ^= 1; }
int findRoot(int x) { access(x); for (push(x); ch[x][0]; push(x)) x = ch[x][0]; splay(x); return x; }
void link(int x, int y) { makeRoot(x); if (findRoot(y) != x) par[x] = y; }
void cut(int x, int y) { makeRoot(x); access(y); if (ch[y][0] == x && !ch[x][1]) { ch[y][0] = par[x] = 0; upd(y); } }
```

## Сложность
Амортизированно O(log n) на операцию.

## Ловушки
- Нужен `push` по всему пути перед splay
- Не использовать `par` как обычный родитель: он включает «путь-родитель»
- Агрегат пути надо пересчитывать в `upd`, и для несимметричных агрегатов учитывать разворот
