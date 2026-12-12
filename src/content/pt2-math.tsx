import type { FigureSpec, Question } from '../types';
import { item } from './build';
import { Chart, Line, Poly, RightMark, Svg, T } from '../figures/kit';

/*
 * Practice Test 2 — Mathematics. 45 original items, four choices each, built to the enhanced ACT math
 * blueprint: 41 scored + 4 field-test positions. Scored items: Number & Quantity 5, Algebra 8, Functions 8,
 * Geometry 7, Statistics & Probability 5 (Preparing for Higher Math = 33), Integrating Essential Skills 8,
 * Modeling 11 (crosscutting).
 */

const isosceles: FigureSpec = {
  alt: 'Isosceles triangle ABC with AB equal to AC. The angle at vertex A measures 40 degrees. Side BC is extended past C to point D, forming exterior angle ACD, labeled x.',
  width: 300,
  render: () => (
    <Svg w={280} h={170} pad={14}>
      <Poly pts={[[110, 10], [50, 150], [170, 150]]} />
      <Line a={[170, 150]} b={[262, 150]} />
      <T x={110} y={-2}>A</T>
      <T x={40} y={160}>B</T>
      <T x={170} y={164}>C</T>
      <T x={266} y={162}>D</T>
      <T x={110} y={42} i={false} size={12}>40°</T>
      <T x={196} y={140} size={13}>x°</T>
      <path d="M 186 150 A 16 16 0 0 0 163.7 135.3" strokeWidth={1} />
      <Line a={[75.4, 78]} b={[84.6, 82]} w={1} />
      <Line a={[144.6, 78]} b={[135.4, 82]} w={1} />
    </Svg>
  ),
};

const similarTris: FigureSpec = {
  alt: 'Two similar right triangles. The smaller triangle has sides 3, 4, and 5. The larger triangle has a shortest side of 9.',
  width: 330,
  render: () => (
    <Svg w={320} h={150} pad={14}>
      <Poly pts={[[10, 140], [10, 92], [74, 140]]} />
      <RightMark v={[10, 140]} p1={[10, 92]} p2={[74, 140]} s={7} />
      <T x={0} y={116} i={false}>3</T>
      <T x={42} y={152} i={false}>4</T>
      <T x={50} y={108} i={false}>5</T>
      <Poly pts={[[120, 140], [120, 0], [307, 140]]} />
      <RightMark v={[120, 140]} p1={[120, 0]} p2={[307, 140]} s={10} />
      <T x={108} y={70} i={false}>9</T>
    </Svg>
  ),
};

const scatter: FigureSpec = {
  alt: 'Scatterplot of test score versus hours studied for 10 students. Points rise from about 55 at 0 hours to about 80 at 5 hours.',
  width: 380,
  render: () => (
    <Chart w={380} h={230} xr={[0, 6]} yr={[50, 90]} xstep={1} ystep={10} xlabel="Hours studied" ylabel="Test score" lines={false}
      series={[{ name: 'Students', marker: 'circle', points: [[0.5, 56], [1, 62], [1.5, 61], [2, 66], [2.5, 67], [3, 71], [3.5, 72], [4, 74], [4.5, 79], [5, 80]] }]} />
  ),
};

const ladder: FigureSpec = {
  alt: 'A 20-foot ladder leans against a vertical wall. The ladder makes a 60 degree angle with the level ground. The height h where the ladder touches the wall is unknown.',
  width: 220,
  render: () => (
    <Svg w={200} h={190} pad={12}>
      <Line a={[150, 0]} b={[150, 180]} w={2} />
      <Line a={[0, 180]} b={[190, 180]} w={2} />
      <Line a={[62, 180]} b={[150, 27]} w={3} />
      <RightMark v={[150, 180]} p1={[150, 27]} p2={[62, 180]} />
      <path d="M 84 180 A 22 22 0 0 0 73 161" strokeWidth={1} />
      <T x={95} y={168} i={false} size={12}>60°</T>
      <T x={84} y={98} size={13} i={false}>20 ft</T>
      <T x={162} y={104}>h</T>
    </Svg>
  ),
};

