# Polygon area и cut

**Уровень:** 🟡 регион
**Путь:** Блок 10 «Библиотека реализаций» → Тема 5 «Геометрия в коде»
**Статус:** ✅ конспект заполнен

## Краткое описание
Площадь многоугольника, принадлежность точки и отсечение многоугольника прямой (Сазерленд–Ходжман для выпуклого отсекателя).

## Идея
Знаковая площадь — сумма `cross(p_i, p_{i+1})`. Отсечение выпуклого/любого многоугольника полуплоскостью: проходим по рёбрам, оставляем внутренние вершины и добавляем точки пересечения.

## Реализация
```cpp
ll area2(const vector<P> &poly) { ll s = 0; for (size_t i = 0; i < poly.size(); i++) s += poly[i].cross(poly[(i + 1) % poly.size()]); return s; }
typedef complex<double> pt;
vector<pt> cutPolygon(const vector<pt> &poly, pt a, pt b) {                           // оставить часть слева от прямой a->b
    vector<pt> res; auto side = [&](pt p) { return imag(conj(b - a) * (p - a)); };
    for (size_t i = 0; i < poly.size(); i++) { pt p = poly[i], q = poly[(i + 1) % poly.size()]; double sp = side(p), sq = side(q); if (sp >= 0) res.push_back(p); if ((sp > 0 && sq < 0) || (sp < 0 && sq > 0)) res.push_back(p + (q - p) * (sp / (sp - sq))); }
    return res;
}
```

## Сложность
O(n).

## Ловушки
- Ориентация многоугольника
- Для вещественных — eps при `side`
- Результат может быть пустым
