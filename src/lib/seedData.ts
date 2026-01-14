export const seedUnits = [
  {
    title: 'Unit 1: Basics',
    order: 1,
    lessons: [
      {
        title: 'Hello & Introductions',
        topic: 'Greetings',
        description: 'Say hello and introduce yourself politely.',
        order: 1,
        points: [
          'Hello / Hi',
          'My name is…',
          'Nice to meet you.',
        ],
      },
      {
        title: 'Asking Simple Questions',
        topic: 'Questions',
        description: 'Ask common questions in everyday conversations.',
        order: 2,
        points: [
          'How are you?',
          'Where are you from?',
          'What do you do?',
        ],
      },
    ],
  },
  {
    title: 'Unit 2: Daily Life',
    order: 2,
    lessons: [
      {
        title: 'Daily Routine',
        topic: 'Daily Life',
        description: 'Talk about what you do every day.',
        order: 1,
        points: [
          'I wake up at…',
          'I go to work/school.',
          'I usually…',
        ],
      },
    ],
  },
] as const;
