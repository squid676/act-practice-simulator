import type { FigureSpec, Passage, Question } from '../types';
import { item } from './build';
import { Chart } from '../figures/kit';

/*
 * Practice Test 1 — Science. Seven original passages, 40 items, built to the enhanced ACT science blueprint:
 * six scored passages (Data Representation 2 with 11 items, Research Summaries 3 with 17, Conflicting Viewpoints 1
 * with 6 = 34 scored) plus one field-test passage (Passage IV, an engineering-design study, 6 items).
 * Scored items: Interpretation of Data 16, Scientific Investigation 8, Evaluating Scientific Arguments and Models
 * with Evidence 10.
 */

const doFigure: FigureSpec = {
  alt: 'Figure 1: line graph of dissolved oxygen in mg per liter versus depth in meters for summer and winter. Summer values fall from 8.5 at the surface to 0.6 at 12 meters, with the steepest drop between 4 and 8 meters. Winter values fall slowly from 12.8 to 10.9.',
  width: 420,
  render: () => (
    <Chart w={420} h={250} xr={[0, 12]} yr={[0, 14]} xstep={2} ystep={2} xlabel="Depth (m)" ylabel="Dissolved oxygen (mg/L)"
      series={[
        { name: 'Summer', marker: 'circle', points: [[0, 8.5], [2, 8.4], [4, 8.0], [6, 5.0], [8, 2.5], [10, 1.2], [12, 0.6]] },
        { name: 'Winter', marker: 'square', dash: true, points: [[0, 12.8], [2, 12.5], [4, 12.1], [6, 11.8], [8, 11.5], [10, 11.2], [12, 10.9]] },
      ]} />
  ),
};

const enzymeTemp: FigureSpec = {
  alt: 'Figure 1: oxygen produced in 60 seconds versus temperature. 10 °C: 8 mL; 20 °C: 15 mL; 30 °C: 24 mL; 40 °C: 30 mL; 50 °C: 18 mL; 60 °C: 4 mL.',
  width: 380,
  render: () => (
    <Chart w={380} h={230} xr={[0, 70]} yr={[0, 35]} xstep={10} ystep={5} xlabel="Temperature (°C)" ylabel="O₂ produced in 60 s (mL)"
      series={[{ name: 'O₂', marker: 'circle', points: [[10, 8], [20, 15], [30, 24], [40, 30], [50, 18], [60, 4]] }]} />
  ),
};

const enzymePh: FigureSpec = {
  alt: 'Figure 2: oxygen produced in 60 seconds versus pH at 37 °C. pH 4: 6 mL; 5: 14; 6: 22; 7: 29; 8: 25; 9: 15; 10: 7.',
  width: 380,
  render: () => (
    <Chart w={380} h={230} xr={[3, 11]} yr={[0, 35]} xstep={1} ystep={5} xlabel="pH" ylabel="O₂ produced in 60 s (mL)"
      series={[{ name: 'O₂', marker: 'square', points: [[4, 6], [5, 14], [6, 22], [7, 29], [8, 25], [9, 15], [10, 7]] }]} />
  ),
};

const coolingFigure: FigureSpec = {
  alt: 'Figure 1: water temperature versus time for four cups. All start at 80 °C. After 30 minutes: no insulation 48 °C, cotton 58 °C, wool 62 °C, foam 67 °C.',
  width: 430,
  render: () => (
    <Chart w={430} h={250} xr={[0, 30]} yr={[40, 85]} xstep={10} ystep={5} xlabel="Time (min)" ylabel="Water temperature (°C)"
      series={[
        { name: 'None', marker: 'circle', points: [[0, 80], [10, 66], [20, 56], [30, 48]] },
        { name: 'Cotton', marker: 'square', points: [[0, 80], [10, 71], [20, 64], [30, 58]] },
        { name: 'Wool', marker: 'triangle', points: [[0, 80], [10, 73], [20, 67], [30, 62]] },
        { name: 'Foam', marker: 'diamond', dash: true, points: [[0, 80], [10, 76], [20, 71], [30, 67]] },
      ]} />
  ),
};

const frogFigure: FigureSpec = {
  alt: 'Figure 1: estimated adult frog population of Ridge Lake by year. 1985: 2,400; 1990: 2,350; 1995: 1,500; 2000: 900; 2005: 600; 2010: 250.',
  width: 380,
  render: () => (
    <Chart w={380} h={230} xr={[1985, 2010]} yr={[0, 2500]} xstep={5} ystep={500} xlabel="Year" ylabel="Adult frogs (estimated)"
      series={[{ name: 'Frogs', marker: 'circle', points: [[1985, 2400], [1990, 2350], [1995, 1500], [2000, 900], [2005, 600], [2010, 250]] }]} />
  ),
};

