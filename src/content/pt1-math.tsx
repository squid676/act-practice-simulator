import type { FigureSpec, Question } from '../types';
import { item } from './build';
import { Axes, BarChart, FnPath, Line, Plane, Poly, RightMark, Svg, T, makePlane } from '../figures/kit';

/*
 * Practice Test 1 — Mathematics. 45 original items, four choices each, built to the enhanced ACT math
 * blueprint: 41 scored + 4 field-test positions. Scored items: Number & Quantity 5, Algebra 8, Functions 8,
 * Geometry 7, Statistics & Probability 5 (Preparing for Higher Math = 33), Integrating Essential Skills 8,
 * Modeling 10 (crosscutting).
 */

const triangle9_12: FigureSpec = {
  alt: 'Right triangle with legs of length 9 and 12 and hypotenuse labeled x.',
  width: 230,
  render: () => (
    <Svg w={200} h={150} pad={18}>
      <Poly pts={[[20, 140], [20, 32], [164, 140]]} />
      <RightMark v={[20, 140]} p1={[20, 32]} p2={[164, 140]} />
      <T x={8} y={86} i={false}>9</T>
      <T x={92} y={154} i={false}>12</T>
      <T x={102} y={76}>x</T>
    </Svg>
  ),
};

const triangleTheta: FigureSpec = {
  alt: 'Right triangle ABC with the right angle at C. Side AC is 12, side BC is 5, hypotenuse AB is 13, and angle theta is at vertex A.',
  width: 250,
  render: () => (
    <Svg w={220} h={120} pad={18}>
      <Poly pts={[[10, 110], [190, 110], [190, 35]]} />
      <RightMark v={[190, 110]} p1={[10, 110]} p2={[190, 35]} />
      <path d="M 38 110 A 28 28 0 0 0 35.9 99.6" strokeWidth={1} />
      <T x={50} y={102} size={12}>θ</T>
      <T x={0} y={116}>A</T>
      <T x={202} y={116}>C</T>
      <T x={202} y={30}>B</T>
      <T x={100} y={124} i={false}>12</T>
      <T x={202} y={73} i={false}>5</T>
      <T x={92} y={62} i={false}>13</T>
    </Svg>
  ),
};

const booksChart: FigureSpec = {
  alt: 'Bar graph of number of students by number of books read: 0 books, 3 students; 1 book, 7; 2 books, 9; 3 books, 6; 4 books, 5.',
  width: 380,
  render: () => (
    <BarChart w={380} h={230} cats={['0', '1', '2', '3', '4']} values={[[3], [7], [9], [6], [5]]} yr={[0, 10]} ystep={2}
      xlabel="Number of books read" ylabel="Number of students" />
  ),
};

const P30: Plane = makePlane(-3, 5, -2, 5, 26);
const parabola: FigureSpec = {
  alt: 'Graph of a downward-opening parabola on a coordinate grid with vertex at (1, 4), crossing the x-axis at x = -1 and x = 3.',
  width: 260,
  render: () => (
    <Svg w={P30.w} h={P30.h} pad={16}>
      <Axes P={P30} xmin={-3} xmax={5} ymin={-2} ymax={5} grid />
      <FnPath P={P30} f={(x) => -((x - 1) ** 2) + 4} from={-1.45} to={3.45} />
    </Svg>
  ),
};

const parallelLines: FigureSpec = {
  alt: 'Two horizontal parallel lines l (top) and m (bottom) cut by a transversal. Between the lines, the angle left of the transversal at line l is labeled (3x + 10) degrees, and the angle right of the transversal at line m is labeled (5x - 30) degrees.',
  width: 300,
  render: () => (
    <Svg w={300} h={180} pad={10}>
      <Line a={[10, 50]} b={[280, 50]} />
      <Line a={[10, 130]} b={[280, 130]} />
      <Line a={[90, 170]} b={[230, 10]} />
      <T x={292} y={50}>ℓ</T>
      <T x={292} y={130}>m</T>
      <T x={170} y={66} anchor="end" i={false} size={12}>(3x + 10)°</T>
      <T x={149} y={116} anchor="start" i={false} size={12}>(5x − 30)°</T>
    </Svg>
  ),
};

