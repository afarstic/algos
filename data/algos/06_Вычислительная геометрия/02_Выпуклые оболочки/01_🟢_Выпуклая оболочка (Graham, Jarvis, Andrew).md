# Выпуклая оболочка (Graham, Jarvis, Andrew)

**Уровень:** 🟢 База
**Путь:** Блок 6 «Вычислительная геометрия» → Тема 2 «Выпуклые оболочки»
**Статус:** ✅ конспект заполнен

## Краткое описание
Построение выпуклой оболочки множества точек — наименьшего выпуклого многоугольника, содержащего все точки.

## Идея
Graham scan: сортируем по углу, проходим против часовой стрелки, удаляя невыпуклые повороты. Jarvis march: начинаем с крайней точки, каждый раз выбираем следующую точку с минимальным углом. Andrew: строим верхнюю и нижнюю оболочки отдельно.

## Реализация
```cpp
struct Point {
    ll x, y;
    Point(ll x = 0, ll y = 0) : x(x), y(y) {}
    Point operator-(const Point& p) const { return Point(x - p.x, y - p.y); }
    ll cross(const Point& p) const { return x * p.y - y * p.x; }
    ll dot(const Point& p) const { return x * p.x + y * p.y; }
    bool operator<(const Point& p) const { return x < p.x || (x == p.x && y < p.y); }
};

// Ориентация трёх точек
int orientation(const Point& a, const Point& b, const Point& c) {
    ll v = (b - a).cross(c - a);
    if (v < 0) return -1; // по часовой
    if (v > 0) return 1;  // против часовой
    return 0;             // коллинеарны
}

// Алгоритм Грэхема
vector<Point> graham_scan(vector<Point> points) {
    int n = points.size();
    if (n < 3) return points;
    
    // Находим точку с минимальной y (затем x)
    int min_idx = 0;
    for (int i = 1; i < n; i++) {
        if (points[i].y < points[min_idx].y ||
            (points[i].y == points[min_idx].y && points[i].x < points[min_idx].x)) {
            min_idx = i;
        }
    }
    swap(points[0], points[min_idx]);
    Point pivot = points[0];
    
    // Сортируем по углу
    sort(points.begin() + 1, points.end(), [&](const Point& a, const Point& b) {
        int o = orientation(pivot, a, b);
        if (o == 0) {
            ll dist_a = (a - pivot).dot(a - pivot);
            ll dist_b = (b - pivot).dot(b - pivot);
            return dist_a < dist_b;
        }
        return o > 0;
    });
    
    vector<Point> hull;
    for (const Point& p : points) {
        while (hull.size() > 1 && orientation(hull[hull.size()-2], hull.back(), p) <= 0) {
            hull.pop_back();
        }
        hull.push_back(p);
    }
    return hull;
}

// Алгоритм Джарвиса (Jarvis march)
vector<Point> jarvis_march(vector<Point> points) {
    int n = points.size();
    if (n < 3) return points;
    
    // Находим самую левую точку
    int l = 0;
    for (int i = 1; i < n; i++) {
        if (points[i] < points[l]) l = i;
    }
    
    vector<Point> hull;
    int p = l;
    do {
        hull.push_back(points[p]);
        int q = (p + 1) % n;
        
        for (int i = 0; i < n; i++) {
            if (orientation(points[p], points[i], points[q]) > 0) {
                q = i;
            }
        }
        p = q;
    } while (p != l);
    
    return hull;
}

// Алгоритм Эндрю (Andrew's algorithm)
vector<Point> andrew_hull(vector<Point> points) {
    int n = points.size();
    if (n < 3) return points;
    
    sort(points.begin(), points.end());
    
    vector<Point> lower, upper;
    
    // Нижняя оболочка
    for (const Point& p : points) {
        while (lower.size() >= 2 && orientation(lower[lower.size()-2], lower.back(), p) <= 0) {
            lower.pop_back();
        }
        lower.push_back(p);
    }
    
    // Верхняя оболочка
    for (int i = n - 1; i >= 0; i--) {
        while (upper.size() >= 2 && orientation(upper[upper.size()-2], upper.back(), points[i]) <= 0) {
            upper.pop_back();
        }
        upper.push_back(points[i]);
    }
    
    lower.pop_back();
    upper.pop_back();
    lower.insert(lower.end(), upper.begin(), upper.end());
    return lower;
}

// Площадь многоугольника
double polygon_area(const vector<Point>& poly) {
    double area = 0;
    for (int i = 0; i < poly.size(); i++) {
        int j = (i + 1) % poly.size();
        area += poly[i].x * poly[j].y - poly[j].x * poly[i].y;
    }
    return abs(area) / 2.0;
}

// Периметр многоугольника
double polygon_perimeter(const vector<Point>& poly) {
    double perim = 0;
    for (int i = 0; i < poly.size(); i++) {
        int j = (i + 1) % poly.size();
        Point d = poly[j] - poly[i];
        perim += sqrt(d.dot(d));
    }
    return perim;
}

// Принадлежность точки выпуклому многоугольнику
bool point_in_convex_polygon(const Point& p, const vector<Point>& poly) {
    int n = poly.size();
    int sign = 0;
    
    for (int i = 0; i < n; i++) {
        int j = (i + 1) % n;
        int o = orientation(poly[i], poly[j], p);
        if (o != 0) {
            if (sign == 0) sign = o;
            else if (sign != o) return false;
        }
    }
    return true;
}

// Диаметр выпуклого многоугольника (вращающиеся калиперы)
double convex_diameter(const vector<Point>& hull) {
    int n = hull.size();
    if (n < 2) return 0;
    
    double max_dist = 0;
    int j = 1;
    
    for (int i = 0; i < n; i++) {
        while (true) {
            int next_j = (j + 1) % n;
            Point v1 = hull[(i+1)%n] - hull[i];
            Point v2 = hull[next_j] - hull[j];
            if (v1.cross(v2) <= 0) break;
            j = next_j;
        }
        
        Point d = hull[j] - hull[i];
        max_dist = max(max_dist, sqrt((double)d.dot(d)));
    }
    return max_dist;
}
```

## Сложность
Graham и Andrew: O(n log n). Jarvis: O(nh), где h — размер оболочки.

## Ловушки
- Коллинеарные точки: решите, включать ли их
- Сортировка по углу может давать ошибки с floating point
- Andrew проще в реализации чем Graham
- Для целочисленных координат используйте long long