export const PT1_SCIENCE_PASSAGES: Passage[] = [
  {
    id: 'p1s-1',
    title: 'Passage I',
    blocks: [
      'In a deep lake, sunlight warms the surface water in summer, while the deeper water stays cold. Dissolved oxygen (DO) enters the water mainly at the surface, from the air and from photosynthesis by algae. A team of students measured water temperature and DO at several depths at the deepest point of a lake, once in July (summer) and once in January (winter), when the lake was covered with ice. Table 1 shows the temperatures, and Figure 1 shows the DO measurements.',
      { kind: 'table', table: {
        title: 'Table 1', headers: ['Depth (m)', 'Summer temperature (°C)', 'Winter temperature (°C)'],
        rows: [['0', '24', '2'], ['2', '23', '3'], ['4', '21', '4'], ['6', '14', '4'], ['8', '9', '4'], ['10', '7', '4'], ['12', '6', '4']],
        align: ['center', 'center', 'center'] } },
      { kind: 'figure', label: '**Figure 1**', figure: doFigure },
    ],
  },
  {
    id: 'p1s-2',
    title: 'Passage II',
    blocks: [
      'Dissolving a substance (a _solute_) in water lowers the temperature at which the water freezes. Students did three experiments to study this effect.',
      { kind: 'subhead', text: 'Experiment 1' },
      'Different masses of sodium chloride (NaCl) were each dissolved in 100 g of distilled water. Each solution was cooled slowly while being stirred, and the temperature at which ice first formed (the freezing point) was recorded (see Table 1).',
      { kind: 'table', table: { title: 'Table 1', headers: ['Mass of NaCl (g)', 'Freezing point (°C)'], rows: [['0', '0.0'], ['2', '−1.3'], ['4', '−2.5'], ['6', '−3.8'], ['8', '−5.1']], align: ['center', 'center'] } },
      { kind: 'subhead', text: 'Experiment 2' },
      'Three different solutes were tested. For each, 0.5 mole of the solute was dissolved in 1 kg of distilled water, and the freezing point was measured as in Experiment 1 (see Table 2).',
      { kind: 'table', table: { title: 'Table 2', headers: ['Solute', 'Freezing point (°C)'], rows: [['Sucrose (table sugar)', '−0.9'], ['Sodium chloride (NaCl)', '−1.7'], ['Calcium chloride (CaCl$_2$)', '−2.5']], align: ['left', 'center'] } },
      { kind: 'subhead', text: 'Experiment 3' },
      'Three cups, each holding 100 g of water at 20 °C with 0 g, 4 g, or 8 g of NaCl dissolved in it, were placed in a freezer set to −10 °C. The time until each sample was completely frozen was recorded (see Table 3).',
      { kind: 'table', table: { title: 'Table 3', headers: ['Mass of NaCl (g)', 'Time to freeze completely (min)'], rows: [['0', '42'], ['4', '55'], ['8', '73']], align: ['center', 'center'] } },
    ],
  },
  {
    id: 'p1s-3',
    title: 'Passage III',
    blocks: [
      'The population of a frog species in Ridge Lake, a mountain lake, has declined sharply (see Figure 1). Trout, which eat tadpoles, were stocked in the lake for sport fishing in 1990. A fungus that infects frog skin was first identified in the lake’s frogs in 2004. Average summer water temperature in the lake has risen by 1.5 °C since 1985. Three scientists offer explanations for the decline.',
      { kind: 'figure', label: '**Figure 1**', figure: frogFigure },
      { kind: 'subhead', text: 'Scientist 1' },
      'The decline was caused mainly by the trout. The frog population was stable until 1990 and began falling soon after the trout were introduced. Trout eat large numbers of tadpoles, so fewer young frogs survive to adulthood. In three nearby lakes that were never stocked with trout, frog populations remained stable until 2005.',
      { kind: 'subhead', text: 'Scientist 2' },
      'The decline was caused mainly by the skin fungus, which is spread from lake to lake on the boots and gear of hikers. Although the fungus was first identified in 2004, preserved frogs collected from Ridge Lake in 1993 show signs of infection, so the fungus was present well before it was identified. After 2005, frog populations also declined in the nearby lakes without trout, as the fungus spread to them.',
      { kind: 'subhead', text: 'Scientist 3' },
      'The decline was caused mainly by warmer water. Higher temperatures cause the shallow pools where the frogs lay their eggs to dry up earlier in the summer, before tadpoles can mature. Warmer water also lowers the amount of oxygen available to tadpoles. Frog populations at lower, warmer elevations in the same mountain range have declined even more than the population of Ridge Lake.',
    ],
  },
  {
    id: 'p1s-7',
    title: 'Passage IV',
    blocks: [
      'Engineering students designed low-cost filters to remove suspended particles from muddy water. Each filter was a vertical plastic tube, 5 cm in diameter, containing a 10 cm layer of gravel beneath a layer of sand. Water clarity was measured as _turbidity_, in nephelometric turbidity units (NTU); lower turbidity indicates clearer water. The students’ design goal was a filter that produced water with a turbidity below 5 NTU at a flow rate of at least 40 mL/min.',
      { kind: 'subhead', text: 'Study 1' },
      'Muddy water with a turbidity of 120 NTU was poured through filters containing fine sand. Only the thickness of the sand layer differed from filter to filter. For each filter, the students measured the flow rate and the turbidity of the filtered water (see Table 1).',
      { kind: 'table', table: { title: 'Table 1', headers: ['Sand thickness (cm)', 'Flow rate (mL/min)', 'Turbidity of filtered water (NTU)'], rows: [['10', '95', '18'], ['20', '64', '9'], ['30', '46', '4'], ['40', '31', '2']], align: ['center', 'center', 'center'] } },
      { kind: 'subhead', text: 'Study 2' },
      'Study 1 was repeated with a 30 cm sand layer in every filter, but the grain size of the sand was varied (see Table 2).',
      { kind: 'table', table: { title: 'Table 2', headers: ['Sand type', 'Average grain diameter (mm)', 'Flow rate (mL/min)', 'Turbidity of filtered water (NTU)'], rows: [['Fine', '0.2', '46', '4'], ['Medium', '0.5', '78', '7'], ['Coarse', '1.0', '120', '15']], align: ['left', 'center', 'center', 'center'] } },
      { kind: 'subhead', text: 'Study 3' },
      'A filter with a 30 cm layer of fine sand was used continuously. Its flow rate and the turbidity of the filtered water were measured after different total volumes of muddy water had passed through it (see Table 3).',
      { kind: 'table', table: { title: 'Table 3', headers: ['Total volume filtered (L)', 'Flow rate (mL/min)', 'Turbidity of filtered water (NTU)'], rows: [['1', '46', '4'], ['5', '41', '3'], ['10', '33', '3'], ['15', '24', '2']], align: ['center', 'center', 'center'] } },
    ],
  },
  {
    id: 'p1s-4',
    title: 'Passage V',
    blocks: [
      'Catalase is an enzyme found in many living cells. It speeds up the breakdown of hydrogen peroxide (H$_2$O$_2$) into water and oxygen gas (O$_2$). Students used potato extract as a source of catalase and measured the volume of O$_2$ produced in 60 seconds under different conditions. In every trial, 10 mL of 3% H$_2$O$_2$ solution was used.',
      { kind: 'subhead', text: 'Experiment 1' },
      'In each trial, 2 mL of potato extract was added to the H$_2$O$_2$ at pH 7. The trials were run at different temperatures (see Figure 1).',
      { kind: 'figure', label: '**Figure 1**', figure: enzymeTemp },
      { kind: 'subhead', text: 'Experiment 2' },
      'In each trial, 2 mL of potato extract was added to the H$_2$O$_2$ at 37 °C. The pH of the solution was varied (see Figure 2).',
      { kind: 'figure', label: '**Figure 2**', figure: enzymePh },
      { kind: 'subhead', text: 'Experiment 3' },
      'Different volumes of potato extract were added to the H$_2$O$_2$ at 37 °C and pH 7 (see Table 1).',
      { kind: 'table', table: { title: 'Table 1', headers: ['Volume of extract (mL)', 'O$_2$ produced in 60 s (mL)'], rows: [['1', '12'], ['2', '23'], ['3', '33'], ['4', '41']], align: ['center', 'center'] } },
    ],
  },
  {
    id: 'p1s-5',
    title: 'Passage VI',
    blocks: [
      'Table 1 lists data for the eight planets of our solar system. One astronomical unit (AU) is the average distance from Earth to the Sun. Orbital period is the time a planet takes to travel once around the Sun.',
      { kind: 'table', table: {
        title: 'Table 1', headers: ['Planet', 'Average distance from Sun (AU)', 'Orbital period (Earth years)', 'Equatorial diameter (km)', 'Average density (g/cm$^3$)'],
        rows: [
          ['Mercury', '0.39', '0.24', '4,879', '5.43'], ['Venus', '0.72', '0.62', '12,104', '5.24'], ['Earth', '1.00', '1.00', '12,756', '5.51'],
          ['Mars', '1.52', '1.88', '6,792', '3.93'], ['Jupiter', '5.20', '11.86', '142,984', '1.33'], ['Saturn', '9.58', '29.46', '120,536', '0.69'],
          ['Uranus', '19.2', '84.0', '51,118', '1.27'], ['Neptune', '30.1', '164.8', '49,528', '1.64'],
        ],
        align: ['left', 'center', 'center', 'center', 'center'] } },
    ],
  },
  {
    id: 'p1s-6',
    title: 'Passage VII',
    blocks: [
      'Students studied how well different materials slow the cooling of hot water. In each trial, 250 mL of water at 80 °C was poured into an identical metal cup with a lid, and the cup was placed in a room. The water temperature was measured every 10 minutes for 30 minutes.',
      { kind: 'subhead', text: 'Experiment 1' },
      'Four cups were tested in a room at 20 °C. One cup had no insulation, and each of the others was wrapped in a 1.0 cm layer of cotton, wool, or foam (see Figure 1).',
      { kind: 'figure', label: '**Figure 1**', figure: coolingFigure },
      { kind: 'subhead', text: 'Experiment 2' },
      'Cups were wrapped in foam of different thicknesses and tested in a room at 20 °C (see Table 1).',
      { kind: 'table', table: { title: 'Table 1', headers: ['Foam thickness (cm)', 'Temperature after 30 min (°C)'], rows: [['0.5', '60'], ['1.0', '67'], ['1.5', '71'], ['2.0', '73']], align: ['center', 'center'] } },
      { kind: 'subhead', text: 'Experiment 3' },
      'Cups wrapped in 1.0 cm of foam were tested in rooms at different temperatures (see Table 2).',
      { kind: 'table', table: { title: 'Table 2', headers: ['Room temperature (°C)', 'Temperature after 30 min (°C)'], rows: [['10', '59'], ['20', '67'], ['30', '74']], align: ['center', 'center'] } },
    ],
  },
];

