import type { Passage, Question } from '../types';
import { item } from './build';

/*
 * Practice Test 1 — English, built to the enhanced ACT English blueprint (ACT, Design Framework for the ACT
 * Enhancements, Feb 2026, Table 2.1): three ~340-word essays with 10 items each, two ~185-word essays with
 * 5 items each, plus a field-test-position unit (here one ~340-word essay with 10 items) = 50 items.
 * Every item carries a stem, as on the enhanced test. Operational items: POW 15, KLA 8, CSE 17.
 * All passages and items are original.
 */

const NC = '**No Change**';
const POW = 'Production of Writing';
const KLA = 'Knowledge of Language';
const CSE = 'Conventions of Standard English';

const GRAM = 'Which choice makes the sentence most grammatically acceptable?';
const PRECISE = 'Which choice is clearest and most precise in context?';
const REDUNDANT = 'Which choice is least redundant in context?';
const TONE = 'Which choice most effectively maintains the essay’s tone?';
const TRANSITION = 'Which transition word or phrase is most logical in context?';
const whole = (n: number) => `**Question ${n} asks about the preceding passage as a whole.**\n`;

export const PT1_ENGLISH_PASSAGES: Passage[] = [
  {
    id: 'p1e-1',
    title: 'Saturday Nights on Alder Street',
    blocks: [
      'Every Saturday from June through September, the parking lot behind the Alder Street hardware store [[1]]transforms itself, into[[/]] a night market. By seven o’clock, the asphalt that holds delivery trucks during the week is lined with folding tables, strings of bulbs, and the smell of grilled corn. The market began five years ago when three neighbors, [[2]]who were tired of driving across town for fresh produce,[[/]] asked the store’s owner if they could borrow the lot for a single evening. He agreed on one condition: the pavement had to be swept clean before the trucks returned on Monday morning.',
      'That first night, eleven vendors showed up. [[3]]Now, there is more than sixty[[/]], and the waiting list for a table is longer than the list of current sellers. Each vendor pays twenty dollars a night, which covers the lights, the portable restrooms, and a cleanup crew. The vendors are as varied as the neighborhood itself. A retired machinist sells hand-turned wooden bowls; two sisters fry dumplings [[4]]from a recipe their grandmother brought from Sichuan[[/]]; a high school robotics team raises money by repairing bicycles while customers wait.',
      '[[5]]For many residents, though, the market is less about shopping than about seeing one another.[[/]] Families spread blankets on the grassy strip by the fence. Teenagers who rarely set foot in a hardware store [[6]]roam[[/]] from table to table in groups. Older residents, some of whom have lived on Alder Street for half a century, [[7]]sit in lawn chairs and they watch the crowd[[/]] and trade news. Neighbors who once knew each other only by sight now stop to talk about gardens, schools, and the weather.',
      'The market has not been without problems. [[8]]Last summer, for example,[[/]] neighbors complained about noise and traffic, and the city briefly threatened to revoke the market’s permit. The organizers responded by ending the music at nine-thirty and hiring two crossing guards [[9]]whom[[/]] direct cars at the busiest corner. They also printed maps showing visitors where to park on side streets. The complaints stopped, and the permit was renewed. [[10]]The organizers were relieved.[[/]]',
    ],
  },
  {
    id: 'p1e-2',
    title: 'Folding Space',
    blocks: [
      'Most people think of origami as a children’s pastime: a square of colored paper, a few careful creases, and [[11]]a paper crane emerges[[/]]. Engineers, however, have [[12]]began[[/]] to treat the traditional art as a serious source of design ideas. Their interest has less to do with cranes than with the geometry hidden in the creases.',
      '[[13]]The appeal is simple.[[/]] A well-designed fold allows a large, flat surface to collapse into a small package and then open again with a single motion. Around 1970, [[14]]the Japanese astrophysicist, Koryo Miura,[[/]] developed a pattern of creases, now known as the Miura fold, that does exactly this. A sheet folded in this pattern can be opened by pulling on just two opposite corners. The pattern was later used to pack a solar panel array aboard a satellite, [[15]]who’s[[/]] panels unfolded once it reached orbit. Because the array opened in one smooth movement, it had fewer moving parts that could jam in space. The same pattern has since appeared in folding maps that open and close without tearing.',
      '[[16]]Similarly,[[/]] medical researchers have borrowed the idea. A stent, a tiny tube that holds a narrowed artery open, must travel through blood vessels before it expands. Stents [[17]]designed with origami patterns can be compressed tightly; and then[[/]] spring open at exactly the right spot. Surgeons can therefore insert them through a smaller incision. A smaller incision, in turn, usually means less pain and a faster recovery for the patient.',
      'Some newer designs even fold [[18]]like totally automatically[[/]] when they are heated, using layers of material that shrink at different rates. A flat sheet placed in warm water, for instance, can curl into a box or a gripper without anyone touching it. Engineers hope to use such self-folding sheets to build shelters or robots that assemble themselves where people cannot easily reach. As materials improve, researchers predict that folding structures will become [[19]]more common and widespread in the future ahead[[/]]. A craft once practiced at kitchen tables may shape the next generation of machines.',
    ],
  },
  {
    id: 'p1e-3',
    title: 'My Grandmother’s Radio',
    blocks: [
      { kind: 'subhead', text: '[1]' },
      'My grandmother’s kitchen radio was older than my mother. It was a squat wooden box with a cracked dial and a single knob that [[21]]controlled both the volume and the station, adjusting them both[[/]]. Every morning she turned it on before she [[22]]had filled[[/]] the kettle, and it stayed on until she washed the supper dishes. She had bought it with egg money the year electric lines finally reached the farm. A strip of masking tape on its back still showed the price, four dollars and ninety cents, in her careful pencil.',
      { kind: 'subhead', text: '[2]' },
      'The radio received only two stations clearly. One played polka music; the other broadcast farm reports, [[23]]which listed[[/]] the prices of corn and soybeans in a flat, unhurried voice. Between the reports came weather warnings and, on Saturdays, an hour of hymns requested by listeners. My grandmother had not farmed in thirty years, but she listened to every report [[24]]when she remembered.[[/]] Sometimes she repeated a number under her breath, as if she were checking it against a figure only she could see. Once, when the announcer misread a price, she corrected him out loud.',
      { kind: 'subhead', text: '[3]' },
      'When I stayed with her in the summers, I [[25]]complained constantly about the radio. I said it was boring and I said it was too loud.[[/]] She would smile, turn the knob a quarter inch, and [[26]]went[[/]] back to her crossword puzzle. I spent those afternoons on the porch with a book, the announcer’s voice drifting through the screen door.',
      { kind: 'subhead', text: '[4]' },
      'My mother and my aunts divided her belongings after she died, [[27]]I asked for[[/]] the radio. It sits now on a shelf in my apartment, [[28]]its dial still cracked.[[/]] The knob still sticks at the quarter-inch mark where she always left it. I rarely turn it on. [[29]]But some mornings, when the apartment is too quiet, I find the farm report and let the prices of corn and soybeans fill the kitchen.[[/]]',
    ],
  },
  {
    id: 'p1e-4',
    title: 'The Keepers’ Logbooks',
    blocks: [
      'For more than a century, lighthouse keepers along the Atlantic coast recorded the weather several times a day in leather-bound logbooks. They noted wind direction, cloud cover, and the height of the waves, along with occasional remarks about passing ships or unusual birds. Few of them imagined that anyone would study their notes a hundred years later.',
      'Most of these logbooks [[31]]has sat[[/]] in archives, unread, for decades. Recently, however, climate scientists have begun to [[32]]mine[[/]] them for data. Because modern weather instruments have existed for only a short time in many coastal areas, [[33]]the logbooks are fun to read[[/]].',
      'Reading the logbooks is slow work. The handwriting varies from keeper to keeper, and some of the ink has faded to a pale brown. To speed the process, one research team has recruited volunteers who transcribe the entries from photographs of each page.',
      '[[34]]Therefore,[[/]] the volunteers have transcribed more than 200,000 entries. Early results suggest that changes in ocean temperature may [[35]]effect[[/]] how often severe storms reach the coast, a question that the keepers, watching the sea from their towers, could never have answered alone.',
    ],
  },
  {
    id: 'p1e-5',
    title: 'Borrowing Seeds',
    blocks: [
      'In a corner of the public library in Fairmont, between the cookbooks and the gardening magazines, [[36]]sits[[/]] a wooden cabinet with dozens of tiny drawers. The cabinet once held the library’s card catalog. Today [[37]]it holds seeds; tomato, bean, squash, and sunflower seeds,[[/]] that patrons can borrow for free. Each drawer is labeled by hand, and a binder on top of the cabinet lists every variety along with notes from the gardeners who grew it. Patrons may take up to five packets at a time.',
      'The idea is simple. A gardener checks out a packet of seeds, plants them, and at the end of the season [[38]]returned[[/]] seeds from the healthiest plants to the library. [[39]]Over time,[[/]] the collection adapts to local conditions, because the seeds that come back are from plants that thrived in the town’s soil and climate. A bean that survives Fairmont’s late frosts, for example, passes that toughness on to the next generation. Seed companies, which sell the same varieties across the whole country, cannot offer that kind of local adaptation.',
      'Fairmont’s seed library was started six years ago by a retired science teacher [[40]]named Rosa Delgado. Delgado,[[/]] who had saved seeds from her own garden for decades. She began with her own seeds [[41]]plus also[[/]] donations from neighbors. In its first year, the library lent about 300 packets. Last year, it lent more than 2,000. Volunteers now sort the returned seeds each fall, testing a few from every batch to make sure they still sprout. [[42]]The library is open from 9 a.m. to 8 p.m. on weekdays.[[/]]',
      'Not every packet comes back. Some gardeners forget; others’ crops fail. Delgado says that does not bother her. “Even a failed crop teaches you [[43]]something” she says.[[/]] “And the seeds that do come back are [[44]]a lot more tough and stronger than[[/]] the ones we started with.” She hopes that other libraries in the county will soon open seed collections of their own. Two have already asked her for advice.',
    ],
  },
  {
    id: 'p1e-6',
    title: 'Let the Night Be Dark',
    blocks: [
      '[[46]]Many towns are replacing their old streetlights with bright LED fixtures.[[/]] The new lights save energy, but towns should choose dimmer, warmer models and aim them downward. Glare from overly bright lights [[47]]bothers[[/]] drivers, making it harder, not easier, to see pedestrians at night. It also disrupts the animals that share our towns. Sea turtle hatchlings, which find the ocean by moving toward the brightest horizon, can wander inland toward streetlights instead. [[48]]Migrating birds use the stars to navigate, many become disoriented[[/]] by brightly lit skylines and circle buildings until they are exhausted. [[49]]Some birds migrate thousands of miles each year.[[/]]',
      'Better lighting need not cost more. Shielded, lower-intensity fixtures are priced about the same as the glaring models, and they use even less electricity. Because their light goes only where it is needed, a town can often install fewer of them. Flagstaff, Arizona, has required shielded outdoor lighting for decades, and its residents can still see the Milky Way from downtown. Visitors travel there to see stars that most Americans cannot see from home. [[50]]Other towns could do the same.[[/]]',
    ],
  },
];

