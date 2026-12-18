# Expectimax

**Уровень:** 🔴 закл
**Путь:** Блок 9 «Игры и вероятность» → Тема 10 «Игровой AI»
**Статус:** ✅ конспект заполнен

## Краткое описание
Expectimax обобщает минимакс на игры со случайностью: узлы «случая» усредняют значения потомков по вероятностям.

## Идея
Три типа узлов: MAX (максимум), MIN (минимум), CHANCE (взвешенное среднее). Применяется в играх с кубиками (нарды), 2048, играх против природы. Alpha-beta напрямую неприменима к узлам случая, но существуют отсечения по границам значений (*-minimax, Star1/Star2).

## Реализация
```cpp
double expectimax(State &s, int depth, bool maxPlayer) { if (depth == 0 || terminal(s)) return eval(s); if (isChanceNode(s)) { double v = 0; for (auto [t, p] : outcomes(s)) v += p * expectimax(t, depth - 1, maxPlayer); return v; } double best = maxPlayer ? -1e18 : 1e18; for (auto t : moves(s)) { double v = expectimax(t, depth - 1, !maxPlayer); best = maxPlayer ? max(best, v) : min(best, v); } return best; }
```

## Сложность
O(b^d · c^d) с числом исходов случайности `c`.

## Ловушки
- Вероятности исходов нормированы
- Глубина считается в «слоях» ходов и случая
- Для больших `c` — выборка исходов
