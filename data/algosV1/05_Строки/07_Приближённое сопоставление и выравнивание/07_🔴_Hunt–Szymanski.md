# Hunt–Szymanski

**Уровень:** 🔴 закл
**Путь:** Блок 5 «Строки» → Тема 7 «Приближённое сопоставление и выравнивание»
**Статус:** ✅ конспект заполнен

## Краткое описание
Алгоритм Ханта–Шимански находит LCS за O((r + n) log n), где `r` — число пар совпадающих позиций; быстр при больших алфавитах.

## Идея
Сводит LCS к LIS: для каждой позиции `i` в `A` берём все позиции `j` в `B` с `A[i] = B[j]` в убывающем порядке и вставляем в массив LIS (по `j`). Длина LIS по таким парам равна длине LCS. Общее число вставок — число совпадающих пар `r`, каждая за O(log n).

## Реализация
```cpp
int lcsHuntSzymanski(const vector<int> &a, const vector<int> &b) {
    map<int, vector<int>> pos; for (int j = 0; j < (int)b.size(); j++) pos[b[j]].push_back(j);
    vector<int> tails; for (int x : a) { auto it = pos.find(x); if (it == pos.end()) continue; for (int k = (int)it->second.size() - 1; k >= 0; k--) { int j = it->second[k]; auto p = lower_bound(tails.begin(), tails.end(), j); if (p == tails.end()) tails.push_back(j); else *p = j; } }
    return tails.size();
}
```

## Сложность
O((r + n) log n).

## Ловушки
- Позиции в `B` — в убывающем порядке для одного символа
- `lower_bound` (строгое возрастание)
- При малом алфавите `r ~ nm` и метод не выигрывает