const id = (n: number) => `p1s-${String(n).padStart(2, '0')}`;
const S = (n: number) => `p1s-${n}`;
// Official enhanced-ACT science reporting categories (Design Framework, Table 2.4).
const ID = 'Interpretation of Data', SI = 'Scientific Investigation', EM = 'Evaluating Scientific Arguments and Models with Evidence';

export const PT1_SCIENCE: Question[] = [
  // ---- Passage I (Data Representation) ----
  item(id(1), ID, 'According to Figure 1, in summer the DO at a depth of 8 m was closest to which of the following?',
    ['0.6 mg/L', '2.5 mg/L', '5.0 mg/L', '8.0 mg/L'], 'B',
    'On the summer curve, the point at 8 m is at 2.5 mg/L.', { passage: S(1), skill: 'Data Representation' }),
  item(id(2), ID, 'Based on Table 1, in summer, the greatest decrease in water temperature occurred between which two depths?',
    ['0 m and 2 m', '2 m and 4 m', '4 m and 6 m', '6 m and 8 m'], 'C',
    'The decreases are 1 °C (0–2 m), 2 °C (2–4 m), 7 °C (4–6 m), and 5 °C (6–8 m). The largest drop is between 4 m and 6 m.', { passage: S(1), skill: 'Data Representation' }),
  item(id(3), ID, 'According to Figure 1, as depth increased from 0 m to 12 m in winter, DO:',
    ['increased only.', 'increased and then decreased.', 'remained constant.', 'decreased only.'], 'D',
    'The winter values fall steadily from 12.8 mg/L to 10.9 mg/L, so DO decreased at every step.', { passage: S(1), skill: 'Data Representation' }),
  item(id(4), ID, 'Based on Table 1 and Figure 1, which of the following statements best describes the summer data?',
    ['As water temperature decreased with depth, DO decreased.', 'As water temperature decreased with depth, DO increased.',
      'Water temperature and DO both remained constant with depth.', 'Water temperature increased with depth while DO decreased.'], 'A',
    'In summer, both temperature (24 °C to 6 °C) and DO (8.5 to 0.6 mg/L) decreased as depth increased.', { passage: S(1), skill: 'Data Representation' }),
  item(id(5), ID, 'If the students had also measured DO at a depth of 14 m in summer, the value would most likely have been:',
    ['greater than 8.5 mg/L.', 'between 5.0 mg/L and 8.5 mg/L.', 'between 2.5 mg/L and 5.0 mg/L.', 'less than 0.6 mg/L.'], 'D',
    'Summer DO decreased at every depth, reaching 0.6 mg/L at 12 m. Continuing the trend, the value at 14 m would be lower still.', { passage: S(1), skill: 'Data Representation' }),
  item(id(6), SI, 'A certain fish requires a DO of at least 5.0 mg/L. Based on Figure 1, in summer this fish could survive at which of the following ranges of depth?',
    ['0 m to 6 m only', '6 m to 12 m only', '0 m to 12 m', '8 m to 12 m only'], 'A',
    'Summer DO is at least 5.0 mg/L from the surface down to 6 m (where it equals 5.0) and is lower below that.', { passage: S(1), skill: 'Data Representation' }),

  // ---- Passage II (Research Summaries) ----
  item(id(7), ID, 'According to the results of Experiment 1, as the mass of NaCl increased, the freezing point of the solution:',
    ['increased only.', 'decreased only.', 'increased and then decreased.', 'did not change.'], 'B',
    'The freezing point fell from 0.0 °C to −5.1 °C as the mass of NaCl increased from 0 g to 8 g.', { passage: S(2), skill: 'Research Summaries' }),
  item(id(8), ID, 'Based on Experiment 1, the freezing point of 100 g of water containing 5 g of dissolved NaCl would most likely be:',
    ['between 0.0 °C and −1.3 °C.', 'between −1.3 °C and −2.5 °C.', 'between −2.5 °C and −3.8 °C.', 'below −5.1 °C.'], 'C',
    'A mass of 5 g lies between 4 g (−2.5 °C) and 6 g (−3.8 °C), so the freezing point should lie between those values.', { passage: S(2), skill: 'Research Summaries' }),
  item(id(9), SI, 'In Experiment 2, which of the following was the same for all three solutions?',
    ['The number of moles of solute dissolved per kilogram of water', 'The type of solute', 'The freezing point', 'The mass of solute dissolved'], 'A',
    'Each solution contained 0.5 mole of solute per 1 kg of water; only the type of solute changed. (Equal moles of different solutes do not have equal masses.)', { passage: S(2), skill: 'Research Summaries' }),
  item(id(10), EM, 'A student hypothesized that dissolving more salt in water increases the time the water takes to freeze completely in a freezer. Do the results of Experiment 3 support this hypothesis?',
    ['Yes, because the freezing time increased as the mass of NaCl increased.', 'Yes, because the freezing time decreased as the mass of NaCl increased.',
      'No, because the freezing time increased as the mass of NaCl increased.', 'No, because the freezing time decreased as the mass of NaCl increased.'], 'A',
    'The freezing time rose from 42 min (0 g) to 55 min (4 g) to 73 min (8 g), consistent with the hypothesis.', { passage: S(2), skill: 'Research Summaries' }),
  item(id(11), SI, 'In Experiment 1, the sample with 0 g of NaCl most likely served as:',
    ['the independent variable.', 'the dependent variable.', 'a source of experimental error.', 'a control.'], 'D',
    'Pure water gives the baseline freezing point (0.0 °C) against which the effect of added NaCl can be compared, which is the role of a control.', { passage: S(2), skill: 'Research Summaries' }),
  item(id(12), SI, 'A road crew wants a salt solution that will remain liquid at −4.0 °C. Based on Experiment 1, which of the following is the smallest mass of NaCl, dissolved in 100 g of water, that would accomplish this?',
    ['2 g', '4 g', '6 g', '8 g'], 'D',
    'The solution stays liquid only if its freezing point is below −4.0 °C. With 6 g the freezing point is −3.8 °C, which is not low enough; with 8 g it is −5.1 °C.', { passage: S(2), skill: 'Research Summaries' }),

  // ---- Passage III (Conflicting Viewpoints) ----
  item(id(13), EM, 'Scientist 1 claims that the frog population declined mainly because of:',
    ['predation on tadpoles by trout.', 'a fungus that infects frog skin.', 'the drying of shallow breeding pools.', 'a decrease in the oxygen available to tadpoles.'], 'A',
    'Scientist 1 says the decline “was caused mainly by the trout,” which eat tadpoles.', { passage: S(3), skill: 'Conflicting Viewpoints' }),
  item(id(14), EM, 'Which of the following findings did Scientist 2 use to argue that the fungus was present in Ridge Lake before 2004?',
    ['Trout were stocked in the lake in 1990.', 'Water temperature rose by 1.5 °C after 1985.',
      'Frogs collected from the lake in 1993 show signs of infection.', 'Frogs at lower elevations declined more than those in Ridge Lake.'], 'C',
    'Scientist 2 cites preserved frogs from 1993 that show signs of infection, more than ten years before the fungus was identified.', { passage: S(3), skill: 'Conflicting Viewpoints' }),
  item(id(15), EM, 'Scientists 1 and 2 would most likely both agree that:',
    ['trout are the main cause of the decline.', 'the fungus is the main cause of the decline.', 'water temperature has no effect on frogs.', 'the frog population of Ridge Lake declined after 1990.'], 'D',
    'Both scientists accept the population data in Figure 1 showing a decline after 1990; they disagree about its cause.', { passage: S(3), skill: 'Conflicting Viewpoints' }),
  item(id(16), EM, 'Suppose all trout were removed from Ridge Lake in 2012 and the frog population then increased steadily. This finding would most strengthen the explanation given by:',
    ['Scientist 1 only.', 'Scientist 2 only.', 'Scientist 3 only.', 'Scientists 2 and 3 only.'], 'A',
    'If removing the trout reversed the decline, that would support the claim that trout caused it, which is Scientist 1’s explanation.', { passage: S(3), skill: 'Conflicting Viewpoints' }),
  item(id(17), EM, 'Scientist 3’s explanation is supported by which observation described in the passage?',
    ['Frog populations at lower, warmer elevations declined even more than the population of Ridge Lake.', 'Trout were stocked in Ridge Lake in 1990.',
      'The fungus spreads on hikers’ boots and gear.', 'Frog populations in lakes without trout were stable until 2005.'], 'A',
    'If warmth drives the decline, warmer sites should be affected more—and Scientist 3 reports exactly that.', { passage: S(3), skill: 'Conflicting Viewpoints' }),
  item(id(18), EM, 'Which of the scientists attribute the decline to an organism that was brought into the lake by people?',
    ['Scientist 1 only', 'Scientist 3 only', 'Scientists 1 and 2 only', 'Scientists 2 and 3 only'], 'C',
    'Scientist 1 blames trout, which were stocked for fishing; Scientist 2 blames a fungus carried in on hikers’ gear. Scientist 3 blames temperature, which is not an organism.', { passage: S(3), skill: 'Conflicting Viewpoints' }),

  // ---- Passage IV (Research Summaries, field-test position) ----
  item(id(19), ID, 'According to Table 1, as the thickness of the sand layer increased, the flow rate:',
    ['increased only.', 'decreased only.', 'increased and then decreased.', 'decreased and then increased.'], 'B',
    'The flow rate fell at every step, from 95 mL/min (10 cm) to 31 mL/min (40 cm). Thicker sand layers slowed the water more.', { passage: S(7), skill: 'Research Summaries' }),
  item(id(20), ID, 'Based on Table 1, a filter with a 25 cm layer of fine sand would most likely produce filtered water with a turbidity closest to which of the following?',
    ['1 NTU', '3 NTU', '6 NTU', '12 NTU'], 'C',
    'A thickness of 25 cm lies between 20 cm (9 NTU) and 30 cm (4 NTU), so the turbidity should fall between 4 NTU and 9 NTU. Of the choices, only 6 NTU is in that range.', { passage: S(7), skill: 'Research Summaries' }),
  item(id(21), SI, 'Which of the following was intentionally varied in Study 2?',
    ['The grain size of the sand', 'The thickness of the sand layer', 'The turbidity of the muddy water', 'The total volume of water filtered'], 'A',
    'Study 2 used a 30 cm sand layer in every filter and changed only the type of sand, which differed in average grain diameter.', { passage: S(7), skill: 'Research Summaries' }),
  item(id(22), ID, 'Which of the filters tested in Studies 1 and 2 met the students’ design goal?',
    ['The filter with 20 cm of fine sand', 'The filter with 30 cm of medium sand', 'The filter with 40 cm of fine sand', 'The filter with 30 cm of fine sand'], 'D',
    'The goal required a turbidity below 5 NTU **and** a flow rate of at least 40 mL/min. The 30 cm fine-sand filter gave 4 NTU at 46 mL/min. The 40 cm filter was clear enough (2 NTU) but too slow (31 mL/min); the 20 cm fine and 30 cm medium filters were fast enough but not clear enough (9 NTU and 7 NTU).', { passage: S(7), skill: 'Research Summaries' }),
  item(id(23), EM, 'A student claims that the filter in Study 3 became less effective at removing particles as more water passed through it. Do the results of Study 3 support this claim?',
    ['Yes; turbidity increased as the total volume filtered increased.', 'Yes; flow rate decreased as the total volume filtered increased.',
      'No; turbidity decreased or stayed the same as the total volume filtered increased.', 'No; flow rate increased as the total volume filtered increased.'], 'C',
    'Better particle removal means lower turbidity. Turbidity went from 4 NTU to 3, 3, and then 2 NTU as more water was filtered, so particle removal did not get worse. The flow rate did drop (B), but flow rate is not a measure of particle removal.', { passage: S(7), skill: 'Research Summaries' }),
  item(id(24), SI, 'Which of the following is the most likely explanation for the change in flow rate observed in Study 3?',
    ['The sand grains grew larger as water passed through them.', 'Particles trapped in the sand gradually filled the spaces between the grains.',
      'The muddy water became less turbid during the study.', 'The gravel layer was removed partway through the study.'], 'B',
    'As the filter traps particles, they collect in the pores between sand grains and leave narrower paths for water. That would slow the flow over time while also helping the filter catch more particles, consistent with the slight drop in turbidity.', { passage: S(7), skill: 'Research Summaries' }),

  // ---- Passage V (Research Summaries) ----
  item(id(25), ID, 'Based on Figure 2, catalase activity was greatest at a pH of:',
    ['4.', '7.', '8.', '10.'], 'B',
    'O$_2$ production peaked at 29 mL at pH 7.', { passage: S(4), skill: 'Research Summaries' }),
  item(id(26), ID, 'Based on Figure 1, if a trial in Experiment 1 had been run at 45 °C, the volume of O$_2$ produced in 60 s would most likely have been:',
    ['less than 4 mL.', 'between 4 mL and 18 mL.', 'between 18 mL and 30 mL.', 'greater than 30 mL.'], 'C',
    '45 °C is between 40 °C (30 mL) and 50 °C (18 mL), so the volume should fall between 18 mL and 30 mL.', { passage: S(4), skill: 'Research Summaries' }),
  item(id(27), SI, 'Which of the following was the dependent variable in all three experiments?',
    ['The volume of O$_2$ produced in 60 s', 'The temperature of the solution', 'The pH of the solution', 'The volume of potato extract added'], 'A',
    'In each experiment the students measured the volume of O$_2$ produced; the other quantities were changed or controlled.', { passage: S(4), skill: 'Research Summaries' }),
  item(id(28), ID, 'According to Table 1, as the volume of potato extract increased, the volume of O$_2$ produced in 60 s:',
    ['decreased.', 'increased.', 'increased and then decreased.', 'remained the same.'], 'B',
    'O$_2$ production increased from 12 mL to 41 mL as the extract volume increased from 1 mL to 4 mL.', { passage: S(4), skill: 'Research Summaries' }),
  item(id(29), EM, 'A student claimed that catalase was less active at 60 °C than at 10 °C. Do the results of Experiment 1 support this claim?',
    ['Yes; 4 mL of O$_2$ was produced at 60 °C, compared with 8 mL at 10 °C.', 'Yes; 30 mL of O$_2$ was produced at 60 °C, compared with 8 mL at 10 °C.',
      'No; 4 mL of O$_2$ was produced at 60 °C, compared with 8 mL at 10 °C.', 'No; 30 mL of O$_2$ was produced at 60 °C, compared with 8 mL at 10 °C.'], 'A',
    'Less O$_2$ was produced at 60 °C (4 mL) than at 10 °C (8 mL), which supports the claim.', { passage: S(4), skill: 'Research Summaries' }),
  item(id(30), SI, 'In Experiment 2, the temperature was kept at 37 °C in every trial. The most likely reason was to:',
    ['make the H$_2$O$_2$ break down without the enzyme.', 'measure how temperature affects catalase activity.',
      'increase the volume of O$_2$ produced in Experiment 3.', 'make sure that differences in O$_2$ production were caused by pH alone.'], 'D',
    'Holding temperature constant controls that variable, so any change in O$_2$ production can be attributed to the variable being tested: pH.', { passage: S(4), skill: 'Research Summaries' }),

  // ---- Passage VI (Data Representation) ----
  item(id(31), ID, 'According to Table 1, as average distance from the Sun increases, orbital period:',
    ['increases only.', 'decreases only.', 'increases and then decreases.', 'varies with no clear pattern.'], 'A',
    'Each planet farther from the Sun has a longer orbital period, from 0.24 yr for Mercury to 164.8 yr for Neptune.', { passage: S(5), skill: 'Data Representation' }),
  item(id(32), ID, 'Which of the following statements about average density is supported by Table 1?',
    ['Density increases with distance from the Sun for all eight planets.', 'Density decreases with distance from the Sun for all eight planets.',
      'All eight planets have about the same density.', 'Density does not change in the same direction with distance for all eight planets.'], 'D',
    'Density generally falls from the inner planets to Saturn (0.69 g/cm$^3$), but then rises for Uranus (1.27) and Neptune (1.64), so there is no single consistent trend.', { passage: S(5), skill: 'Data Representation' }),
  item(id(33), ID, 'A dwarf planet orbits the Sun at an average distance of 39.5 AU. Based on Table 1, its orbital period is most likely:',
    ['less than 30 years.', 'between 30 and 84 years.', 'between 84 and 165 years.', 'greater than 165 years.'], 'D',
    'The dwarf planet is farther from the Sun than Neptune (30.1 AU), so its period should be longer than Neptune’s 164.8 years.', { passage: S(5), skill: 'Data Representation' }),
  item(id(34), EM, 'For each planet, the square of its orbital period (in Earth years) is approximately equal to the cube of its average distance from the Sun (in AU). A planet orbiting a star like the Sun at an average distance of 4.0 AU would have an orbital period closest to:',
    ['4 years.', '8 years.', '16 years.', '64 years.'], 'B',
    '$T^2 = 4.0^3 = 64$, so $T = \\sqrt{64} = 8$ years. (Check with Mars: $1.52^3 \\approx 3.5$ and $1.88^2 \\approx 3.5$.)', { passage: S(5), skill: 'Data Representation' }),
  item(id(35), ID, 'Based on Table 1, which planet(s) have an equatorial diameter less than half of Earth’s?',
    ['Mars only', 'Mercury and Mars only', 'Mercury only', 'Mercury, Venus, and Mars'], 'C',
    'Half of Earth’s diameter is $12{,}756 \\div 2 = 6{,}378$ km. Only Mercury (4,879 km) is smaller; Mars (6,792 km) is slightly larger.', { passage: S(5), skill: 'Data Representation' }),

  // ---- Passage VII (Research Summaries) ----
  item(id(36), ID, 'According to Table 1, as the foam thickness increased from 0.5 cm to 2.0 cm, the temperature after 30 minutes:',
    ['decreased.', 'did not change.', 'increased by the same amount with each 0.5 cm of added foam.', 'increased, but by a smaller amount with each 0.5 cm of added foam.'], 'D',
    'The increases were 7 °C, 4 °C, and 2 °C, so each added 0.5 cm helped less than the one before.', { passage: S(6), skill: 'Research Summaries' }),
  item(id(37), ID, 'Based on Figure 1, if the uninsulated cup had been measured at 40 minutes, its temperature would most likely have been:',
    ['above 56 °C.', 'between 48 °C and 56 °C.', 'exactly 48 °C.', 'below 48 °C.'], 'D',
    'The uninsulated water cooled steadily and was 48 °C at 30 minutes, so it would be cooler still at 40 minutes.', { passage: S(6), skill: 'Research Summaries' }),
  item(id(38), SI, 'In Experiment 3, the result for the 20 °C room matched the result for foam in Experiment 1. This is most likely because, in both trials:',
    ['the cups were not insulated.', 'the room temperature and foam thickness were the same.', 'the water started at a different temperature.', 'the cups were wrapped in wool.'], 'B',
    'Both trials used 1.0 cm of foam in a 20 °C room, so the conditions were identical and gave the same result (67 °C).', { passage: S(6), skill: 'Research Summaries' }),
  item(id(39), EM, 'A student predicted that water in an insulated cup cools more slowly in a warmer room. Do the results of Experiment 3 support this prediction?',
    ['Yes; the water was warmest after 30 minutes in the 30 °C room.', 'Yes; the water was warmest after 30 minutes in the 10 °C room.',
      'No; the water was warmest after 30 minutes in the 30 °C room.', 'No; the water was warmest after 30 minutes in the 10 °C room.'], 'A',
    'All cups started at 80 °C. The water lost the least heat (ending at 74 °C) in the warmest room, which supports the prediction.', { passage: S(6), skill: 'Research Summaries' }),
  item(id(40), SI, 'Based on Table 1, what is the smallest foam thickness tested that kept the water above 70 °C for 30 minutes in a 20 °C room?',
    ['0.5 cm', '1.0 cm', '1.5 cm', '2.0 cm'], 'C',
    'The water was 67 °C with 1.0 cm of foam and 71 °C with 1.5 cm, so 1.5 cm is the smallest tested thickness that kept it above 70 °C.', { passage: S(6), skill: 'Research Summaries' }),
];

/** Field-test passage (unscored and unlabeled on test day). */
export const PT1_SCIENCE_FIELD_TEST = PT1_SCIENCE.filter((q) => q.passage === S(7)).map((q) => q.id);
