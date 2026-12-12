import type { WritingPrompt } from '../types';

/* Original Writing prompts in the issue-and-perspectives format. */

const TASK_BULLETS = [
  'state your own perspective clearly and explain how it relates to at least one of the perspectives given',
  'support your ideas with reasoning and specific examples',
  'organize your essay so that your ideas follow logically',
  'write clearly, following the conventions of standard written English',
];

export const PT1_WRITING: WritingPrompt = {
  title: 'Required Service',
  intro: 'Many high schools now require students to complete a set number of community service hours before they can graduate. Supporters say such programs build a sense of civic responsibility and connect young people with the communities around them. Critics respond that required volunteering is a contradiction in terms, and that it adds one more burden for students who already hold jobs or care for family members. As schools look for ways to prepare students for public life, it is worth asking whether service should be a requirement at all.',
  perspectives: [
    'Requiring service is the only way to make sure that every student—not just those with free time and the right connections—gains the experience of helping others.',
    'Service that is forced loses its meaning. Schools should encourage volunteering through recognition and opportunity, not mandates.',
    'The real question is not whether service is required but what counts as service. Paid work, caring for younger siblings, and other responsibilities teach the same lessons and should qualify.',
  ],
  task: [
    'Write a unified, coherent essay about whether high schools should require community service for graduation. In your essay, be sure to:',
    ...TASK_BULLETS,
    'Your perspective may agree fully or partly with any of the perspectives given, or it may be completely different.',
  ],
};

export const PT2_WRITING: WritingPrompt = {
  title: 'Phones at School',
  intro: 'Most high school students now carry a smartphone. Some schools ban phones for the entire school day, collecting them at the door or requiring that they stay in lockers. Others allow phones between classes or leave the decision to individual teachers. Supporters of strict limits point to distraction and social pressure; opponents point to safety, convenience, and the value of learning to manage technology. As phones become part of nearly every aspect of daily life, schools must decide what role, if any, they should play during the school day.',
  perspectives: [
    'Phones should be put away for the whole school day. Students cannot give their full attention to learning, or to one another, while a device is competing for it.',
    'Schools should teach responsible phone use rather than ban phones. Students will face the same distractions as adults, and school is the place to practice managing them.',
    'Rules about phones should be set by families, not schools. Parents are in the best position to decide when their children need to be reachable.',
  ],
  task: [
    'Write a unified, coherent essay about the role phones should play during the school day. In your essay, be sure to:',
    ...TASK_BULLETS,
    'Your perspective may agree fully or partly with any of the perspectives given, or it may be completely different.',
  ],
};