const id = (n: number) => `p1e-${String(n).padStart(2, '0')}`;
const P1 = 'p1e-1', P2 = 'p1e-2', P3 = 'p1e-3', P4 = 'p1e-4', P5 = 'p1e-5', P6 = 'p1e-6';

export const PT1_ENGLISH: Question[] = [
  // ---- Passage I (informational, ~340 words) ----
  item(id(1), CSE, GRAM, [NC, 'transforms itself into', 'transforms, itself into', 'transforms itself; into'], 'B',
    'No punctuation belongs between a verb phrase and the prepositional phrase that completes it: “transforms itself into a night market.” The comma in A and the semicolon in D split the phrase; C splits the verb from its object.',
    { passage: P1, ref: 1, skill: 'Punctuation' }),
  item(id(2), POW, 'Given that all the choices are accurate, which one best explains why the neighbors wanted to start the market?',
    [NC, 'who lived within a block of the store,', 'who had met at a community meeting,', 'each of whom owned a pickup truck,'], 'A',
    'Only A gives a reason for starting a market: the neighbors wanted fresh produce without a long drive. The other choices describe the neighbors but do not explain their motive.',
    { passage: P1, ref: 2, skill: 'Topic Development' }),
  item(id(3), CSE, GRAM, [NC, 'Now, there being more than sixty', 'Now, more than sixty there is', 'Now, there are more than sixty'], 'D',
    'In a sentence beginning with “there,” the verb agrees with the subject that follows it. “More than sixty” (vendors) is plural, so the verb must be “are.” B creates a fragment, and C is awkward and keeps the singular verb.',
    { passage: P1, ref: 3, skill: 'Agreement' }),
  item(id(4), POW, 'Given that all the choices are accurate, which one most clearly supports the claim that the vendors are “as varied as the neighborhood itself”?',
    [NC, 'in a pair of large iron pans', 'until the last customer leaves', 'and sell them in paper boats'], 'A',
    'The claim is about the variety of the vendors. A recipe brought from Sichuan points to the sisters’ family background, adding to the range of people in the sentence (a retired machinist, a robotics team). The other choices describe how or when the dumplings are made or sold, which shows nothing about variety.',
    { passage: P1, ref: 4, skill: 'Topic Development' }),
  item(id(5), POW, 'The writer is considering deleting the highlighted sentence. Should the sentence be kept or deleted?',
    ['Deleted, because it repeats information given in the previous paragraph.', 'Deleted, because it shifts the focus away from the vendors described in the essay.',
      'Kept, because it introduces the idea of community that the rest of the paragraph develops.', 'Kept, because it explains how the organizers choose the market’s vendors.'], 'C',
    'The sentence states the paragraph’s main idea: residents come to see one another. The details that follow (families on blankets, teenagers in groups, older residents trading news, neighbors stopping to talk) all illustrate it. It says nothing about choosing vendors (D).',
    { passage: P1, ref: 5, skill: 'Topic Development' }),
  item(id(6), KLA, PRECISE, [NC, 'stampede', 'trespass', 'migrate'], 'A',
    '“Roam” means to move about without a fixed destination, which fits teenagers wandering from table to table. “Stampede” suggests a panicked rush, “trespass” means entering without permission, and “migrate” refers to seasonal movement from one region to another.',
    { passage: P1, ref: 6, skill: 'Word Choice' }),
  item(id(7), CSE, GRAM, [NC, 'sit in lawn chairs, watch the crowd,', 'sitting in lawn chairs, watching the crowd,', 'sit in lawn chairs; watch the crowd'], 'B',
    'The sentence lists three actions by the older residents. Parallel structure requires three matching verbs: “sit…, watch…, and trade news.” A adds an unnecessary subject (“they”), C uses participles that leave the sentence without a main verb, and D misuses a semicolon.',
    { passage: P1, ref: 7, skill: 'Sentence Structure' }),
  item(id(8), POW, TRANSITION, [NC, 'As a result,', 'Nevertheless,', 'In conclusion,'], 'A',
    'The preceding sentence says the market “has not been without problems,” and this sentence gives a specific problem, so “for example” is the logical transition. Nothing earlier causes the complaints (B), there is no contrast (C), and this is not a conclusion (D).',
    { passage: P1, ref: 8, skill: 'Transitions' }),
  item(id(9), CSE, GRAM, [NC, 'which', 'whose', 'who'], 'D',
    'The pronoun is the subject of the verb “direct” (the guards direct cars), so the subject form “who” is correct. “Whom” is an object form, and “which” is not used for people.',
    { passage: P1, ref: 9, skill: 'Pronouns' }),
  item(id(10), POW, 'Which choice most effectively concludes the paragraph by connecting the resolution of the problem to the market’s role in the neighborhood?',
    [NC, 'The crossing guards are paid from the vendors’ table fees.', 'Several of the neighbors who complained now run tables of their own.', 'Permits for events in the city must be renewed every year.'], 'C',
    'Choice C shows that former critics have become part of the market, linking the resolved dispute to the essay’s theme of the market as a neighborhood gathering place. The other choices add details without making that connection.',
    { passage: P1, ref: 10, skill: 'Organization' }),

  // ---- Passage II (informational, ~340 words) ----
  item(id(11), CSE, GRAM, [NC, 'a paper crane', 'then a crane emerges from it', 'the emerging of a crane'], 'B',
    'The colon introduces a list of three items: “a square of colored paper, a few careful creases, and a paper crane.” To keep the list parallel, the third item must be a noun phrase like the first two.',
    { passage: P2, ref: 11, skill: 'Sentence Structure' }),
  item(id(12), CSE, GRAM, [NC, 'begin', 'begun', 'beginning'], 'C',
    'After the helping verb “have,” the past participle is required: “have begun.” “Began” is the simple past form.',
    { passage: P2, ref: 12, skill: 'Verbs' }),
  item(id(13), POW, 'Which choice most effectively introduces the main idea of this paragraph?',
    [NC, 'Origami has been practiced for centuries.', 'Satellites are expensive to launch.', 'Some origami artists fold only a single uncut sheet.'], 'A',
    'The paragraph explains why folding attracts engineers: a large surface can collapse small and open in one motion. “The appeal is simple” announces that explanation. B and D concern origami as an art, and C is a detail that the paragraph does not develop.',
    { passage: P2, ref: 13, skill: 'Organization' }),
  item(id(14), CSE, GRAM, [NC, 'the Japanese, astrophysicist Koryo Miura', 'the Japanese astrophysicist Koryo Miura,', 'the Japanese astrophysicist Koryo Miura'], 'D',
    'The name “Koryo Miura” identifies which astrophysicist is meant, so it should not be set off with commas. C places a comma between the subject and its verb “developed.”',
    { passage: P2, ref: 14, skill: 'Punctuation' }),
  item(id(15), CSE, GRAM, [NC, 'who', 'whom', 'whose'], 'D',
    'The sentence needs a possessive (the satellite’s panels), so “whose” is correct. “Who’s” is a contraction of “who is.”',
    { passage: P2, ref: 15, skill: 'Pronouns' }),
  item(id(16), POW, TRANSITION, [NC, 'However,', 'For instance,', 'Instead,'], 'A',
    'The paragraph describes a second field, medicine, that uses folding the same way the space engineers did. “Similarly” signals that parallel. The paragraph does not contrast (B, D) or give an example of the previous claim (C).',
    { passage: P2, ref: 16, skill: 'Transitions' }),
  item(id(17), CSE, GRAM, [NC, 'designed with origami patterns can be compressed tightly and then', 'designed with origami patterns can be compressed tightly, and, then', 'designed with origami patterns can be compressed tightly. And then'], 'B',
    'The sentence has one subject (“Stents”) with two verbs (“can be compressed” and “spring”). No punctuation is needed before “and then.” A semicolon (A) must join two independent clauses, and D creates a fragment.',
    { passage: P2, ref: 17, skill: 'Punctuation' }),
  item(id(18), KLA, TONE, [NC, 'super automatically', 'on their own', 'all by themselves, like magic'], 'C',
    '“On their own” is clear and matches the essay’s informative, fairly formal tone. A, B, and D are casual or exaggerated.',
    { passage: P2, ref: 18, skill: 'Style and Tone' }),
  item(id(19), KLA, REDUNDANT, [NC, 'more common', 'more common and widespread in the future', 'common and more widespread ahead'], 'B',
    '“Will become” already refers to the future, and “common” and “widespread” mean nearly the same thing here. “More common” says it all.',
    { passage: P2, ref: 19, skill: 'Concision' }),
  item(id(20), POW, whole(20) + 'Suppose the writer’s goal had been to write an essay explaining how a traditional art has influenced modern technology. Would this essay accomplish that goal?',
    ['Yes, because it describes several engineering uses of origami folding patterns.', 'Yes, because it explains step by step how to fold a paper crane.',
      'No, because it focuses mainly on the history of origami in Japan.', 'No, because it discusses only one use of folding in medicine.'], 'A',
    'The essay presents origami-inspired satellite solar panels, medical stents, and self-folding materials—several ways a traditional art has shaped technology.',
    { passage: P2, skill: 'Topic Development' }),

  // ---- Passage III (narrative, ~340 words) ----
  item(id(21), KLA, REDUNDANT, [NC, 'controlled both the volume and the station', 'controlled, in both cases, the volume and the station alike', 'controlled both of the two settings, the volume and the station'], 'B',
    '“Both” already tells the reader that one knob handled two settings, so “adjusting them both” (A), “in both cases… alike” (C), and “both of the two” (D) repeat the idea.',
    { passage: P3, ref: 21, skill: 'Concision' }),
  item(id(22), CSE, GRAM, [NC, 'fills', 'filled', 'will fill'], 'C',
    'The simple past “filled” matches “turned” and correctly describes two habitual past actions in order. The past perfect “had filled” would place the filling before the turning on, which contradicts “before.”',
    { passage: P3, ref: 22, skill: 'Verbs' }),
  item(id(23), CSE, GRAM, [NC, 'that listed', 'listing them', 'and it listed'], 'A',
    '“Which listed” correctly begins a nonessential clause describing the farm reports, after a comma. “That” is not used after a comma for this kind of clause (B), C adds a pronoun with no clear purpose, and D creates an awkward compound with an unclear “it.”',
    { passage: P3, ref: 23, skill: 'Sentence Structure' }),
  item(id(24), KLA, 'Which choice best conveys how closely the grandmother paid attention to the farm reports?',
    [NC, 'as if her livelihood still depended on it.', 'while doing several other chores.', 'some of the time.'], 'B',
    'Listening “as if her livelihood still depended on it” shows intense attention even though she no longer farmed, and it fits the next sentence about her repeating the numbers. The other choices suggest casual or occasional listening.',
    { passage: P3, ref: 24, skill: 'Word Choice' }),
  item(id(25), KLA, 'Which choice most effectively combines the highlighted sentences?',
    [NC, 'complained constantly, about the radio, that it was boring, and loud.', 'complained. Constantly about the radio being boring and too loud.', 'complained constantly that the radio was boring and too loud.'], 'D',
    'D combines the two choppy sentences into one clear sentence without repeating “I said.” B adds unnecessary commas, and C creates a fragment.',
    { passage: P3, ref: 25, skill: 'Concision' }),
  item(id(26), CSE, GRAM, [NC, 'going', 'goes', 'go'], 'D',
    'The verbs in the series all follow “would”: she would “smile,” “turn,” and “go.” The base form “go” keeps the series parallel.',
    { passage: P3, ref: 26, skill: 'Sentence Structure' }),
  item(id(27), CSE, GRAM, [NC, 'and I asked for', 'asking for', 'I, asked for'], 'B',
    'As written, two independent clauses are joined by only a comma (a comma splice). Adding “and” correctly joins them. C makes it sound as though the aunts asked for the radio, and D keeps the splice.',
    { passage: P3, ref: 27, skill: 'Sentence Structure' }),
  item(id(28), CSE, GRAM, [NC, 'it’s dial still cracked.', 'its dial is still cracked.', 'it’s dial is still cracked.'], 'A',
    '“Its dial still cracked” is a descriptive phrase correctly attached with a comma, and “its” is the correct possessive. C creates a comma splice, and B and D use the contraction “it’s” (it is).',
    { passage: P3, ref: 28, skill: 'Punctuation' }),
  item(id(29), POW, 'The writer is considering deleting the highlighted sentence. Should the writer make this deletion?',
    ['Yes, because it contradicts the statement that the narrator rarely turns the radio on.', 'Yes, because it introduces information unrelated to the grandmother.',
      'No, because it shows that the narrator has come to value the radio in the way the grandmother did.', 'No, because it explains how the radio’s dial was damaged.'], 'C',
    'The sentence ends the essay by showing the narrator now chooses the farm report, echoing the grandmother’s habit and contrasting with the narrator’s childhood complaints. “Rarely” is not contradicted by “some mornings” (A).',
    { passage: P3, ref: 29, skill: 'Topic Development' }),
  item(id(30), POW, whole(30) + 'The writer wants to add the following sentence to the essay:\n“I did not understand then that the voice on the radio was a kind of company.”\nThe sentence would most logically be placed at the end of Paragraph:',
    ['1.', '2.', '3.', '4.'], 'C',
    'Paragraph 3 describes the narrator’s childhood complaints and afternoons listening to the announcer through the screen door. A sentence reflecting on what the narrator “did not understand then” fits best right after that scene.',
    { passage: P3, skill: 'Organization' }),

  // ---- Passage IV (informational, ~185 words) ----
  item(id(31), CSE, GRAM, [NC, 'sitting', 'have sat', 'has been sitting'], 'C',
    'The subject is “most of these logbooks,” which is plural, so the verb must be “have sat.” A and D are singular, and B leaves the sentence without a main verb.',
    { passage: P4, ref: 31, skill: 'Agreement' }),
  item(id(32), KLA, PRECISE, [NC, 'dig', 'excavate', 'quarry'], 'A',
    'To “mine” a source for data is a precise, common expression for searching it for useful information. The other words refer only to physically digging.',
    { passage: P4, ref: 32, skill: 'Word Choice' }),
  item(id(33), POW, 'Which choice most clearly explains why the logbooks are valuable to climate scientists?',
    [NC, 'many of the logbooks have leather covers', 'the keepers often lived alone for months', 'records like these let researchers study storms over a much longer period'], 'D',
    'The sentence begins by noting that modern instruments cover only a short time. D completes that thought: older records extend the span scientists can study. The other choices do not explain the logbooks’ scientific value.',
    { passage: P4, ref: 33, skill: 'Topic Development' }),
  item(id(34), POW, TRANSITION, [NC, 'So far,', 'In contrast,', 'Similarly,'], 'B',
    'The sentence reports progress to date, so “So far” fits. Nothing in the previous paragraph causes this result (A), contrasts with it (C), or resembles it (D).',
    { passage: P4, ref: 34, skill: 'Transitions' }),
  item(id(35), CSE, GRAM, [NC, 'effecting', 'affect', 'have effected'], 'C',
    'The verb meaning “to influence” is “affect.” As a verb, “effect” means “to bring about.” D also breaks agreement with “changes… may.”',
    { passage: P4, ref: 35, skill: 'Word Usage' }),

  // ---- Passage V (informational, ~340 words; occupies the field-test position) ----
  item(id(36), CSE, GRAM, [NC, 'sit', 'sitting', 'have sat'], 'A',
    'In this inverted sentence, the subject comes after the verb: “a wooden cabinet… sits.” A singular subject takes the singular verb “sits.”',
    { passage: P5, ref: 36, skill: 'Agreement' }),
  item(id(37), CSE, GRAM, [NC, 'it holds seeds—tomato, bean, squash, and sunflower seeds—', 'it holds seeds, tomato, bean, squash, and sunflower seeds', 'it holds: seeds, tomato, bean, squash, and sunflower seeds,'], 'B',
    'A pair of dashes sets off the list that renames “seeds” and lets the sentence continue with “that patrons can borrow.” A semicolon (A) must separate independent clauses, C blurs the list into the sentence, and a colon cannot come between a verb and its object (D).',
    { passage: P5, ref: 37, skill: 'Punctuation' }),
  item(id(38), CSE, GRAM, [NC, 'returning', 'will have returned', 'returns'], 'D',
    'The other verbs in the series, “checks out” and “plants,” are in the present tense, so “returns” keeps the tense consistent.',
    { passage: P5, ref: 38, skill: 'Verbs' }),
  item(id(39), POW, TRANSITION, [NC, 'In contrast,', 'For example,', 'Nonetheless,'], 'A',
    '“Over time” correctly signals that the adaptation happens gradually as the cycle repeats. There is no contrast or example here.',
    { passage: P5, ref: 39, skill: 'Transitions' }),
  item(id(40), CSE, GRAM, [NC, 'named Rosa Delgado,', 'named Rosa Delgado. She,', 'named, Rosa Delgado,'], 'B',
    'As written, “Delgado, who had saved seeds from her own garden for decades” is a fragment. Joining it to the previous sentence with a comma makes the “who” clause describe Rosa Delgado.',
    { passage: P5, ref: 40, skill: 'Sentence Structure' }),
  item(id(41), KLA, REDUNDANT, [NC, 'and also additionally', 'and', 'plus additionally'], 'C',
    '“Plus also” and the other options say the same thing twice. The simple conjunction “and” is enough.',
    { passage: P5, ref: 41, skill: 'Concision' }),
  item(id(42), POW, 'The writer is considering deleting the highlighted sentence. Should the writer make this deletion?',
    ['Yes, because it interrupts the paragraph’s discussion of the seed library’s origin and growth with an unrelated detail.', 'Yes, because it repeats information stated earlier in the essay.',
      'No, because it explains why the library lent more packets last year.', 'No, because it provides details that are needed to understand the next paragraph.'], 'A',
    'The paragraph traces the library’s founding and growth in lending. The library’s hours do not relate to that focus.',
    { passage: P5, ref: 42, skill: 'Topic Development' }),
  item(id(43), CSE, GRAM, [NC, 'something”, she says.', 'something,” she says.', 'something.” She says.'], 'C',
    'When a quotation is followed by a speaker tag, a comma ends the quoted words and goes inside the closing quotation marks.',
    { passage: P5, ref: 43, skill: 'Punctuation' }),
  item(id(44), CSE, GRAM, [NC, 'more tougher than', 'the toughest of', 'tougher than'], 'D',
    'One-syllable adjectives form the comparative with “-er,” so the correct form is “tougher than.” “A lot more tough and stronger” is wordy and mixes forms, and “more tougher” is a double comparative.',
    { passage: P5, ref: 44, skill: 'Modifiers' }),
  item(id(45), POW, whole(45) + 'Suppose the writer’s goal had been to describe how a community resource works and how it has grown. Would this essay accomplish that goal?',
    ['Yes, because it argues that every town should start a seed library.', 'Yes, because it explains how the seed library operates and describes the growth in its lending.',
      'No, because it focuses mainly on Delgado’s career as a science teacher.', 'No, because it never explains how patrons borrow seeds.'], 'B',
    'The essay explains the borrow-plant-return cycle and reports growth from about 300 to more than 2,000 packets a year. It reports Delgado’s hope for other libraries but does not argue that every town should have one (A).',
    { passage: P5, skill: 'Topic Development' }),

  // ---- Passage VI (argumentative, ~185 words) ----
  item(id(46), POW, 'Given that all the choices are accurate, which one most effectively sets up the claim the writer makes in the next sentence?',
    [NC, 'Streetlights were first powered by gas in the 1800s.', 'LED bulbs are available in many colors.', 'Some towns have more streetlights than others.'], 'A',
    'The next sentence argues about which new lights towns should choose. A introduces that situation: towns are already replacing their lights. The other choices are unrelated to the choice the writer goes on to discuss.',
    { passage: P6, ref: 46, skill: 'Topic Development' }),
  item(id(47), KLA, PRECISE, [NC, 'blinds', 'annoys', 'worries'], 'B',
    'The sentence says glare makes it harder to see pedestrians, so the precise word is “blinds,” which names that effect on vision. “Bothers,” “annoys,” and “worries” describe feelings, not reduced visibility.',
    { passage: P6, ref: 47, skill: 'Word Choice' }),
  item(id(48), CSE, GRAM, [NC, 'Migrating birds use the stars to navigate, and many of them, become disoriented', 'Migrating birds, using the stars to navigate many become disoriented', 'Because migrating birds use the stars to navigate, many become disoriented'], 'D',
    'As written, two independent clauses are joined by only a comma. D makes the first clause dependent, which also shows the cause-and-effect relationship. B puts a comma between subject and verb, and C needs a comma after “navigate” and leaves the sentence garbled.',
    { passage: P6, ref: 48, skill: 'Sentence Structure' }),
  item(id(49), POW, 'The writer is considering deleting the highlighted sentence. Should the sentence be kept or deleted?',
    ['Kept, because it explains why birds need the stars to navigate.', 'Kept, because it supports the claim that glare endangers drivers.',
      'Deleted, because it adds a loosely related fact that does not support the writer’s argument about lighting.', 'Deleted, because it contradicts the claim that birds use the stars to navigate.'], 'C',
    'The paragraph argues that bright lights harm drivers and wildlife. How far birds migrate does not support that argument, so the sentence distracts from it. It does not explain navigation (A) or relate to drivers (B), and it does not contradict anything (D).',
    { passage: P6, ref: 49, skill: 'Topic Development' }),
  item(id(50), POW, 'Which choice most effectively concludes the essay by restating the writer’s main claim?',
    [NC, 'Arizona is home to several large observatories.', 'Some residents prefer brighter lights.', 'By choosing shielded, warmer lights, other towns could keep their streets safe and their skies dark.'], 'D',
    'D returns to the claim stated at the start—towns should choose dimmer, shielded lights—and ties it to both benefits the essay discusses: safety and dark skies. A is vague, B is an unrelated fact, and C undercuts the argument without answering it.',
    { passage: P6, ref: 50, skill: 'Organization' }),
];

/** Items in the field-test position: on test day these would be unscored and unlabeled. */
export const PT1_ENGLISH_FIELD_TEST = PT1_ENGLISH.filter((q) => q.passage === P5).map((q) => q.id);
