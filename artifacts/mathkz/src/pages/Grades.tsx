import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ChevronRight, ChevronLeft, Calculator, Triangle, Hash, TrendingUp, FlaskConical } from 'lucide-react';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';
import { MathText } from '@/components/ui/math';
import { useCompleteTask, useGetMe } from '@workspace/api-client-react';

const CURRICULUM: Record<number, Record<string, { topics: string[]; formulas: { name: string; formula: string }[]; notes: string; problems: { q: string; a: string }[] }>> = {
  5: {
    algebra: {
      topics: ['Натуральные числа', 'Делимость чисел', 'Дроби', 'Проценты', 'Переменные и выражения'],
      formulas: [
        { name: 'Признак делимости на 2', formula: 'n \\div 2 \\Leftrightarrow \\text{последняя цифра чётна}' },
        { name: 'Признак делимости на 3', formula: 'n \\div 3 \\Leftrightarrow \\text{сумма цифр делится на 3}' },
        { name: 'Процент', formula: 'P = \\frac{A}{B} \\times 100\\%' },
        { name: 'НОД (алгоритм Евклида)', formula: '\\gcd(a, b) = \\gcd(b, a \\mod b)' },
      ],
      notes: 'Натуральные числа: 1, 2, 3, ... Делимость: число a делится на b, если остаток от деления a на b равен 0. Дроби: числитель/знаменатель. Смешанное число = целая часть + дробная часть.',
      problems: [
        { q: 'Найдите 30% от числа 150', a: '45' },
        { q: 'НОД(24, 36) = ?', a: '12' },
        { q: 'Переведите 2¾ в неправильную дробь', a: '11/4' },
      ]
    },
    arithmetic: {
      topics: ['Сложение и вычитание', 'Умножение и деление', 'Порядок действий', 'Отрицательные числа', 'Координатная прямая'],
      formulas: [
        { name: 'Коммутативность сложения', formula: 'a + b = b + a' },
        { name: 'Ассоциативность', formula: '(a + b) + c = a + (b + c)' },
        { name: 'Дистрибутивность', formula: 'a \\cdot (b + c) = a \\cdot b + a \\cdot c' },
        { name: 'Правило знаков', formula: '(-a) \\cdot (-b) = a \\cdot b' },
      ],
      notes: 'Порядок действий: скобки → степени → умножение/деление → сложение/вычитание. Отрицательные числа расположены левее 0 на числовой прямой.',
      problems: [
        { q: '(-5) + 3 = ?', a: '-2' },
        { q: '2 × (3 + 4) - 1 = ?', a: '13' },
        { q: '(-3) × (-4) = ?', a: '12' },
      ]
    },
    geometry_subj: {
      topics: ['Точки, прямые, отрезки', 'Углы', 'Многоугольники', 'Периметр и площадь', 'Окружность'],
      formulas: [
        { name: 'Периметр прямоугольника', formula: 'P = 2(a + b)' },
        { name: 'Площадь прямоугольника', formula: 'S = a \\cdot b' },
        { name: 'Длина окружности', formula: 'C = 2\\pi r' },
        { name: 'Площадь круга', formula: 'S = \\pi r^2' },
      ],
      notes: 'Угол — это фигура, образованная двумя лучами с общим началом. Сумма углов треугольника = 180°. Прямой угол = 90°.',
      problems: [
        { q: 'Периметр прямоугольника со сторонами 4 и 7?', a: '22' },
        { q: 'Площадь квадрата со стороной 5?', a: '25' },
        { q: 'Длина окружности с r=3? (π≈3.14)', a: '18.84' },
      ]
    },
    trigonometry: { topics: ['Введение в тригонометрию (в рамках программы 5 класса нет)'], formulas: [], notes: 'Тригонометрия изучается начиная с 8-9 классов.', problems: [] },
    functions: {
      topics: ['Координатная плоскость', 'Точки на плоскости', 'Графики'],
      formulas: [{ name: 'Координатная точка', formula: 'A(x, y)' }],
      notes: 'Координатная плоскость состоит из двух осей: горизонтальной (ось x, ось абсцисс) и вертикальной (ось y, ось ординат).',
      problems: [{ q: 'В каком квадранте точка (-2, 3)?', a: 'II квадрант' }]
    },
  },
  6: {
    algebra: {
      topics: ['Отношения и пропорции', 'Масштаб', 'Рациональные числа', 'Уравнения первой степени', 'Неравенства'],
      formulas: [
        { name: 'Пропорция', formula: '\\frac{a}{b} = \\frac{c}{d} \\Rightarrow ad = bc' },
        { name: 'Масштаб', formula: 'M = \\frac{\\text{расстояние на карте}}{\\text{реальное расстояние}}' },
        { name: 'Линейное уравнение', formula: 'ax + b = 0 \\Rightarrow x = -\\frac{b}{a}' },
      ],
      notes: 'Рациональные числа: числа вида p/q, где p — целое, q — натуральное. Пропорция — равенство двух отношений.',
      problems: [
        { q: 'Реши уравнение: 3x - 9 = 0', a: 'x = 3' },
        { q: 'Если a/4 = 3/6, найди a', a: 'a = 2' },
      ]
    },
    arithmetic: {
      topics: ['Действия с дробями', 'Смешанные числа', 'Десятичные дроби', 'Среднее арифметическое', 'Статистика'],
      formulas: [
        { name: 'Сложение дробей', formula: '\\frac{a}{b} + \\frac{c}{d} = \\frac{ad+bc}{bd}' },
        { name: 'Умножение дробей', formula: '\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd}' },
        { name: 'Среднее арифметическое', formula: '\\bar{x} = \\frac{x_1+x_2+...+x_n}{n}' },
      ],
      notes: 'При сложении дробей с разными знаменателями нужно привести к общему знаменателю.',
      problems: [
        { q: '1/3 + 1/4 = ?', a: '7/12' },
        { q: 'Среднее 4, 8, 6, 2?', a: '5' },
      ]
    },
    geometry_subj: {
      topics: ['Треугольники', 'Четырёхугольники', 'Симметрия', 'Построения', 'Площадь фигур'],
      formulas: [
        { name: 'Площадь треугольника', formula: 'S = \\frac{1}{2} a \\cdot h' },
        { name: 'Площадь трапеции', formula: 'S = \\frac{(a+b)}{2} \\cdot h' },
        { name: 'Теорема Пифагора', formula: 'c^2 = a^2 + b^2' },
      ],
      notes: 'Треугольник — многоугольник с тремя сторонами. Виды: остроугольный, тупоугольный, прямоугольный. Сумма углов = 180°.',
      problems: [
        { q: 'Площадь треугольника с основанием 6 и высотой 4?', a: '12' },
        { q: 'Гипотенуза прямоугольного треугольника с катетами 3 и 4?', a: '5' },
      ]
    },
    trigonometry: { topics: ['Углы (повторение)'], formulas: [], notes: 'Тригонометрия изучается в 8-9 классах.', problems: [] },
    functions: {
      topics: ['Прямая пропорциональность', 'Обратная пропорциональность', 'Графики'],
      formulas: [
        { name: 'Прямая пропорциональность', formula: 'y = kx' },
        { name: 'Обратная пропорциональность', formula: 'y = \\frac{k}{x}' },
      ],
      notes: 'При прямой пропорциональности: если x увеличится в n раз, y тоже увеличится в n раз.',
      problems: [{ q: 'y = 3x. При x=5, y=?', a: '15' }]
    },
  },
  7: {
    algebra: {
      topics: ['Одночлены и многочлены', 'Алгебраические тождества', 'Разложение на множители', 'Системы уравнений', 'Степени'],
      formulas: [
        { name: 'Квадрат суммы', formula: '(a+b)^2 = a^2 + 2ab + b^2' },
        { name: 'Квадрат разности', formula: '(a-b)^2 = a^2 - 2ab + b^2' },
        { name: 'Разность квадратов', formula: 'a^2 - b^2 = (a+b)(a-b)' },
        { name: 'Куб суммы', formula: '(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3' },
        { name: 'Куб разности', formula: '(a-b)^3 = a^3 - 3a^2b + 3ab^2 - b^3' },
      ],
      notes: 'Многочлен — сумма одночленов. Степень многочлена — наибольшая степень его одночленов. Тождества позволяют упрощать выражения.',
      problems: [
        { q: 'Раскройте скобки: (x+3)²', a: 'x² + 6x + 9' },
        { q: 'Разложите: x² - 9', a: '(x+3)(x-3)' },
        { q: 'Реши систему: x+y=5, x-y=1', a: 'x=3, y=2' },
      ]
    },
    geometry_subj: {
      topics: ['Параллельные прямые', 'Признаки равенства треугольников', 'Прямоугольный треугольник', 'Параллелограмм', 'Теорема Пифагора'],
      formulas: [
        { name: 'Признак параллельности', formula: '\\text{AB} \\parallel \\text{CD} \\Leftrightarrow \\angle 1 = \\angle 2 \\text{ (накрест лежащие)}' },
        { name: 'Теорема Пифагора', formula: 'c^2 = a^2 + b^2' },
        { name: 'Площадь параллелограмма', formula: 'S = a \\cdot h' },
        { name: 'Медиана треугольника', formula: 'm_a = \\frac{1}{2}\\sqrt{2b^2 + 2c^2 - a^2}' },
      ],
      notes: 'Параллелограмм: противоположные стороны равны и параллельны. Прямоугольник — частный случай параллелограмма с прямыми углами.',
      problems: [
        { q: 'Катеты 5 и 12. Гипотенуза?', a: '13' },
        { q: 'Площадь параллелограмма с основанием 8 и высотой 5?', a: '40' },
      ]
    },
    trigonometry: { topics: ['Введение в тригонометрию (начало)'], formulas: [{ name: 'Основное тригонометрическое тождество', formula: '\\sin^2 x + \\cos^2 x = 1' }], notes: 'Тригонометрия начинается с 8 класса более подробно.', problems: [] },
    arithmetic: {
      topics: ['Рациональные числа', 'Модуль числа', 'Сравнение чисел', 'Степени с натуральным показателем'],
      formulas: [
        { name: 'Модуль числа', formula: '|a| = \\begin{cases} a, & a \\geq 0 \\\\ -a, & a < 0 \\end{cases}' },
        { name: 'Степень', formula: 'a^n = \\underbrace{a \\cdot a \\cdot ... \\cdot a}_{n}' },
        { name: 'Умножение степеней', formula: 'a^m \\cdot a^n = a^{m+n}' },
      ],
      notes: 'Модуль числа — его расстояние от нуля. Степень с нулевым показателем: a⁰ = 1 (a≠0).',
      problems: [
        { q: '|-7| = ?', a: '7' },
        { q: '2³ × 2² = ?', a: '32' },
      ]
    },
    functions: {
      topics: ['Линейная функция', 'График линейной функции', 'Угловой коэффициент'],
      formulas: [
        { name: 'Линейная функция', formula: 'y = kx + b' },
        { name: 'Угловой коэффициент', formula: 'k = \\tan \\alpha' },
      ],
      notes: 'k — угловой коэффициент (наклон прямой). b — точка пересечения с осью y. При k>0 функция возрастает, при k<0 — убывает.',
      problems: [
        { q: 'y = 2x + 3. При x=0, y=?', a: '3' },
        { q: 'Прямая y=3x+1 пересекает ось y в точке?', a: '(0, 1)' },
      ]
    },
  },
  8: {
    algebra: {
      topics: ['Квадратные уравнения', 'Формула дискриминанта', 'Теорема Виета', 'Квадратные неравенства', 'Рациональные выражения'],
      formulas: [
        { name: 'Квадратное уравнение', formula: 'ax^2 + bx + c = 0' },
        { name: 'Дискриминант', formula: 'D = b^2 - 4ac' },
        { name: 'Формула корней', formula: 'x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}' },
        { name: 'Теорема Виета', formula: 'x_1 + x_2 = -\\frac{b}{a}, \\quad x_1 \\cdot x_2 = \\frac{c}{a}' },
        { name: 'Корень квадратный', formula: '\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{ab}' },
      ],
      notes: 'При D>0: два различных корня. D=0: один корень (двойной). D<0: нет действительных корней. Приведённое уравнение: x² + px + q = 0.',
      problems: [
        { q: 'x² - 5x + 6 = 0', a: 'x=2, x=3' },
        { q: 'Дискриминант x² + 4x + 4 = 0?', a: 'D=0, x=-2' },
        { q: 'Сумма корней x² - 7x + 12 = 0?', a: '7' },
      ]
    },
    trigonometry: {
      topics: ['Синус, косинус, тангенс', 'Углы в прямоугольном треугольнике', 'Тригонометрические формулы', 'Обратные тригонометрические функции'],
      formulas: [
        { name: 'Синус', formula: '\\sin \\alpha = \\frac{\\text{противолежащий катет}}{\\text{гипотенуза}}' },
        { name: 'Косинус', formula: '\\cos \\alpha = \\frac{\\text{прилежащий катет}}{\\text{гипотенуза}}' },
        { name: 'Тангенс', formula: '\\tan \\alpha = \\frac{\\sin \\alpha}{\\cos \\alpha}' },
        { name: 'Основное тождество', formula: '\\sin^2 \\alpha + \\cos^2 \\alpha = 1' },
        { name: 'Котангенс', formula: '\\cot \\alpha = \\frac{\\cos \\alpha}{\\sin \\alpha}' },
      ],
      notes: 'SOH-CAH-TOA: Sin = Opposite/Hypotenuse, Cos = Adjacent/Hypotenuse, Tan = Opposite/Adjacent. Знаки в квадрантах: I — все +, II — sin+, III — tan+, IV — cos+.',
      problems: [
        { q: 'sin 30° = ?', a: '0.5' },
        { q: 'cos 60° = ?', a: '0.5' },
        { q: 'tan 45° = ?', a: '1' },
      ]
    },
    geometry_subj: {
      topics: ['Окружность и её элементы', 'Вписанные и описанные фигуры', 'Подобие треугольников', 'Площади', 'Теорема косинусов'],
      formulas: [
        { name: 'Теорема косинусов', formula: 'c^2 = a^2 + b^2 - 2ab\\cos C' },
        { name: 'Теорема синусов', formula: '\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R' },
        { name: 'Площадь через синус', formula: 'S = \\frac{1}{2}ab\\sin C' },
        { name: 'Вписанная окружность', formula: 'r = \\frac{S}{p}' },
      ],
      notes: 'Теорема косинусов обобщает теорему Пифагора. При C=90°: c²=a²+b². Два треугольника подобны, если их углы соответственно равны.',
      problems: [
        { q: 'Площадь треугольника со сторонами 4, 6 и углом 90° между ними?', a: '12' },
        { q: 'sin 45° = ?', a: '√2/2 ≈ 0.707' },
      ]
    },
    arithmetic: {
      topics: ['Квадратные корни', 'Иррациональные числа', 'Действия с корнями', 'Степень с рациональным показателем'],
      formulas: [
        { name: 'Корень из произведения', formula: '\\sqrt{ab} = \\sqrt{a} \\cdot \\sqrt{b}' },
        { name: 'Корень из дроби', formula: '\\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}}' },
        { name: 'Рациональный показатель', formula: 'a^{\\frac{m}{n}} = \\sqrt[n]{a^m}' },
      ],
      notes: '√2 ≈ 1.414, √3 ≈ 1.732, √5 ≈ 2.236 — иррациональные числа. При вынесении из-под знака корня: √(a²b) = a√b (при a≥0).',
      problems: [
        { q: '√49 = ?', a: '7' },
        { q: '√(3) × √(12) = ?', a: '6' },
      ]
    },
    functions: {
      topics: ['Квадратичная функция', 'Парабола', 'Вершина параболы', 'Ось симметрии'],
      formulas: [
        { name: 'Квадратичная функция', formula: 'y = ax^2 + bx + c' },
        { name: 'Вершина параболы', formula: 'x_0 = -\\frac{b}{2a}, \\quad y_0 = -\\frac{D}{4a}' },
        { name: 'Ось симметрии', formula: 'x = -\\frac{b}{2a}' },
      ],
      notes: 'При a>0 парабола ветвями вверх (минимум в вершине). При a<0 — ветвями вниз (максимум). Ось симметрии делит параболу пополам.',
      problems: [
        { q: 'Вершина параболы y = x² - 4x + 3?', a: '(2, -1)' },
        { q: 'Парабола y = -x² + 2x - 1. Куда направлены ветви?', a: 'Вниз (a=-1<0)' },
      ]
    },
  },
  9: {
    algebra: {
      topics: ['Числовые последовательности', 'Арифметическая прогрессия', 'Геометрическая прогрессия', 'Системы уравнений 2-й степени', 'Логарифмы (введение)'],
      formulas: [
        { name: 'n-й член арифм. прогрессии', formula: 'a_n = a_1 + (n-1)d' },
        { name: 'Сумма арифм. прогрессии', formula: 'S_n = \\frac{n(a_1 + a_n)}{2}' },
        { name: 'n-й член геом. прогрессии', formula: 'b_n = b_1 \\cdot q^{n-1}' },
        { name: 'Сумма геом. прогрессии', formula: 'S_n = b_1 \\cdot \\frac{q^n - 1}{q - 1}' },
        { name: 'Сумма бесконечной геом. прогрессии', formula: 'S = \\frac{b_1}{1-q}, \\quad |q| < 1' },
      ],
      notes: 'Арифметическая прогрессия: разность между соседними членами постоянна (d). Геометрическая: частное постоянно (q, знаменатель прогрессии).',
      problems: [
        { q: '1, 4, 7, 10, ... → a₁₀ = ?', a: '28' },
        { q: 'Сумма: 2+4+8+16+32 = ?', a: '62' },
        { q: 'Реши: x²+y²=25, x+y=7', a: 'x=3,y=4 или x=4,y=3' },
      ]
    },
    trigonometry: {
      topics: ['Тригонометрические функции', 'Формулы сложения', 'Двойной угол', 'Тригонометрические уравнения', 'Обратные функции'],
      formulas: [
        { name: 'Формула сложения sin', formula: '\\sin(a \\pm b) = \\sin a \\cos b \\pm \\cos a \\sin b' },
        { name: 'Формула сложения cos', formula: '\\cos(a \\pm b) = \\cos a \\cos b \\mp \\sin a \\sin b' },
        { name: 'Двойной угол sin', formula: '\\sin 2a = 2\\sin a \\cos a' },
        { name: 'Двойной угол cos', formula: '\\cos 2a = \\cos^2 a - \\sin^2 a' },
        { name: 'Тождество tan', formula: '\\tan(a+b) = \\frac{\\tan a + \\tan b}{1 - \\tan a \\tan b}' },
      ],
      notes: 'Основное тождество: sin²x + cos²x = 1. Из него: 1+tan²x = 1/cos²x. Тригонометрические уравнения решаются с учётом периодичности функций.',
      problems: [
        { q: 'sin 2×30° = ?', a: 'sin 60° = √3/2 ≈ 0.866' },
        { q: 'cos 2×45° = ?', a: 'cos 90° = 0' },
      ]
    },
    geometry_subj: {
      topics: ['Правильные многоугольники', 'Длина окружности и площадь круга', 'Вектора', 'Координаты в геометрии', 'Декартова система'],
      formulas: [
        { name: 'Площадь правильного n-угольника', formula: 'S = \\frac{1}{4}na^2 \\cot\\frac{\\pi}{n}' },
        { name: 'Длина вектора', formula: '|\\vec{a}| = \\sqrt{a_x^2 + a_y^2}' },
        { name: 'Скалярное произведение', formula: '\\vec{a} \\cdot \\vec{b} = a_x b_x + a_y b_y' },
        { name: 'Расстояние между точками', formula: 'd = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}' },
      ],
      notes: 'Вектор — направленный отрезок. Два вектора равны, если одинаковы их длины и направления. Скалярное произведение = 0 означает перпендикулярность.',
      problems: [
        { q: 'Расстояние между (1,2) и (4,6)?', a: '5' },
        { q: '|(-3, 4)| = ?', a: '5' },
      ]
    },
    arithmetic: {
      topics: ['Степени и логарифмы', 'Действия с логарифмами', 'Иррациональные уравнения'],
      formulas: [
        { name: 'Определение логарифма', formula: '\\log_a b = c \\Leftrightarrow a^c = b' },
        { name: 'Сложение логарифмов', formula: '\\log_a m + \\log_a n = \\log_a(mn)' },
        { name: 'Вычитание логарифмов', formula: '\\log_a m - \\log_a n = \\log_a \\frac{m}{n}' },
        { name: 'Степень в логарифме', formula: '\\log_a m^k = k \\log_a m' },
      ],
      notes: 'log₁₀ — десятичный логарифм (lg). ln — натуральный логарифм (основание e≈2.718). Логарифм определён только для положительных чисел.',
      problems: [
        { q: 'log₂ 8 = ?', a: '3' },
        { q: 'log₁₀ 100 = ?', a: '2' },
      ]
    },
    functions: {
      topics: ['Степенные функции', 'Показательная функция', 'Логарифмическая функция', 'Исследование функций'],
      formulas: [
        { name: 'Показательная функция', formula: 'y = a^x, \\quad a > 0, a \\neq 1' },
        { name: 'Логарифмическая функция', formula: 'y = \\log_a x' },
        { name: 'Связь функций', formula: 'y = a^x \\Leftrightarrow x = \\log_a y' },
      ],
      notes: 'Показательная функция при a>1 возрастает. При 0<a<1 — убывает. Логарифмическая и показательная функции взаимно обратны.',
      problems: [
        { q: 'y = 2^x. При x=4, y=?', a: '16' },
        { q: 'log₃ 27 = ?', a: '3' },
      ]
    },
  },
  10: {
    algebra: {
      topics: ['Показательные уравнения', 'Логарифмические уравнения', 'Степенные уравнения', 'Иррациональные уравнения', 'Тригонометрические уравнения'],
      formulas: [
        { name: 'Показательное уравнение', formula: 'a^{f(x)} = a^{g(x)} \\Rightarrow f(x) = g(x)' },
        { name: 'Логарифмическое уравнение', formula: '\\log_a f(x) = \\log_a g(x) \\Rightarrow f(x) = g(x)' },
        { name: 'Формула квадратного корня', formula: '\\sqrt{f(x)} = g(x) \\Rightarrow \\begin{cases} f(x) = g^2(x) \\\\ g(x) \\geq 0 \\end{cases}' },
      ],
      notes: 'Показательные уравнения решаются приведением к одному основанию или методом замены. Логарифмические — применением свойств логарифмов.',
      problems: [
        { q: '2^(x+1) = 8', a: 'x = 2' },
        { q: 'log₃(x) = 2', a: 'x = 9' },
        { q: '√(x-1) = 3', a: 'x = 10' },
      ]
    },
    trigonometry: {
      topics: ['Тригонометрические уравнения', 'Обратные тригонометрические функции', 'Тригонометрические неравенства', 'Формулы приведения'],
      formulas: [
        { name: 'arcsin', formula: '\\arcsin x = \\alpha \\Leftrightarrow \\sin \\alpha = x, \\quad \\alpha \\in [-\\frac{\\pi}{2}, \\frac{\\pi}{2}]' },
        { name: 'arccos', formula: '\\arccos x = \\alpha \\Leftrightarrow \\cos \\alpha = x, \\quad \\alpha \\in [0, \\pi]' },
        { name: 'Уравнение sin x = a', formula: 'x = (-1)^n \\arcsin a + \\pi n, \\quad n \\in \\mathbb{Z}' },
        { name: 'Уравнение cos x = a', formula: 'x = \\pm \\arccos a + 2\\pi n' },
        { name: 'Уравнение tan x = a', formula: 'x = \\arctan a + \\pi n' },
      ],
      notes: 'Формулы приведения позволяют выразить тригонометрические функции острого угла через углы от 0 до π/2.',
      problems: [
        { q: 'arcsin(1/2) = ?', a: 'π/6 = 30°' },
        { q: 'arccos(0) = ?', a: 'π/2 = 90°' },
      ]
    },
    geometry_subj: {
      topics: ['Стереометрия: тела вращения', 'Призмы и пирамиды', 'Сечения', 'Объёмы тел', 'Площади поверхностей'],
      formulas: [
        { name: 'Объём призмы', formula: 'V = S_{осн} \\cdot h' },
        { name: 'Объём пирамиды', formula: 'V = \\frac{1}{3} S_{осн} \\cdot h' },
        { name: 'Объём цилиндра', formula: 'V = \\pi r^2 h' },
        { name: 'Объём конуса', formula: 'V = \\frac{1}{3} \\pi r^2 h' },
        { name: 'Объём шара', formula: 'V = \\frac{4}{3} \\pi r^3' },
        { name: 'Площадь сферы', formula: 'S = 4\\pi r^2' },
      ],
      notes: 'Стереометрия — раздел геометрии о фигурах в пространстве. Тело вращения получается при вращении плоской фигуры вокруг оси.',
      problems: [
        { q: 'Объём куба со стороной 3?', a: '27' },
        { q: 'Объём конуса с r=3, h=4?', a: '12π ≈ 37.7' },
      ]
    },
    arithmetic: {
      topics: ['Комбинаторика', 'Перестановки', 'Сочетания', 'Вероятность', 'Теория чисел'],
      formulas: [
        { name: 'Перестановки', formula: 'P_n = n!' },
        { name: 'Размещения', formula: 'A_n^k = \\frac{n!}{(n-k)!}' },
        { name: 'Сочетания', formula: 'C_n^k = \\frac{n!}{k!(n-k)!}' },
        { name: 'Классическая вероятность', formula: 'P(A) = \\frac{m}{n}' },
        { name: 'Формула Бернулли', formula: 'P_n(k) = C_n^k \\cdot p^k \\cdot q^{n-k}' },
      ],
      notes: 'n! = 1×2×3×...×n. Вероятность события A — отношение числа благоприятных исходов к общему числу равновозможных исходов.',
      problems: [
        { q: 'C(5,2) = ?', a: '10' },
        { q: 'Вероятность выпадения 6 на кубике?', a: '1/6' },
      ]
    },
    functions: {
      topics: ['Производная', 'Правила дифференцирования', 'Применение производной', 'Исследование функции', 'Касательная'],
      formulas: [
        { name: 'Производная константы', formula: "(c)' = 0" },
        { name: 'Производная степени', formula: "(x^n)' = nx^{n-1}" },
        { name: 'Производная sin', formula: "(\\sin x)' = \\cos x" },
        { name: 'Производная cos', formula: "(\\cos x)' = -\\sin x" },
        { name: 'Уравнение касательной', formula: 'y - y_0 = f\'(x_0)(x - x_0)' },
        { name: 'Производная произведения', formula: "(uv)' = u'v + uv'" },
      ],
      notes: 'Производная — мгновенная скорость изменения функции. Если f\'(x₀)>0, функция возрастает. При f\'(x₀)=0 — возможный экстремум.',
      problems: [
        { q: "(x³)' = ?", a: "3x²" },
        { q: "(sin x + cos x)' = ?", a: 'cos x - sin x' },
      ]
    },
  },
  11: {
    algebra: {
      topics: ['Интеграл', 'Первообразная', 'Формула Ньютона-Лейбница', 'Применения интеграла', 'Дифференциальные уравнения'],
      formulas: [
        { name: 'Первообразная', formula: '\\int x^n dx = \\frac{x^{n+1}}{n+1} + C' },
        { name: 'Первообразная sin', formula: '\\int \\sin x \\, dx = -\\cos x + C' },
        { name: 'Первообразная cos', formula: '\\int \\cos x \\, dx = \\sin x + C' },
        { name: 'Первообразная e^x', formula: '\\int e^x dx = e^x + C' },
        { name: 'Формула Ньютона-Лейбница', formula: '\\int_a^b f(x)dx = F(b) - F(a)' },
        { name: 'Площадь через интеграл', formula: 'S = \\int_a^b |f(x)| dx' },
      ],
      notes: 'Интегрирование — операция, обратная дифференцированию. C — константа интегрирования. Определённый интеграл равен площади под кривой.',
      problems: [
        { q: '∫ 2x dx = ?', a: 'x² + C' },
        { q: '∫₀¹ x dx = ?', a: '0.5' },
        { q: '∫ cos x dx = ?', a: 'sin x + C' },
      ]
    },
    trigonometry: {
      topics: ['Тригонометрические функции и их свойства', 'Периодические функции', 'Графики тригонометрических функций', 'Тригонометрические подстановки'],
      formulas: [
        { name: 'Период sin и cos', formula: 'T = 2\\pi' },
        { name: 'Период tan и cot', formula: 'T = \\pi' },
        { name: 'Формула суммы углов', formula: '\\sin(\\alpha + \\beta) = \\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta' },
        { name: 'Формула половинного угла', formula: '\\sin^2\\frac{x}{2} = \\frac{1 - \\cos x}{2}' },
        { name: 'Преобразование суммы в произведение', formula: '\\sin a + \\sin b = 2\\sin\\frac{a+b}{2}\\cos\\frac{a-b}{2}' },
      ],
      notes: 'Тригонометрические функции являются периодическими. Максимальное значение sin и cos равно 1, минимальное — -1.',
      problems: [
        { q: 'Период функции y = sin(2x)?', a: 'T = π' },
        { q: 'sin(π/6 + π/6) = ?', a: 'sin(π/3) = √3/2' },
      ]
    },
    geometry_subj: {
      topics: ['Координаты в пространстве', 'Вектора в пространстве', 'Уравнение плоскости', 'Расстояние от точки до плоскости', 'Сферическая геометрия'],
      formulas: [
        { name: 'Уравнение плоскости', formula: 'Ax + By + Cz + D = 0' },
        { name: 'Расстояние до плоскости', formula: 'd = \\frac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2+B^2+C^2}}' },
        { name: 'Уравнение сферы', formula: '(x-a)^2 + (y-b)^2 + (z-c)^2 = R^2' },
        { name: 'Смешанное произведение', formula: '[\\vec{a}, \\vec{b}, \\vec{c}] = \\begin{vmatrix} a_1 & a_2 & a_3 \\\\ b_1 & b_2 & b_3 \\\\ c_1 & c_2 & c_3 \\end{vmatrix}' },
      ],
      notes: 'В трёхмерном пространстве добавляется третья координата z. Нормальный вектор плоскости (A, B, C) перпендикулярен ей.',
      problems: [
        { q: 'Расстояние от (1,2,3) до плоскости x+y+z=0?', a: '√(1²+1²+1²) = √3 ≈ 1.73' },
      ]
    },
    arithmetic: {
      topics: ['Теория чисел', 'Комплексные числа', 'Числовые ряды', 'Предел последовательности'],
      formulas: [
        { name: 'Мнимая единица', formula: 'i = \\sqrt{-1}, \\quad i^2 = -1' },
        { name: 'Комплексное число', formula: 'z = a + bi' },
        { name: 'Модуль комплексного числа', formula: '|z| = \\sqrt{a^2 + b^2}' },
        { name: 'Формула Эйлера', formula: 'e^{i\\varphi} = \\cos\\varphi + i\\sin\\varphi' },
      ],
      notes: 'Комплексные числа расширяют множество действительных. Действия с ними аналогичны обычным, но i² = -1.',
      problems: [
        { q: '(2+3i) + (1-i) = ?', a: '3 + 2i' },
        { q: '|3 + 4i| = ?', a: '5' },
      ]
    },
    functions: {
      topics: ['Интеграл и площадь', 'Дифференциальные уравнения', 'Предел функции', 'Непрерывность функции', 'Исследование функции через производную'],
      formulas: [
        { name: 'Первый замечательный предел', formula: '\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1' },
        { name: 'Второй замечательный предел', formula: '\\lim_{x \\to \\infty} \\left(1 + \\frac{1}{x}\\right)^x = e' },
        { name: 'Правило Лопиталя', formula: "\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f'(x)}{g'(x)}" },
        { name: 'Условие экстремума', formula: "f'(x_0) = 0 \\text{ и знак } f' \\text{ меняется}" },
      ],
      notes: 'Предел функции — значение, к которому стремится функция при x→a. Правило Лопиталя применяется при неопределённостях 0/0, ∞/∞.',
      problems: [
        { q: 'lim(x→0) sin(x)/x = ?', a: '1' },
        { q: 'Найдите экстремум f(x) = x² - 4x + 3', a: 'Минимум при x=2, f(2)=-1' },
      ]
    },
  },
};