const inscribed: FigureSpec = {
  alt: 'A circle inscribed in a square with side length 10. The region inside the square but outside the circle is shaded.',
  width: 180,
  render: () => (
    <Svg w={160} h={160} pad={14}>
      <rect x={0} y={0} width={160} height={160} fill="#D5D8DC" />
      <circle cx={80} cy={80} r={80} fill="#fff" />
      <T x={80} y={174} i={false}>10</T>
    </Svg>
  ),
};

const id = (n: number) => `p2m-${String(n).padStart(2, '0')}`;
const M = (rows: string) => `\\begin{bmatrix} ${rows} \\end{bmatrix}`;

/* Ordered by increasing difficulty, as on the enhanced ACT (Design Framework, Table 2.2). */
export const PT2_MATH: Question[] = [
  item(id(1), 'Algebra',
    'What value of $x$ satisfies $5(x - 2) = 3x + 8$ ?',
    ['$-1$', '$3$', '$4.5$', '$9$'], 'D',
    'Distribute: $5x - 10 = 3x + 8$. Then $2x = 18$, so $x = 9$.',
    { skill: 'Linear equations' }),
  item(id(2), 'Integrating Essential Skills',
    'A gym charges a one-time \\$50 sign-up fee plus \\$30 per month. A member has paid a total of \\$410. For how many months has the member paid?',
    ['9', '10', '11', '12'], 'D',
    'Solve $50 + 30m = 410$: $30m = 360$, so $m = 12$.',
    { skill: 'Linear models', modeling: true }),
  item(id(3), 'Integrating Essential Skills',
    'A runner completes 3.2 miles in 28 minutes. Running at the same pace, how many minutes would the runner take to complete 8 miles?',
    ['64', '70', '72', '80'], 'B',
    'The pace is $28 \\div 3.2 = 8.75$ minutes per mile, so 8 miles takes $8(8.75) = 70$ minutes.',
    { skill: 'Rates', modeling: true }),
  item(id(4), 'Algebra',
    'What is the $y$-intercept of the graph of $3x - 4y = 12$ in the standard $(x,y)$ coordinate plane?',
    ['$-4$', '$-3$', '$3$', '$4$'], 'B',
    'At the $y$-intercept, $x = 0$: $-4y = 12$, so $y = -3$.',
    { skill: 'Intercepts' }),
  item(id(5), 'Integrating Essential Skills',
    'One inch equals 2.54 centimeters. A board is 150 centimeters long. To the nearest inch, how long is the board?',
    ['38', '59', '148', '381'], 'B',
    'Divide by 2.54: $150 \\div 2.54 \\approx 59.06$, or about 59 inches. Choice D multiplies instead of dividing.',
    { skill: 'Unit conversion', modeling: true }),
  item(id(6), 'Statistics & Probability',
    'The data set 3, 5, 8, 8, 11, 13 is changed by replacing the value 13 with 31. Which of the following statements about the new data set is true?',
    ['Only the mean changes.', 'Only the median changes.', 'Both the mean and the median change.', 'Neither the mean nor the median changes.'], 'A',
    'The median of six ordered values is the mean of the 3rd and 4th values, $\\dfrac{8 + 8}{2} = 8$, and those values do not change. The sum increases by $31 - 13 = 18$, so the mean increases by $\\dfrac{18}{6} = 3$. Only the mean changes.',
    { skill: 'Mean and median' }),
  item(id(7), 'Algebra',
    'Which of the following is equivalent to $(x + 4)^2$ ?',
    ['$x^2 + 16$', '$x^2 + 4x + 16$', '$x^2 + 8x + 8$', '$x^2 + 8x + 16$'], 'D',
    '$(x + 4)(x + 4) = x^2 + 4x + 4x + 16 = x^2 + 8x + 16$. Squaring each term separately (choice A) leaves out the middle term.',
    { skill: 'Polynomial expansion' }),
  item(id(8), 'Integrating Essential Skills',
    'A trapezoid has bases of length 8 inches and 14 inches and a height of 5 inches. What is its area, in square inches?',
    ['40', '55', '70', '110'], 'B',
    'Area $= \\dfrac{b_1 + b_2}{2} \\cdot h = \\dfrac{8 + 14}{2} \\cdot 5 = 11 \\cdot 5 = 55$.',
    { skill: 'Area' }),
  item(id(9), 'Algebra',
    'What is the solution set of $x^2 = 6x$ ?',
    ['$\\{6\\}$', '$\\{0, 6\\}$', '$\\{-6, 6\\}$', '$\\{-6, 0\\}$'], 'B',
    'Rewrite as $x^2 - 6x = 0$ and factor: $x(x - 6) = 0$, so $x = 0$ or $x = 6$. Dividing both sides by $x$ (choice A) loses the solution $x = 0$.',
    { skill: 'Quadratic equations' }),
  item(id(10), 'Geometry',
    'In the figure below, $AB = AC$, the measure of $\\angle A$ is $40^\\circ$, and $B$, $C$, and $D$ are collinear. What is the value of $x$ ?',
    ['$40$', '$70$', '$110$', '$140$'], 'C',
    'The base angles of an isosceles triangle are equal: $\\dfrac{180 - 40}{2} = 70^\\circ$ each. Angle $x$ forms a straight line with $\\angle ACB$, so $x = 180 - 70 = 110$.',
    { figure: isosceles, skill: 'Triangle angles' }),
  item(id(11), 'Geometry',
    'A square has a diagonal of length 10 centimeters. What is the area of the square, in square centimeters?',
    ['50', '75', '100', '200'], 'A',
    'If the side is $s$, the diagonal is $s\\sqrt{2} = 10$, so $s^2 = \\dfrac{100}{2} = 50$.',
    { skill: 'Squares and diagonals' }),
  item(id(12), 'Functions',
    'Which of the following points lies on the graph of $y = 2x^2 - 3$ ?',
    ['$(1,1)$', '$(-1,-5)$', '$(3,12)$', '$(2,5)$'], 'D',
    'Test each point. For $x = 2$: $2(4) - 3 = 5$, so $(2,5)$ is on the graph. For $x = 1$ or $x = -1$, $y = -1$; for $x = 3$, $y = 15$.',
    { skill: 'Evaluating functions' }),
  item(id(13), 'Integrating Essential Skills',
    'Ari’s average score on 4 tests is 82. What score must Ari earn on a 5th test to raise the average of all 5 tests to 84 ?',
    ['84', '86', '90', '92'], 'D',
    'An average of 84 on 5 tests requires $5(84) = 420$ points. Ari has $4(82) = 328$, so the 5th score must be $420 - 328 = 92$.',
    { skill: 'Mean', modeling: true }),
  item(id(14), 'Number & Quantity',
    'What is the value of $\\sqrt{50} + \\sqrt{18}$ ?',
    ['$\\sqrt{68}$', '$8\\sqrt{2}$', '$15\\sqrt{2}$', '$16\\sqrt{2}$'], 'B',
    '$\\sqrt{50} = \\sqrt{25 \\cdot 2} = 5\\sqrt{2}$ and $\\sqrt{18} = \\sqrt{9 \\cdot 2} = 3\\sqrt{2}$. Like radicals combine: $5\\sqrt{2} + 3\\sqrt{2} = 8\\sqrt{2}$. Choice A adds the numbers under the radical signs, which is not a valid step.',
    { skill: 'Radicals' }),
  item(id(15), 'Statistics & Probability',
    'A spinner is divided into 8 equal sections numbered 1 through 8. The spinner is spun twice. What is the probability that both spins land on numbers greater than 5 ?',
    ['$\\dfrac{9}{64}$', '$\\dfrac{3}{16}$', '$\\dfrac{3}{8}$', '$\\dfrac{3}{4}$'], 'A',
    'On one spin, 3 of the 8 equally likely outcomes (6, 7, and 8) are greater than 5. The two spins are independent, so multiply: $\\dfrac{3}{8} \\cdot \\dfrac{3}{8} = \\dfrac{9}{64}$. Choice C is the probability for a single spin, and choice D adds the two probabilities.',
    { skill: 'Independent events' }),
  item(id(16), 'Integrating Essential Skills',
    'In a class, 60% of the students are juniors, and 25% of the juniors are taking chemistry. What percent of the students in the class are juniors taking chemistry?',
    ['15%', '25%', '35%', '85%'], 'A',
    'Take 25% of 60%: $0.25 \\times 0.60 = 0.15$, or 15% of the class.',
    { skill: 'Percents', modeling: true }),
  item(id(17), 'Geometry',
    'The two right triangles shown below are similar. The smaller triangle has side lengths 3, 4, and 5, and the shortest side of the larger triangle is 9. What is the perimeter of the larger triangle?',
    ['24', '27', '36', '45'], 'C',
    'The scale factor is $9 \\div 3 = 3$, so the larger sides are 9, 12, and 15. The perimeter is $9 + 12 + 15 = 36$ (also $3 \\times 12$).',
    { figure: similarTris, skill: 'Similar triangles' }),
  item(id(18), 'Algebra',
    'Which of the following is the solution set of $|x - 3| < 5$ ?',
    ['$x < 8$', '$-2 < x < 8$', '$x < -2$ or $x > 8$', '$-8 < x < 2$'], 'B',
    '$|x - 3| < 5$ means $-5 < x - 3 < 5$. Adding 3 throughout gives $-2 < x < 8$.',
    { skill: 'Absolute value inequalities' }),
  item(id(19), 'Geometry',
    'In right triangle $ABC$, $\\angle C$ is the right angle and $\\tan A = \\dfrac{3}{4}$. What is $\\sin A$ ?',
    ['$\\dfrac{3}{5}$', '$\\dfrac{4}{5}$', '$\\dfrac{3}{4}$', '$\\dfrac{5}{3}$'], 'A',
    'If the leg opposite $A$ is 3 and the adjacent leg is 4, the hypotenuse is 5. Then $\\sin A = \\dfrac{\\text{opposite}}{\\text{hypotenuse}} = \\dfrac{3}{5}$.',
    { skill: 'Right-triangle trigonometry' }),
  item(id(20), 'Algebra',
    'Which of the following is an equation of the line that passes through $(0,4)$ and is parallel to $y = -2x + 7$ ?',
    ['$y = -2x + 4$', '$y = 2x + 4$', '$y = \\tfrac{1}{2}x + 4$', '$y = -2x + 7$'], 'A',
    'Parallel lines have equal slopes, so the slope is $-2$. The point $(0,4)$ gives a $y$-intercept of 4.',
    { skill: 'Parallel lines' }),
  item(id(21), 'Statistics & Probability',
    'The scatterplot below shows the number of hours 10 students studied and their scores on a test. The line of best fit for the data has the equation $y = 5x + 55$.',
    ['75', '80', '85', '90'], 'C',
    'Substitute $x = 6$ into the line of best fit: $y = 5(6) + 55 = 85$.',
    { figure: scatter, stemAfter: 'Based on the line of best fit, what score is predicted for a student who studies 6 hours?', skill: 'Lines of best fit', modeling: true }),
  item(id(22), 'Statistics & Probability',
    'Five cards numbered 1 through 5 are placed in a bag. Two cards are drawn at random, one after the other, without replacement. What is the probability that both cards show even numbers?',
    ['$\\dfrac{1}{10}$', '$\\dfrac{4}{25}$', '$\\dfrac{1}{5}$', '$\\dfrac{2}{5}$'], 'A',
    'Two of the five cards are even. $P(\\text{first even}) = \\dfrac{2}{5}$, and then $P(\\text{second even}) = \\dfrac{1}{4}$. The product is $\\dfrac{2}{20} = \\dfrac{1}{10}$. Choice B assumes replacement.',
    { skill: 'Probability without replacement' }),
  item(id(23), 'Statistics & Probability',
    'In a survey of 200 students, 120 students play a sport, 80 students play a musical instrument, and 50 students do both. One of the students who play a musical instrument is chosen at random. What is the probability that the chosen student also plays a sport?',
    ['$\\dfrac{1}{4}$', '$\\dfrac{5}{12}$', '$\\dfrac{5}{8}$', '$\\dfrac{3}{4}$'], 'C',
    'The student is chosen only from the 80 students who play an instrument, and 50 of them also play a sport, so the probability is $\\dfrac{50}{80} = \\dfrac{5}{8}$. Choice A divides by all 200 students, and choice B divides by the 120 students who play a sport.',
    { skill: 'Conditional probability', modeling: true }),
  item(id(24), 'Number & Quantity',
    'If $a = 2^{10}$ and $b = 4^{6}$, what is the value of $\\dfrac{b}{a}$ ?',
    ['$\\dfrac{1}{4}$', '$2$', '$4$', '$2^{22}$'], 'C',
    'Write $b$ as a power of 2: $4^6 = (2^2)^6 = 2^{12}$. Then $\\dfrac{b}{a} = \\dfrac{2^{12}}{2^{10}} = 2^{2} = 4$. Choice D adds the exponents instead of subtracting them, and choice A computes $\\dfrac{a}{b}$.',
    { skill: 'Exponents' }),
  item(id(25), 'Number & Quantity',
    'What is the value of $\\left(\\dfrac{1}{27}\\right)^{-2/3}$ ?',
    ['$-18$', '$\\dfrac{1}{9}$', '$9$', '$18$'], 'C',
    'A negative exponent takes the reciprocal: $\\left(\\dfrac{1}{27}\\right)^{-2/3} = 27^{2/3}$. The cube root of 27 is 3, and $3^2 = 9$. Choice B ignores the negative sign in the exponent, and choices A and D multiply 27 by $\\tfrac{2}{3}$.',
    { skill: 'Rational exponents' }),
  item(id(26), 'Functions',
    'The graph of $y = x^2$ in the standard $(x,y)$ coordinate plane is translated 3 units to the left and 2 units down. Which of the following is an equation of the translated graph?',
    ['$y = (x + 3)^2 - 2$', '$y = (x - 3)^2 - 2$', '$y = (x + 3)^2 + 2$', '$y = (x - 2)^2 + 3$'], 'A',
    'Replacing $x$ with $x + 3$ shifts a graph 3 units to the **left**, and subtracting 2 from the output shifts it 2 units down, so the equation is $y = (x + 3)^2 - 2$. The vertex moves from $(0,0)$ to $(-3,-2)$. Choice B shifts the graph to the right.',
    { skill: 'Transformations' }),
  item(id(27), 'Algebra',
    'For all $x$ where the expression is defined, $\\dfrac{x^2 - 9}{x^2 + x - 6}$ is equivalent to:',
    ['$\\dfrac{x - 3}{x - 2}$', '$\\dfrac{x + 3}{x - 2}$', '$\\dfrac{x - 3}{x + 2}$', '$\\dfrac{3}{2}$'], 'A',
    'Factor: $\\dfrac{(x - 3)(x + 3)}{(x + 3)(x - 2)}$. Canceling the common factor $x + 3$ leaves $\\dfrac{x - 3}{x - 2}$.',
    { skill: 'Rational expressions' }),
  item(id(28), 'Algebra',
    'What is the sum of the solutions of $2x^2 - 7x + 3 = 0$ ?',
    ['$-\\dfrac{7}{2}$', '$\\dfrac{3}{2}$', '$\\dfrac{7}{2}$', '$3$'], 'C',
    'Factor: $(2x - 1)(x - 3) = 0$, so $x = \\tfrac{1}{2}$ or $x = 3$. Their sum is $\\tfrac{7}{2}$. (For $ax^2 + bx + c = 0$, the sum of the roots is always $-\\tfrac{b}{a}$.)',
    { skill: 'Quadratic equations' }),
  item(id(29), 'Geometry',
    'In the standard $(x,y)$ coordinate plane, what is the area of the triangle with vertices $A(-2,1)$, $B(4,1)$, and $C(4,9)$, in square units?',
    ['12', '18', '24', '48'], 'C',
    '$\\overline{AB}$ is horizontal with length $4 - (-2) = 6$, and $\\overline{BC}$ is vertical with length $9 - 1 = 8$, so the triangle has a right angle at $B$. Area $= \\tfrac{1}{2}(6)(8) = 24$.',
    { skill: 'Coordinate geometry' }),
  item(id(30), 'Integrating Essential Skills',
    'In the figure below, a circle is inscribed in a square with side length 10. What is the area of the shaded region inside the square but outside the circle?',
    ['$25\\pi$', '$75\\pi$', '$100 - 10\\pi$', '$100 - 25\\pi$'], 'D',
    'The square’s area is 100. The circle’s diameter equals the side of the square, so its radius is 5 and its area is $25\\pi$. The shaded area is $100 - 25\\pi \\approx 21.5$.',
    { figure: inscribed, skill: 'Area' }),
  item(id(31), 'Functions',
    'Some values of the function $f$ are given in the table below.',
    ['$f(x) = 3x + 3$', '$f(x) = x^2 + 3$', '$f(x) = 2 \\cdot 3^x$', '$f(x) = 3 \\cdot 2^x$'], 'D',
    'Each output is double the one before, so $f$ is exponential with base 2. Since $f(0) = 3$, $f(x) = 3 \\cdot 2^x$. Check: $f(3) = 3 \\cdot 8 = 24$.',
    { table: { headers: ['$x$', '0', '1', '2', '3'], rows: [['$f(x)$', '3', '6', '12', '24']], align: ['center', 'center', 'center', 'center', 'center'] },
      stemAfter: 'Which of the following could define $f$ ?', skill: 'Exponential functions' }),
  item(id(32), 'Geometry',
    'As shown below, a 20-foot ladder leans against a vertical wall and makes a $60^\\circ$ angle with the level ground. How high up the wall, in feet, does the ladder reach?',
    ['$10$', '$10\\sqrt{2}$', '$10\\sqrt{3}$', '$20\\sqrt{3}$'], 'C',
    'The height is opposite the $60^\\circ$ angle and the ladder is the hypotenuse: $h = 20\\sin 60^\\circ = 20 \\cdot \\dfrac{\\sqrt{3}}{2} = 10\\sqrt{3} \\approx 17.3$ feet.',
    { figure: ladder, skill: 'Right-triangle trigonometry', modeling: true }),
  item(id(33), 'Functions',
    'What is the radian measure of an angle of $150^\\circ$ ?',
    ['$\\dfrac{2\\pi}{3}$', '$\\dfrac{3\\pi}{4}$', '$\\dfrac{5\\pi}{6}$', '$\\dfrac{7\\pi}{6}$'], 'C',
    'Multiply by $\\dfrac{\\pi}{180}$: $150 \\cdot \\dfrac{\\pi}{180} = \\dfrac{5\\pi}{6}$.',
    { skill: 'Radian measure' }),
  item(id(34), 'Functions',
    'Lena deposits \\$1,000 in an account that earns 5% interest compounded once per year. If she makes no other deposits or withdrawals, what is the balance after 3 years, to the nearest cent?',
    ['\\$1,050.00', '\\$1,150.00', '\\$1,155.00', '\\$1,157.63'], 'D',
    'The balance is $1{,}000(1.05)^3 = 1{,}000(1.157625) \\approx 1{,}157.63$. Choice B is simple interest, which does not earn interest on interest.',
    { skill: 'Exponential growth', modeling: true }),
  item(id(35), 'Functions',
    'For what value of $x$ does $f(x) = x^2 - 4x$ reach its minimum value?',
    ['$-4$', '$-2$', '$0$', '$2$'], 'D',
    'The vertex of $y = ax^2 + bx + c$ is at $x = -\\dfrac{b}{2a} = -\\dfrac{-4}{2} = 2$. Since $a > 0$, the vertex is a minimum.',
    { skill: 'Quadratic functions' }),
  item(id(36), 'Algebra',
    'What value of $x$ satisfies the equation $4^{x} = 8^{x - 1}$ ?',
    ['$-3$', '$\\dfrac{3}{5}$', '$1$', '$3$'], 'D',
    'Write both sides as powers of 2: $(2^2)^{x} = (2^3)^{x - 1}$, so $2^{2x} = 2^{3x - 3}$. Setting the exponents equal gives $2x = 3x - 3$, so $x = 3$. Check: $4^3 = 64$ and $8^2 = 64$.',
    { skill: 'Exponential equations' }),
  item(id(37), 'Statistics & Probability',
    'In a carnival game, a player wins \\$10 with probability 0.2, wins \\$2 with probability 0.5, and wins nothing otherwise. What is the expected amount a player wins per game?',
    ['\\$2.00', '\\$3.00', '\\$4.00', '\\$6.00'], 'B',
    'Expected value $= 10(0.2) + 2(0.5) + 0(0.3) = 2 + 1 + 0 = 3$ dollars.',
    { skill: 'Expected value', modeling: true }),
  item(id(38), 'Functions',
    'The first three terms of a geometric sequence are 3, 6, and 12. What is the 10th term?',
    ['30', '768', '1,536', '3,072'], 'C',
    'The common ratio is 2, so the $n$th term is $3 \\cdot 2^{n - 1}$. The 10th term is $3 \\cdot 2^9 = 3 \\cdot 512 = 1{,}536$.',
    { skill: 'Sequences' }),
  item(id(39), 'Number & Quantity',
    `What is the product $${M('2 & 1 \\\\ 0 & 3')}${M('1 & -1 \\\\ 4 & 2')}$ ?`,
    [`$${M('6 & 0 \\\\ 12 & 6')}$`, `$${M('2 & -1 \\\\ 0 & 6')}$`, `$${M('2 & -2 \\\\ 8 & 10')}$`, `$${M('3 & 0 \\\\ 4 & 5')}$`], 'A',
    'Each entry of the product is a row of the first matrix times a column of the second. Row 1: $2(1) + 1(4) = 6$ and $2(-1) + 1(2) = 0$. Row 2: $0(1) + 3(4) = 12$ and $0(-1) + 3(2) = 6$. Choice B multiplies matching entries, choice C multiplies in the other order, and choice D is the sum.',
    { skill: 'Matrices' }),
  item(id(40), 'Geometry',
    'In the standard $(x,y)$ coordinate plane, point $P$ lies on $\\overline{AB}$, where $A$ is at $(1,2)$ and $B$ is at $(7,10)$. If $AP : PB = 1 : 3$, what are the coordinates of $P$ ?',
    ['$(2.5, 4)$', '$\\left(3, \\tfrac{14}{3}\\right)$', '$(4, 6)$', '$(5.5, 8)$'], 'A',
    'Because $AP : PB = 1 : 3$, point $P$ is $\\dfrac{1}{1 + 3} = \\dfrac{1}{4}$ of the way from $A$ to $B$. The change from $A$ to $B$ is 6 in $x$ and 8 in $y$, so $P = \\left(1 + \\tfrac{6}{4},\\ 2 + \\tfrac{8}{4}\\right) = (2.5, 4)$. Choice B goes $\\tfrac{1}{3}$ of the way, choice C is the midpoint, and choice D goes $\\tfrac{3}{4}$ of the way.',
    { skill: 'Coordinate geometry' }),
  item(id(41), 'Functions',
    'Let $f(x) = 2x + 1$ and $g(x) = x^2$. Which of the following is equivalent to $f\\big(g(x)\\big) - g\\big(f(x)\\big)$ ?',
    ['$0$', '$2x^2 + 4x$', '$-2x^2 + 4x + 2$', '$-2x^2 - 4x$'], 'D',
    '$f(g(x)) = 2x^2 + 1$ and $g(f(x)) = (2x + 1)^2 = 4x^2 + 4x + 1$. The difference is $2x^2 + 1 - 4x^2 - 4x - 1 = -2x^2 - 4x$.',
    { skill: 'Composition' }),
  item(id(42), 'Integrating Essential Skills',
    'A 200-liter tank contains 40 liters of water. Water flows in at 12 liters per minute while, at the same time, water drains out at 4 liters per minute. How many minutes will it take for the tank to become full?',
    ['10', '13.3', '20', '40'], 'C',
    'The net rate is $12 - 4 = 8$ liters per minute, and $200 - 40 = 160$ liters are needed: $160 \\div 8 = 20$ minutes. Choice B ignores the drain.',
    { skill: 'Rates', modeling: true }),
  item(id(43), 'Number & Quantity',
    'For $i = \\sqrt{-1}$, which of the following is equal to $\\dfrac{2}{1 - i}$ ?',
    ['$1 + i$', '$1 - i$', '$2 + 2i$', '$-1 + i$'], 'A',
    'Multiply the numerator and denominator by the conjugate $1 + i$: $\\dfrac{2(1 + i)}{(1 - i)(1 + i)} = \\dfrac{2(1 + i)}{1 - i^2} = \\dfrac{2(1 + i)}{2} = 1 + i$. Choice C treats $(1 - i)(1 + i)$ as 1 instead of 2.',
    { skill: 'Complex numbers' }),
  item(id(44), 'Geometry',
    'A solid right circular cone has a base radius of 6 centimeters and a height of 8 centimeters. What is the total surface area of the cone, including its base, in square centimeters? (Note: The lateral surface area of a cone with base radius $r$ and slant height $\\ell$ is $\\pi r \\ell$.)',
    ['$60\\pi$', '$84\\pi$', '$96\\pi$', '$132\\pi$'], 'C',
    'The slant height is the hypotenuse of a right triangle with legs 6 and 8, so $\\ell = \\sqrt{6^2 + 8^2} = 10$. The lateral area is $\\pi(6)(10) = 60\\pi$, and the base adds $\\pi(6)^2 = 36\\pi$, for a total of $96\\pi$. Choice A omits the base, and choice B uses the height 8 in place of the slant height.',
    { skill: 'Surface area' }),
  item(id(45), 'Functions',
    'What are all values of $\\theta$ with $0 \\le \\theta < 2\\pi$ that satisfy $2\\sin\\theta - 1 = 0$ ?',
    ['$\\dfrac{\\pi}{6}$ only', '$\\dfrac{\\pi}{6}$ and $\\dfrac{5\\pi}{6}$', '$\\dfrac{\\pi}{3}$ and $\\dfrac{2\\pi}{3}$', '$\\dfrac{\\pi}{6}$ and $\\dfrac{7\\pi}{6}$'], 'B',
    'Solve for $\\sin\\theta = \\tfrac{1}{2}$. Sine is positive in Quadrants I and II, giving $\\theta = \\dfrac{\\pi}{6}$ and $\\theta = \\pi - \\dfrac{\\pi}{6} = \\dfrac{5\\pi}{6}$.',
    { skill: 'Trigonometric equations' }),
];

/** Field-test positions (unscored and unlabeled on test day). */
export const PT2_MATH_FIELD_TEST = [id(12), id(18), id(22), id(29)];
