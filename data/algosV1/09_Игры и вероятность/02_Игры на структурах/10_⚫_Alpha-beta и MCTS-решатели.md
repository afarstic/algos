# Alpha-beta и MCTS-решатели

**Уровень:** ⚫ хардкор
**Путь:** Блок 9 «Игры и вероятность» → Тема 2 «Игры на структурах»
**Статус:** ✅ конспект заполнен

## Краткое описание
Alpha-beta отсечение и MCTS для решения/оценки игр: альфа-бета ускоряет минимакс в игре с полной информацией; MCTS использует случайные симуляции для больших пространств.

## Идея
Минимакс с `α-β`: поддерживаем границы `[α, β]`; ветвь обрезается, если `value ≥ β` (для максимизатора). Хороший порядок ходов ускоряет поиск до `O(b^{d/2})`. MCTS: выбор → расширение → симуляция → обновление по UCB1 `x̄ + c√(ln N/n)`. Подходит, когда оценочная функция недоступна.

## Реализация
```cpp
int alphaBeta(State s, int depth, int alpha, int beta, bool maxPlayer) { if (depth == 0 || terminal(s)) return eval(s); if (maxPlayer) { int v = INT_MIN; for (auto t : moves(s)) { v = max(v, alphaBeta(t, depth - 1, alpha, beta, false)); alpha = max(alpha, v); if (alpha >= beta) break; } return v; } int v = INT_MAX; for (auto t : moves(s)) { v = min(v, alphaBeta(t, depth - 1, alpha, beta, true)); beta = min(beta, v); if (alpha >= beta) break; } return v; }
```

## Сложность
O(b^{d/2}) при хорошем порядке ходов, O(b^d) в худшем.

## Ловушки
- Порядок ходов критичен
- Оценочная функция должна быть монотонной
- MCTS нужны достаточные симуляции и хорошие выборки
