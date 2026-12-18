# Поиск шаблона и BWT

**Уровень:** 🔴 закл
**Путь:** Блок 5 «Строки» → Тема 4 «Суффиксный массив и LCP»
**Статус:** ✅ конспект заполнен

## Краткое описание
Поиск шаблона по суффиксному массиву бинпоиском за O(|P| log n); преобразование Бэрроуза–Уилера (BWT) строится по SA и обратимо.

## Идея
Суффиксы с префиксом `P` образуют непрерывный отрезок SA; границы находятся двумя бинпоисками с посимвольным сравнением. BWT: `bwt[i] = s[sa[i] − 1]` (циклически). Обратное преобразование — через LF-отображение за O(n). BWT группирует одинаковые символы и используется в сжатии (bzip2) и FM-индексе.

## Реализация
```cpp
string bwt(const string &s, const vector<int> &sa) { string r; for (int x : sa) r += x ? s[x - 1] : '$'; return r; }
pair<int, int> findRange(const string &s, const vector<int> &sa, const string &p) {
    int lo = lower_bound(sa.begin(), sa.end(), 0, [&](int i, int) { return s.compare(i, p.size(), p) < 0; }) - sa.begin();
    int hi = upper_bound(sa.begin(), sa.end(), 0, [&](int, int i) { return s.compare(i, p.size(), p) > 0; }) - sa.begin();
    return {lo, hi};
}
```

## Сложность
O(|P| log n) поиск, O(n) BWT.

## Ловушки
- Терминатор `$` в BWT
- `compare` с учётом конца строки
- Для быстрых запросов — LCP-ускорение (O(|P| + log n))
