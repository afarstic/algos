# FM-index

**Уровень:** ⚫ хардкор
**Путь:** Блок 10 «Библиотека реализаций» → Тема 4 «Строки в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
FM-index: подсчёт и поиск вхождений шаблона по BWT без хранения текста за O(|P|) (подсчёт).

## Идея
BWT `L` строится по SA; `C[c]` — число символов `< c`; `Occ(c, i)` — число `c` в `L[0..i)` (wavelet/блоки). Обратный поиск: `lo = C[c] + Occ(c, lo)`, `hi = C[c] + Occ(c, hi)` по символам шаблона справа налево.

## Реализация
```cpp
struct FM {
    string bwt; array<int, 256> C{}; vector<array<int, 4>> dummy; vector<vector<int>> occ;     // occ[c][i] — число c в bwt[0..i)
    FM(const string &s, const vector<int> &sa) { int n = s.size(); bwt.resize(n); for (int i = 0; i < n; i++) bwt[i] = sa[i] ? s[sa[i] - 1] : '$'; occ.assign(256, vector<int>(n + 1)); for (int c = 0; c < 256; c++) for (int i = 0; i < n; i++) occ[c][i + 1] = occ[c][i] + (bwt[i] == c); array<int, 256> cnt{}; for (char ch : s) cnt[(unsigned char)ch]++; int sum = 0; for (int c = 0; c < 256; c++) C[c] = sum, sum += cnt[c]; }
    pair<int, int> search(const string &p) const { int lo = 0, hi = bwt.size(); for (int j = p.size() - 1; j >= 0 && lo < hi; j--) { int c = (unsigned char)p[j]; lo = C[c] + occ[c][lo]; hi = C[c] + occ[c][hi]; } return {lo, hi}; }
};
```

## Сложность
O(|P|) подсчёт; память O(256 n) в этой простой версии (сжатие — wavelet).

## Ловушки
- Строка `s` должна содержать терминатор `$`
- Индексы суффиксов — через прореженный SA
- Память: для больших `n` заменить `occ` на wavelet-структуру
