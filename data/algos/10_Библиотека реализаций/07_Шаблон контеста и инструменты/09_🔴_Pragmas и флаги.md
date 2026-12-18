# Pragmas и флаги

**Уровень:** 🔴 закл
**Путь:** Блок 10 «Библиотека реализаций» → Тема 7 «Шаблон контеста и инструменты»
**Статус:** ✅ конспект заполнен

## Краткое описание
Pragmas и флаги компиляции для скорости и отладки: `O3`, `avx2`, санитайзеры.

## Идея
Для скорости: `#pragma GCC optimize("O3,unroll-loops")` и `#pragma GCC target("avx2")` (если разрешены). Для отладки: `-fsanitize=address,undefined -D_GLIBCXX_DEBUG -g`. Проверьте, что сервер поддерживает инструкции.

## Реализация
```cpp
#pragma GCC optimize("O3,unroll-loops")
#pragma GCC target("avx2,bmi,bmi2,popcnt")
// отладочная сборка: g++ -std=c++17 -O1 -g -fsanitize=address,undefined -D_GLIBCXX_DEBUG sol.cpp -o sol_dbg
```

## Сложность
O(1).

## Ловушки
- Неподдерживаемые инструкции дают Runtime Error
- Не все системы допускают pragma
- Санитайзеры замедляют выполнение