const SUBJECT_ICONS: Record<string, any> = {
  algebra: Calculator,
  geometry_subj: Triangle,
  trigonometry: FlaskConical,
  arithmetic: Hash,
  functions: TrendingUp,
};

const SUBJECT_COLORS: Record<string, string> = {
  algebra: 'from-blue-500 to-cyan-500',
  geometry_subj: 'from-purple-500 to-pink-500',
  trigonometry: 'from-green-500 to-emerald-500',
  arithmetic: 'from-orange-500 to-amber-500',
  functions: 'from-rose-500 to-red-500',
};

type Tab = 'formulas' | 'notes' | 'problems';

export default function Grades() {
  const { language } = useAppStore();
  const t = translations[language];
  const [selectedGrade, setSelectedGrade] = useState<number>(9);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('formulas');
  const [solvedProblems, setSolvedProblems] = useState<Record<string, string>>({});
  const completeMutation = useCompleteTask();
  const { data: user } = useGetMe({ query: { retry: false } });

  const subjects = ['algebra', 'geometry_subj', 'trigonometry', 'arithmetic', 'functions'];
  const gradeCurriculum = CURRICULUM[selectedGrade] || CURRICULUM[9];
  const subjectData = selectedSubject ? gradeCurriculum[selectedSubject] : null;

  const handleCompleteTask = async (topicId: string) => {
    if (!user) return;
    try {
      await completeMutation.mutateAsync({ data: { taskType: 'problem', topicId, xpReward: 10 } });
    } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
      <div className="text-center mb-8 sm:mb-12">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-3">{t.selectGrade}</h1>
        <p className="text-muted-foreground text-sm sm:text-base">{t.selectSubject}</p>
      </div>

      {/* Grade Selector */}
      <div className="flex flex-wrap justify-center gap-2 mb-8 sm:mb-12">
        {[1,2,3,4,5,6,7,8,9,10,11].map(g => (
          <button key={g} onClick={() => { setSelectedGrade(g); setSelectedSubject(null); }}
            className={`w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg transition-all ${selectedGrade === g ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110' : 'glass-card text-muted-foreground hover:text-white hover:bg-white/10'}`}>
            {g}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {!selectedSubject ? (
          <motion.div key="subjects" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {subjects.map((sub) => {
              const Icon = SUBJECT_ICONS[sub] || BookOpen;
              const color = SUBJECT_COLORS[sub] || 'from-blue-500 to-cyan-500';
              const data = gradeCurriculum[sub];
              return (
                <button key={sub} onClick={() => { setSelectedSubject(sub); setActiveTab('formulas'); }}
                  className="glass-card p-5 sm:p-6 rounded-3xl group hover:-translate-y-1 transition-all duration-300 text-left w-full">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                    <Icon className="text-white" size={22} />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2">{t[sub as keyof typeof t] || sub}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mb-4">{data?.topics?.slice(0,3).join(', ')}{data?.topics?.length > 3 ? '...' : ''}</p>
                  <div className="flex items-center text-xs text-accent font-medium">
                    {t.topics} ({data?.topics?.length || 0}) <ChevronRight size={14} className="ml-1" />
                  </div>
                </button>
              );
            })}
          </motion.div>
        ) : (
          <motion.div key={`${selectedGrade}-${selectedSubject}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <button onClick={() => setSelectedSubject(null)} className="mb-6 text-sm text-muted-foreground hover:text-white transition-colors flex items-center gap-1">
              <ChevronLeft size={16} /> {t.backToSubjects}
            </button>

            <div className="flex items-center gap-3 mb-6">
              {(() => { const Icon = SUBJECT_ICONS[selectedSubject] || BookOpen; const color = SUBJECT_COLORS[selectedSubject] || 'from-blue-500 to-cyan-500';
                return <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}><Icon className="text-white" size={20} /></div>; })()}
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white">{t[selectedSubject as keyof typeof t] || selectedSubject} — {selectedGrade} {language === 'kz' ? 'сынып' : language === 'en' ? 'grade' : 'класс'}</h2>
                <p className="text-xs text-muted-foreground">{subjectData?.topics?.length} {language === 'kz' ? 'тақырып' : language === 'en' ? 'topics' : 'тем'}</p>
              </div>
            </div>

            {/* Topics list */}
            <div className="mb-6">
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">{t.topics}</h3>
              <div className="flex flex-wrap gap-2">
                {subjectData?.topics?.map((topic, i) => (
                  <span key={i} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white">{topic}</span>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-white/10 pb-0 overflow-x-auto">
              {(['formulas', 'notes', 'problems'] as Tab[]).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2.5 text-sm font-medium rounded-t-xl whitespace-nowrap transition-all ${activeTab === tab ? 'bg-primary/20 border border-primary/30 border-b-0 text-white' : 'text-muted-foreground hover:text-white'}`}>
                  {t[tab === 'formulas' ? 'formulas_tab' : tab as keyof typeof t] || tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="glass-card rounded-3xl p-5 sm:p-8">
              {activeTab === 'formulas' && (
                <div className="space-y-4">
                  {subjectData?.formulas && subjectData.formulas.length > 0 ? subjectData.formulas.map((f, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-black/30 border border-white/10">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">{f.name}</p>
                      <div className="flex justify-center py-2 overflow-x-auto">
                        <MathText math={f.formula} block />
                      </div>
                    </div>
                  )) : <p className="text-muted-foreground text-center py-8">{language === 'kz' ? 'Бұл тақырып бойынша формулалар жоқ.' : language === 'en' ? 'No formulas for this topic yet.' : 'Формулы для этой темы пока не добавлены.'}</p>}
                </div>
              )}
              {activeTab === 'notes' && (
                <div className="prose prose-invert max-w-none">
                  <p className="text-white/80 leading-relaxed whitespace-pre-line text-sm sm:text-base">{subjectData?.notes}</p>
                </div>
              )}
              {activeTab === 'problems' && (
                <div className="space-y-4">
                  {subjectData?.problems && subjectData.problems.length > 0 ? subjectData.problems.map((prob, i) => {
                    const key = `${selectedGrade}-${selectedSubject}-${i}`;
                    return (
                      <div key={i} className="p-4 rounded-2xl bg-black/30 border border-white/10">
                        <p className="text-white font-medium mb-3 text-sm sm:text-base">
                          <span className="text-muted-foreground mr-2">{i + 1}.</span>{prob.q}
                        </p>
                        {solvedProblems[key] ? (
                          <div className="mt-2 p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium">
                            ✓ {language === 'kz' ? 'Жауап' : language === 'en' ? 'Answer' : 'Ответ'}: {prob.a}
                          </div>
                        ) : (
                          <button onClick={() => { setSolvedProblems(prev => ({ ...prev, [key]: prob.a })); handleCompleteTask(`${selectedGrade}-${selectedSubject}`); }}
                            className="px-4 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm hover:bg-primary/20 transition-colors">
                            {language === 'kz' ? 'Жауапты көру' : language === 'en' ? 'Show Answer' : 'Показать ответ'}
                          </button>
                        )}
                      </div>
                    );
                  }) : <p className="text-muted-foreground text-center py-8">{language === 'kz' ? 'Есептер жоқ.' : language === 'en' ? 'No problems yet.' : 'Задачи пока не добавлены.'}</p>}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
