import type { SectionDef } from '../types';

/* Section directions, written for this simulator (paraphrased, not copied) from the official test directions in
 * Preparing for the ACT Test 2025–2026 and the ACT Gateway Quick Tool Guide. Counts and times come from
 * official.ts and are checked by tests/content.test.ts. */

type Base = Pick<SectionDef, 'directions' | 'instructions' | 'instructionsList' | 'minutes' | 'calculator' | 'title' | 'subject'>;

const scratch = 'You may use scratch paper on this test. You will turn it in to the room supervisor when testing is over.';

export const ENGLISH: Base = {
  subject: 'english', title: 'English', minutes: 35, calculator: false,
  directions: [
    'The next screen in this section contains instructions about the English test. It is not one of the scored questions. You can go back to the instructions at any time by selecting the **Index** icon and then **Instructions**.',
    scratch,
    'The timer will start when you select **Next** to begin the English test.',
  ],
  instructions: [
    'English Test—{n} questions',
    'In the passages that follow, certain words and phrases are underlined. When a question refers to an underlined portion, that portion is also highlighted. Each question on the right side of the screen tells you what to consider and offers alternatives to the highlighted text. Choose the best answer to each question. If you think the original version is best, choose “No Change.”',
    'You will also find questions about a section of a passage or about the passage as a whole. These questions do not refer to an underlined portion; they are identified by a number in square brackets [ ] within the passage or by a note above the question.',
    'Read each passage through once before answering its questions. For many questions, you will need to read a few sentences beyond the highlighted text to decide on the best answer.',
  ],
};

export const MATH: Base = {
  subject: 'math', title: 'Mathematics', minutes: 50, calculator: true,
  directions: [
    'The next screen in this section contains instructions about the Mathematics test. It is not one of the scored questions. You can go back to the instructions at any time by selecting the **Index** icon and then **Instructions**.',
    'You may use a calculator on this test. A calculator is built into the testing screen: select **Calculator** while you are on a question. You may also bring your own calculator if it is permitted by the ACT Calculator Policy; checking that it is permitted is your responsibility, and staff may inspect it.',
    'A calculator may be used on the mathematics test only. Do not share a calculator with anyone.',
    scratch,
    'The timer will start when you select **Next** to begin the Mathematics test.',
  ],
  instructions: [
    'Mathematics Test—{n} questions',
    'Solve each problem, choose the correct answer, and select your answer.',
    'Do not spend too long on any one problem. Answer as many as you can; you may come back to questions in the time you have left.',
    'You may use a calculator on any problem you choose, but some problems are best done without one.',
    'Note: Unless a problem states otherwise, assume all of the following.',
  ],
  instructionsList: [
    'Illustrative figures are **not** necessarily drawn to scale.',
    'Geometric figures lie in a plane.',
    'The word “line” indicates a straight line.',
    'The word “average” indicates arithmetic mean.',
  ],
};

export const READING: Base = {
  subject: 'reading', title: 'Reading', minutes: 40, calculator: false,
  directions: [
    'The next screen in this section contains instructions about the Reading test. It is not one of the scored questions. You can go back to the instructions at any time by selecting the **Index** icon and then **Instructions**.',
    scratch,
    'The timer will start when you select **Next** to begin the Reading test.',
  ],
  instructions: [
    'Reading Test—{n} questions',
    'This test has several passages, and each passage comes with several questions. (Some passages are presented together in one scrolling window; their questions refer to Passage A, Passage B, or both passages.) After you read a passage, choose the best answer to each question and select it. You may look back at the passages as often as you need to.',
  ],
};

export const SCIENCE: Base = {
  subject: 'science', title: 'Science', minutes: 40, calculator: false,
  directions: [
    'The next screen in this section contains instructions about the Science test. It is not one of the scored questions. You can go back to the instructions at any time by selecting the **Index** icon and then **Instructions**.',
    scratch,
    'The timer will start when you select **Next** to begin the Science test.',
  ],
  instructions: [
    'Science Test—{n} questions',
    'This test contains several passages, each followed by several questions. After reading a passage, choose the best answer to each question. You may refer to the passages as often as necessary.',
    'You are **not** permitted to use a calculator on this test.',
  ],
};

export const WRITING: Base = {
  subject: 'writing', title: 'Writing', minutes: 40, calculator: false,
  directions: [
    'The next screen explains how the Writing test works. It is not part of your essay. You can return to it at any time by selecting the **Index** icon and then selecting **Instructions**.',
    scratch,
    'The timer will start when you select **Next** to begin the Writing test.',
  ],
  instructions: [
    'This is a test of your writing skills. You will have {time} to read the prompt, plan, and write an essay in English. Before you begin, read all the material on the next screens carefully so that you understand exactly what you are being asked to do.',
    'Your essay will be judged on the evidence it provides of your ability to analyze the issue and the perspectives, state and develop your own perspective, organize your ideas logically, and communicate clearly using effective language and conventions.',
    'Use the Planning screen to organize your thoughts. You will type your essay on the screen after it. Select **Next** to continue.',
  ],
};