const sector: FigureSpec = {
  alt: 'Circle with center O and radius 6. Radii OA and OB form a 120 degree central angle. The region between chord AB and the arc from A to B is shaded.',
  width: 200,
  render: () => (
    <Svg w={200} h={200} pad={6}>
      <circle cx={100} cy={100} r={80} />
      <path d="M180,100 A80,80 0 0 0 60,30.72 Z" fill="#D5D8DC" />
      <Line a={[100, 100]} b={[180, 100]} />
      <Line a={[100, 100]} b={[60, 30.72]} />
      <circle cx={100} cy={100} r={2.6} fill="#000" stroke="none" />
      <T x={92} y={114}>O</T>
      <T x={186} y={104}>A</T>
      <T x={48} y={26}>B</T>
      <T x={140} y={114} i={false}>6</T>
      <T x={104} y={92} i={false} size={12}>120°</T>
    </Svg>
  ),
};

const id = (n: number) => `p1m-${String(n).padStart(2, '0')}`;

/* Ordered by increasing difficulty, as on the enhanced ACT (Design Framework, Table 2.2). */
export const PT1_MATH: Question[] = [
  item(id(1), 'Integrating Essential Skills',
    'Notebooks at a school store cost \\$2.40 each. During a sale, every purchase is discounted 15%. How much does a student pay for 5 notebooks during the sale?',
    ['\\$9.60', '\\$10.20', '\\$10.80', '\\$11.64'], 'B',
    'Before the discount, 5 notebooks cost $5(2.40) = 12.00$ dollars. A 15% discount leaves 85% of the price: $0.85(12.00) = 10.20$. The student pays **\\$10.20**.',
    { skill: 'Percents', modeling: true }),
  item(id(2), 'Integrating Essential Skills',
    'If $\\dfrac{2}{3}x - 5 = 7$, what is the value of $x$ ?',
    ['3', '8', '18', '27'], 'C',
    'Add 5 to both sides: $\\dfrac{2}{3}x = 12$. Multiply both sides by $\\dfrac{3}{2}$: $x = 18$. Choice B results from multiplying 12 by $\\dfrac{2}{3}$ instead of by $\\dfrac{3}{2}$.',
    { skill: 'Linear equations' }),
  item(id(3), 'Integrating Essential Skills',
    'Marisol’s first four quiz scores were 84, 91, 77, and 88. What score does she need on her fifth quiz so that the average of all five scores is exactly 86 ?',
    ['82', '86', '88', '90'], 'D',
    'An average of 86 over 5 quizzes requires a total of $5(86) = 430$ points. Her first four scores total $84 + 91 + 77 + 88 = 340$, so she needs $430 - 340 = 90$.',
    { skill: 'Mean', modeling: true }),
  item(id(4), 'Algebra',
    'What is the value of $2a^2 - 3ab$ when $a = -2$ and $b = 3$ ?',
    ['$-26$', '$-10$', '$26$', '$34$'], 'C',
    'Substitute: $2(-2)^2 - 3(-2)(3) = 2(4) - (-18) = 8 + 18 = 26$. Choice B results from treating $-3ab$ as $-18$ instead of $+18$.',
    { skill: 'Expressions' }),
  item(id(5), 'Integrating Essential Skills',
    'A rectangle has a perimeter of 46 centimeters and a length of 15 centimeters. What is the area of the rectangle, in square centimeters?',
    ['64', '92', '98', '120'], 'D',
    'The perimeter is $2\\ell + 2w = 46$, so $30 + 2w = 46$ and $w = 8$. The area is $15 \\times 8 = 120$ square centimeters.',
    { skill: 'Area and perimeter' }),
  item(id(6), 'Statistics & Probability',
    'A bag contains 4 red marbles, 6 blue marbles, and 5 green marbles. One marble is chosen at random. What is the probability that the marble is **not** blue?',
    ['$\\dfrac{2}{5}$', '$\\dfrac{1}{2}$', '$\\dfrac{3}{5}$', '$\\dfrac{2}{3}$'], 'C',
    'There are $4 + 6 + 5 = 15$ marbles, and $4 + 5 = 9$ of them are not blue. The probability is $\\dfrac{9}{15} = \\dfrac{3}{5}$.',
    { skill: 'Probability' }),
  item(id(7), 'Integrating Essential Skills',
    'A bread recipe uses flour and sugar in a ratio of 3 cups of flour to 2 cups of sugar. How many cups of sugar are needed if 7.5 cups of flour are used?',
    ['5', '5.5', '6', '11.25'], 'A',
    'Set up the proportion $\\dfrac{3}{2} = \\dfrac{7.5}{s}$. Cross-multiplying gives $3s = 15$, so $s = 5$ cups. Choice D comes from inverting the ratio.',
    { skill: 'Ratios and proportions', modeling: true }),
  item(id(8), 'Algebra',
    'In the standard $(x,y)$ coordinate plane, what is the slope of the line that passes through $(-2,5)$ and $(4,-7)$ ?',
    ['$-2$', '$-\\dfrac{1}{2}$', '$\\dfrac{1}{2}$', '$2$'], 'A',
    'Slope $= \\dfrac{-7 - 5}{4 - (-2)} = \\dfrac{-12}{6} = -2$.',
    { skill: 'Slope' }),
  item(id(9), 'Algebra',
    'Which of the following is a factored form of $x^2 - 5x - 14$ ?',
    ['$(x - 7)(x + 2)$', '$(x + 7)(x - 2)$', '$(x - 14)(x + 1)$', '$(x - 7)(x - 2)$'], 'A',
    'You need two numbers whose product is $-14$ and whose sum is $-5$: $-7$ and $2$. So $x^2 - 5x - 14 = (x - 7)(x + 2)$. Check by expanding: $x^2 + 2x - 7x - 14$.',
    { skill: 'Factoring' }),
  item(id(10), 'Functions',
    'If $f(x) = 3x^2 - 4x + 1$, what is the value of $f(-2)$ ?',
    ['5', '13', '21', '29'], 'C',
    '$f(-2) = 3(-2)^2 - 4(-2) + 1 = 12 + 8 + 1 = 21$.',
    { skill: 'Evaluating functions' }),
  item(id(11), 'Algebra',
    'A phone plan costs \\$25 per month plus \\$0.10 for each text message sent. Which of the following expressions gives the cost, in dollars, of one month of the plan when $t$ text messages are sent?',
    ['$0.10 + 25t$', '$25.10t$', '$2.5t$', '$25 + 0.10t$'], 'D',
    'The \\$25 is a fixed monthly charge, and each of the $t$ texts adds \\$0.10, for a total of $25 + 0.10t$ dollars.',
    { skill: 'Linear models', modeling: true }),
  item(id(12), 'Number & Quantity',
    'What is the value of $16^{3/4}$ ?',
    ['6', '8', '12', '64'], 'B',
    'A rational exponent $\\tfrac{3}{4}$ means the fourth root, cubed: $16^{1/4} = 2$, and $2^3 = 8$. Choice C multiplies 16 by $\\tfrac{3}{4}$, and choice D is $16^{3/2}$.',
    { skill: 'Rational exponents' }),
  item(id(13), 'Geometry',
    'What is the midpoint of the segment with endpoints $(-3,8)$ and $(7,-2)$ in the standard $(x,y)$ coordinate plane?',
    ['$(2,3)$', '$(5,-5)$', '$(4,6)$', '$(-5,5)$'], 'A',
    'Average the coordinates: $\\left(\\dfrac{-3 + 7}{2}, \\dfrac{8 + (-2)}{2}\\right) = (2,3)$.',
    { skill: 'Coordinate geometry' }),
  item(id(14), 'Geometry',
    'In the right triangle shown below, the legs have lengths 9 and 12. What is the value of $x$ ?',
    ['13', '15', '17', '21'], 'B',
    'By the Pythagorean theorem, $x^2 = 9^2 + 12^2 = 81 + 144 = 225$, so $x = 15$. (This is a 3-4-5 triangle scaled by 3.)',
    { figure: triangle9_12, skill: 'Right triangles' }),
  item(id(15), 'Algebra',
    'Which of the following is the solution set of $-3x + 4 > 19$ ?',
    ['$x > -5$', '$x > 5$', '$x < 5$', '$x < -5$'], 'D',
    'Subtract 4: $-3x > 15$. Dividing both sides by $-3$ reverses the inequality: $x < -5$.',
    { skill: 'Inequalities' }),
  item(id(16), 'Algebra',
    'If $2x + y = 11$ and $x - y = 1$, what is the value of $x + y$ ?',
    ['5', '6', '7', '8'], 'C',
    'Adding the equations eliminates $y$: $3x = 12$, so $x = 4$. Then $4 - y = 1$ gives $y = 3$, and $x + y = 7$.',
    { skill: 'Systems of equations' }),
  item(id(17), 'Number & Quantity',
    'In the standard $(x,y)$ coordinate plane, vector $\\mathbf{u} = \\langle 3, -2 \\rangle$ and vector $\\mathbf{v} = \\langle -5, 6 \\rangle$. What is $2\\mathbf{u} + \\mathbf{v}$ ?',
    ['$\\langle -2, 4 \\rangle$', '$\\langle 1, 2 \\rangle$', '$\\langle 1, -10 \\rangle$', '$\\langle -4, 8 \\rangle$'], 'B',
    'Multiply each component of $\\mathbf{u}$ by 2: $2\\mathbf{u} = \\langle 6, -4 \\rangle$. Then add components: $\\langle 6 + (-5), -4 + 6 \\rangle = \\langle 1, 2 \\rangle$. Choice A is $\\mathbf{u} + \\mathbf{v}$, and choice D is $2(\\mathbf{u} + \\mathbf{v})$.',
    { skill: 'Vectors' }),
  item(id(18), 'Functions',
    'Given $g(x) = 2x - 3$ and $h(x) = x^2 + 1$, what is the value of $g\\big(h(2)\\big)$ ?',
    ['2', '5', '7', '10'], 'C',
    'First $h(2) = 2^2 + 1 = 5$. Then $g(5) = 2(5) - 3 = 7$.',
    { skill: 'Composition' }),
  item(id(19), 'Functions',
    'The table below shows the total cost of renting a car for different numbers of days. The total cost is a linear function of the number of days.',
    ['\\$205', '\\$235', '\\$265', '\\$385'], 'B',
    'Each additional day adds \\$30, and $55 - 30 = 25$, so the cost is $25 + 30d$ dollars. For 7 days: $25 + 30(7) = 235$.',
    { table: { headers: ['Number of days', 'Total cost'], rows: [['1', '\\$55'], ['2', '\\$85'], ['3', '\\$115'], ['4', '\\$145']], align: ['center', 'center'] },
      stemAfter: 'At this rate, what is the total cost of renting the car for 7 days?', skill: 'Linear functions', modeling: true }),
  item(id(20), 'Statistics & Probability',
    'Two fair six-sided dice, each numbered 1 through 6, are rolled. What is the probability that the sum of the two numbers rolled is 7 ?',
    ['$\\dfrac{1}{12}$', '$\\dfrac{5}{36}$', '$\\dfrac{1}{6}$', '$\\dfrac{7}{36}$'], 'C',
    'Of the 36 equally likely outcomes, six give a sum of 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). The probability is $\\dfrac{6}{36} = \\dfrac{1}{6}$.',
    { skill: 'Probability' }),
  item(id(21), 'Number & Quantity',
    'What is the value of $\\dfrac{(6 \\times 10^{5})(4 \\times 10^{-2})}{8 \\times 10^{-3}}$ ?',
    ['$3 \\times 10^{0}$', '$3 \\times 10^{4}$', '$3 \\times 10^{6}$', '$3 \\times 10^{10}$'], 'C',
    'The numerator is $24 \\times 10^{5 + (-2)} = 24 \\times 10^{3}$. Dividing, $\\dfrac{24}{8} = 3$ and $10^{3 - (-3)} = 10^{6}$, so the value is $3 \\times 10^{6}$. Choice A comes from subtracting the exponents as $3 - 3$.',
    { skill: 'Scientific notation' }),
  item(id(22), 'Geometry',
    'In right triangle $ABC$ shown below, what is $\\cos\\theta$ ?',
    ['$\\dfrac{5}{12}$', '$\\dfrac{5}{13}$', '$\\dfrac{12}{13}$', '$\\dfrac{13}{12}$'], 'C',
    'Cosine is adjacent over hypotenuse. The side adjacent to $\\theta$ is $AC = 12$ and the hypotenuse is $AB = 13$, so $\\cos\\theta = \\dfrac{12}{13}$. Choice B is $\\sin\\theta$.',
    { figure: triangleTheta, skill: 'Right-triangle trigonometry' }),
  item(id(23), 'Integrating Essential Skills',
    'The price of a jacket increased from \\$80 to \\$92. By what percent did the price increase?',
    ['11.5%', '12%', '13%', '15%'], 'D',
    'The increase is $92 - 80 = 12$ dollars. As a percent of the original price: $\\dfrac{12}{80} = 0.15$, or 15%. Choice C divides by the new price instead.',
    { skill: 'Percent change', modeling: true }),
  item(id(24), 'Integrating Essential Skills',
    'A circle has an area of $49\\pi$ square inches. What is the circumference of the circle, in inches?',
    ['$7\\pi$', '$10.5\\pi$', '$12\\pi$', '$14\\pi$'], 'D',
    'From $\\pi r^2 = 49\\pi$, $r = 7$. The circumference is $2\\pi r = 14\\pi$.',
    { skill: 'Circles' }),
  item(id(25), 'Statistics & Probability',
    'The bar graph below shows how many books each of the 30 students in a class read over the summer.',
    ['1.9', '2.0', '2.1', '2.5'], 'C',
    'Total books $= 0(3) + 1(7) + 2(9) + 3(6) + 4(5) = 0 + 7 + 18 + 18 + 20 = 63$. The mean is $\\dfrac{63}{30} = 2.1$.',
    { figure: booksChart, stemAfter: 'What is the mean number of books read per student?', skill: 'Mean from a graph', modeling: true }),
  item(id(26), 'Number & Quantity',
    'Which of the following expressions is equivalent to $(2x^3y)^2 \\cdot 3xy^4$ ?',
    ['$6x^7y^6$', '$7x^7y^6$', '$12x^6y^8$', '$12x^7y^6$'], 'D',
    '$(2x^3y)^2 = 4x^6y^2$. Multiplying by $3xy^4$ gives $12x^{6+1}y^{2+4} = 12x^7y^6$.',
    { skill: 'Exponents' }),
  item(id(27), 'Functions',
    'The graph of the function $y = f(x)$ is shown in the standard $(x,y)$ coordinate plane below.',
    ['$-1$ and $3$', '$1$ and $4$', '$-3$ and $1$', '$0$ and $3$'], 'A',
    'The zeros of a function are the $x$-values where the graph crosses the $x$-axis. The parabola meets the $x$-axis at $x = -1$ and $x = 3$. (It is the graph of $y = -(x - 1)^2 + 4$.)',
    { figure: parabola, stemAfter: 'What are the zeros of $f$ ?', skill: 'Graphs of functions' }),
  item(id(28), 'Statistics & Probability',
    'Each of the 20 values in a data set is increased by 5. Which of the following statements about the mean and the standard deviation of the new data set is true?',
    ['The mean and the standard deviation both increase by 5.', 'The mean increases by 5, and the standard deviation does not change.', 'The mean does not change, and the standard deviation increases by 5.', 'Neither the mean nor the standard deviation changes.'], 'B',
    'Adding 5 to every value shifts the whole data set up by 5, so the mean increases by 5. Every value moves the same amount, so the distances from the mean, and therefore the standard deviation, stay the same.',
    { skill: 'Measures of center and spread' }),
  item(id(29), 'Geometry',
    'Which of the following is an equation of the line that passes through $(4,-1)$ and is perpendicular to the line $y = \\tfrac{2}{3}x + 1$ ?',
    ['$y = -\\tfrac{3}{2}x + 5$', '$y = -\\tfrac{3}{2}x - 7$', '$y = \\tfrac{2}{3}x - \\tfrac{11}{3}$', '$y = \\tfrac{3}{2}x - 7$'], 'A',
    'A perpendicular line has slope $-\\tfrac{3}{2}$ (the negative reciprocal of $\\tfrac{2}{3}$). Using $(4,-1)$: $-1 = -\\tfrac{3}{2}(4) + b$, so $b = 5$.',
    { skill: 'Perpendicular lines' }),
  item(id(30), 'Algebra',
    'What are the solutions of $x^2 - 6x + 2 = 0$ ?',
    ['$3 \\pm \\sqrt{7}$', '$-3 \\pm \\sqrt{7}$', '$3 \\pm \\sqrt{11}$', '$6 \\pm \\sqrt{7}$'], 'A',
    'By the quadratic formula, $x = \\dfrac{6 \\pm \\sqrt{36 - 8}}{2} = \\dfrac{6 \\pm 2\\sqrt{7}}{2} = 3 \\pm \\sqrt{7}$.',
    { skill: 'Quadratic equations' }),
  item(id(31), 'Geometry',
    'In the figure below, lines $\\ell$ and $m$ are parallel and are cut by a transversal. What is the measure of the angle labeled $(3x + 10)^\\circ$ ?',
    ['$20^\\circ$', '$70^\\circ$', '$110^\\circ$', '$140^\\circ$'], 'B',
    'The two labeled angles are alternate interior angles, so they are equal: $3x + 10 = 5x - 30$, which gives $x = 20$. The angle measures $3(20) + 10 = 70^\\circ$. Choice A is the value of $x$, not the angle.',
    { figure: parallelLines, skill: 'Parallel lines and angles' }),
  item(id(32), 'Geometry',
    'At the same time of day, a 6-foot-tall person casts a 4-foot shadow and a tree casts a 22-foot shadow. What is the height of the tree, in feet?',
    ['14.7', '24', '33', '36'], 'C',
    'The sun’s rays form similar triangles, so $\\dfrac{6}{4} = \\dfrac{h}{22}$. Then $h = \\dfrac{6 \\cdot 22}{4} = 33$ feet.',
    { skill: 'Similar triangles', modeling: true }),
  item(id(33), 'Functions',
    'A culture starts with 2,000 bacteria, and the number of bacteria doubles every 3 hours. How many bacteria are in the culture after 12 hours?',
    ['8,000', '16,000', '24,000', '32,000'], 'D',
    'Twelve hours contains $12 \\div 3 = 4$ doubling periods: $2{,}000 \\cdot 2^4 = 2{,}000 \\cdot 16 = 32{,}000$.',
    { skill: 'Exponential growth', modeling: true }),
  item(id(34), 'Statistics & Probability',
    'A club with 8 members will choose 3 members to form a planning committee. The order in which members are chosen does not matter. How many different committees are possible?',
    ['24', '56', '336', '512'], 'B',
    'This is a combination: $\\binom{8}{3} = \\dfrac{8 \\cdot 7 \\cdot 6}{3 \\cdot 2 \\cdot 1} = 56$. Choice C (336) counts ordered selections.',
    { skill: 'Counting' }),
  item(id(35), 'Number & Quantity',
    'For $i = \\sqrt{-1}$, which of the following is equal to $(3 + 2i)(1 - 4i)$ ?',
    ['$-5 - 10i$', '$3 - 8i$', '$11 + 14i$', '$11 - 10i$'], 'D',
    'Expand: $3 - 12i + 2i - 8i^2$. Since $i^2 = -1$, $-8i^2 = 8$, so the product is $11 - 10i$.',
    { skill: 'Complex numbers' }),
  item(id(36), 'Functions',
    'What is the domain of $f(x) = \\dfrac{\\sqrt{x - 4}}{x - 9}$ ?',
    ['$x \\ge 4$ and $x \\ne 9$', '$x \\ge 4$', '$x > 4$', 'All real numbers except 9'], 'A',
    'The square root requires $x - 4 \\ge 0$, so $x \\ge 4$. The denominator cannot be 0, so $x \\ne 9$.',
    { skill: 'Domain' }),
  item(id(37), 'Functions',
    'If $\\sin\\theta = \\dfrac{3}{5}$ and $\\dfrac{\\pi}{2} < \\theta < \\pi$, what is the value of $\\tan\\theta$ ?',
    ['$-\\dfrac{4}{3}$', '$-\\dfrac{3}{4}$', '$\\dfrac{3}{4}$', '$\\dfrac{4}{3}$'], 'B',
    'Since $\\sin^2\\theta + \\cos^2\\theta = 1$, $\\cos\\theta = \\pm\\dfrac{4}{5}$. In Quadrant II cosine is negative, so $\\cos\\theta = -\\dfrac{4}{5}$ and $\\tan\\theta = \\dfrac{3/5}{-4/5} = -\\dfrac{3}{4}$.',
    { skill: 'Trigonometric functions' }),
  item(id(38), 'Geometry',
    'The equation $x^2 + y^2 - 6x + 4y - 12 = 0$ represents a circle in the standard $(x,y)$ coordinate plane. What are the center and radius of the circle?',
    ['Center $(3,-2)$, radius 5', 'Center $(-3,2)$, radius 5', 'Center $(3,-2)$, radius 25', 'Center $(-3,2)$, radius $\\sqrt{12}$'], 'A',
    'Complete the square: $(x^2 - 6x + 9) + (y^2 + 4y + 4) = 12 + 9 + 4$, so $(x - 3)^2 + (y + 2)^2 = 25$. The center is $(3,-2)$ and the radius is $\\sqrt{25} = 5$.',
    { skill: 'Circles in the coordinate plane' }),
  item(id(39), 'Statistics & Probability',
    'Which of the following data sets has the greatest standard deviation?',
    ['$\\{10, 10, 10, 10\\}$', '$\\{8, 9, 11, 12\\}$', '$\\{5, 10, 10, 15\\}$', '$\\{2, 6, 14, 18\\}$'], 'D',
    'All four sets have a mean of 10. Standard deviation measures how far values typically are from the mean. The values in $\\{2, 6, 14, 18\\}$ are 4 to 8 units from 10, farther than in any other set. Set A has a standard deviation of 0.',
    { skill: 'Standard deviation' }),
  item(id(40), 'Functions',
    'What is the period of the function $y = 3\\sin(4x) + 1$ ?',
    ['$\\dfrac{\\pi}{4}$', '$\\dfrac{\\pi}{2}$', '$2\\pi$', '$8\\pi$'], 'B',
    'The period of $\\sin(bx)$ is $\\dfrac{2\\pi}{b}$. Here $b = 4$, so the period is $\\dfrac{2\\pi}{4} = \\dfrac{\\pi}{2}$. The 3 changes the amplitude and the $+1$ shifts the graph up; neither affects the period.',
    { skill: 'Periodic functions' }),
  item(id(41), 'Integrating Essential Skills',
    'A rectangular aquarium has an inside base that measures 30 inches by 12 inches. When a solid metal cube is placed in the aquarium so that it is completely underwater, the water level rises by 0.6 inch. What is the edge length of the cube, in inches?',
    ['3', '6', '7.2', '18'], 'B',
    'The cube displaces a volume of water equal to its own volume: $30 \\times 12 \\times 0.6 = 216$ cubic inches. A cube with volume 216 has edge length $\\sqrt[3]{216} = 6$ inches. Choices C and D multiply only one base dimension by 0.6.',
    { skill: 'Volume', modeling: true }),
  item(id(42), 'Geometry',
    'In the circle below, center $O$ has a radius of 6 units, and $\\angle AOB$ measures $120^\\circ$. What is the area, in square units, of the shaded region bounded by chord $\\overline{AB}$ and the arc from $A$ to $B$ ?',
    ['$12\\pi - 9\\sqrt{3}$', '$12\\pi - 18\\sqrt{3}$', '$12\\pi - 9$', '$36\\pi - 9\\sqrt{3}$'], 'A',
    'The sector $AOB$ is $\\dfrac{120}{360} = \\dfrac{1}{3}$ of the circle, so its area is $\\dfrac{1}{3}\\pi(6)^2 = 12\\pi$. Triangle $AOB$ has area $\\dfrac{1}{2}(6)(6)\\sin 120^\\circ = 18 \\cdot \\dfrac{\\sqrt{3}}{2} = 9\\sqrt{3}$. The shaded segment is the sector minus the triangle: $12\\pi - 9\\sqrt{3}$. Choice B omits the $\\tfrac{1}{2}$ in the triangle area, and choice D subtracts from the whole circle.',
    { figure: sector, skill: 'Area of a circular segment' }),
  item(id(43), 'Functions',
    'If $f(x) = \\dfrac{2x + 3}{5}$, which of the following is $f^{-1}(x)$ ?',
    ['$\\dfrac{5x - 3}{2}$', '$\\dfrac{5x + 3}{2}$', '$\\dfrac{2x - 3}{5}$', '$\\dfrac{5}{2x + 3}$'], 'A',
    'Write $y = \\dfrac{2x + 3}{5}$ and solve for $x$: $5y = 2x + 3$, so $x = \\dfrac{5y - 3}{2}$. Swapping variables gives $f^{-1}(x) = \\dfrac{5x - 3}{2}$.',
    { skill: 'Inverse functions' }),
  item(id(44), 'Algebra',
    'What is the solution set of $\\log_2 x + \\log_2(x - 2) = 3$ ?',
    ['$\\{-2\\}$', '$\\{4\\}$', '$\\{-2, 4\\}$', '$\\{8\\}$'], 'B',
    'Combine the logarithms: $\\log_2\\big(x(x - 2)\\big) = 3$, so $x^2 - 2x = 8$ and $(x - 4)(x + 2) = 0$. The value $-2$ is rejected because the logarithm of a negative number is undefined. Only $x = 4$ works: $\\log_2 4 + \\log_2 2 = 2 + 1 = 3$.',
    { skill: 'Logarithms' }),
  item(id(45), 'Algebra',
    'A rectangular garden has an area of 189 square feet. Its length is 3 feet more than twice its width. What is the perimeter of the garden, in feet?',
    ['42', '60', '63', '90'], 'B',
    'Let the width be $w$. Then $w(2w + 3) = 189$, so $2w^2 + 3w - 189 = 0$ and $(2w + 21)(w - 9) = 0$. Since a width must be positive, $w = 9$, the length is $21$, and the perimeter is $2(9 + 21) = 60$ feet.',
    { skill: 'Quadratic models', modeling: true }),
];

/** Field-test positions (unscored and unlabeled on test day). */
export const PT1_MATH_FIELD_TEST = [id(8), id(19), id(31), id(34)];
