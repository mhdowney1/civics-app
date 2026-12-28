// Answer-first guide pages for search engines and AI answer engines.
// Each guide opens with a short, direct answer, then supporting detail and FAQs.
// Keep facts in line with the USCIS 2025 civics test rules and bump `updated`
// whenever a guide changes.

export interface GuideLink {
  href: string
  label: string
}

export interface GuideSection {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
  links?: GuideLink[]
}

export interface GuideFaq {
  q: string
  a: string
}

export interface Guide {
  slug: string
  title: string
  metaTitle: string
  metaDescription: string
  answer: string
  sections: GuideSection[]
  faqs: GuideFaq[]
  updated: string // YYYY-MM-DD
}

export const GUIDES_UPDATED = '2026-12-21'

export const SITE_TAGLINE =
  'Civics Study is the oral-format practice tool for the 128-question 2025 civics test.'

// Links to the official question pages, by question number.
function q(id: number, label: string): GuideLink {
  return { href: `/civics-questions/${id}`, label: `#${id} ${label}` }
}

export const GUIDES: Guide[] = [
  {
    slug: 'how-to-practice-oral-civics-test',
    title: 'How to practice for the oral US civics test',
    metaTitle: 'How to Practice for the Oral Citizenship Civics Test (2025 Test)',
    metaDescription:
      'The USCIS civics test is oral, so practice by hearing each question and answering out loud. A simple routine for the 128-question 2025 test.',
    answer:
      'The civics test is oral: a USCIS officer reads each question and you answer out loud in English. The most effective way to practice is the same way. Hear or read one question at a time, say your answer aloud before checking it, and keep reviewing the questions you miss until you can answer them without hesitating.',
    sections: [
      {
        heading: 'What the test actually looks like',
        paragraphs: [
          'The civics test happens during your naturalization interview, along with the review of your Form N-400 and the reading and writing tests. The officer reads a question from the official list of 128 and waits for your answer. There is no paper, no screen and no list of options. You hear the question, you say an answer, and the officer marks it right or wrong.',
          'On the 2025 test the officer asks up to 20 questions and stops as soon as you reach 12 correct or 9 incorrect. Questions come in random order and jump between topics, so you might go from the Bill of Rights to the Civil War to a national holiday in three questions.',
        ],
      },
      {
        heading: 'Why multiple choice is not enough',
        paragraphs: [
          'Most study apps use multiple choice or flashcards. Those help you recognize the right answer, but at the interview there are no options to pick from. You have to recall an answer and say it clearly to an officer. Practicing out loud trains that exact skill.',
          'Recognizing an answer and producing it are different kinds of memory. Many people who score well on a multiple choice quiz freeze when they have to come up with the words on their own, especially in a second language and in front of a government officer. Saying answers aloud every day closes that gap.',
        ],
      },
      {
        heading: 'A simple daily routine',
        bullets: [
          'Study 10 to 15 minutes a day rather than cramming once a week.',
          'Go one question at a time. Say your answer out loud before you look.',
          'Mark each question as confident or needs practice, and spend most of your time on the second group.',
          'Learn one accepted answer well. Any answer on the official list counts, so you do not need to memorize every option.',
          'Look up the answers that depend on where you live, such as your senators, your representative and your governor.',
          'Once a week, take a full mock interview: up to 20 random questions, stopping at 12 correct or 9 wrong, the same as the real test.',
        ],
      },
      {
        heading: 'Pick the easiest answer to say',
        paragraphs: [
          'Many questions have several accepted answers. Choose the one that is shortest and easiest for you to pronounce, and practice only that one. For "What is one power of Congress?" saying "writes laws" is enough. For "Name one war fought by the United States in the 1800s" the "Civil War" is easier to remember than the Mexican-American War.',
          'Some questions ask for two or three items, such as two Cabinet positions or three national holidays. Pick your set once and say it the same way every time so it becomes automatic.',
        ],
        links: [
          q(20, 'One power of Congress'),
          q(48, 'Two Cabinet-level positions'),
          q(81, 'Five of the 13 original states'),
          q(126, 'Three national holidays'),
        ],
      },
      {
        heading: 'Learn the answers that depend on where you live',
        paragraphs: [
          'A few questions have no fixed answer. Your U.S. senators, your representative in the House, your governor and your state capital depend on your address. The current President, Vice President, Speaker of the House and Chief Justice can change after an election or a vote. Look these up shortly before your interview, using the USCIS test updates page or a ZIP code lookup.',
        ],
        links: [
          q(23, 'One of your U.S. senators'),
          q(29, 'Your U.S. representative'),
          q(61, 'Your governor'),
          q(62, 'Your state capital'),
          q(38, 'The President'),
          q(30, 'The Speaker of the House'),
        ],
      },
      {
        heading: 'Practice understanding, not just answering',
        paragraphs: [
          'The officer will not read the questions the way an app voice does. Accents, speed and phrasing vary. Practice listening to each question without reading it first, and get used to hearing the key words: "name one", "what is", "who", "why". If you can tell what kind of answer a question wants, you can often answer even when you miss a word.',
          'If English is your second language, it also helps to practice at normal speed and then slower. Civics Study lets you replay any question, which is the closest you can get to asking an officer to repeat it.',
        ],
      },
      {
        heading: 'In the week before your interview',
        bullets: [
          'Run a mock interview every day and aim to pass with room to spare.',
          'Re-check the answers that change, such as the current President, Vice President and Speaker of the House.',
          'Practice answering in short, clear phrases. A complete sentence is not required.',
          'Review the questions you have missed most often, not the whole list.',
          'Read your Form N-400 again. The officer will ask about it, and the same interview also tests your spoken English.',
        ],
      },
      {
        heading: 'On the day',
        paragraphs: [
          'Listen to the whole question before you answer. If you did not understand it, ask the officer to repeat it. Answer with the short phrase you practiced. If you realize you made a mistake, say so and give the right answer straight away. One wrong answer does not end the test: on the 2025 test you can miss up to 8 and still pass.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Is the US citizenship civics test oral or written?',
        a: 'The civics test is oral. A USCIS officer asks the questions and you answer out loud in English. There is no multiple choice. The reading and writing parts of the English test are separate.',
      },
      {
        q: 'Do I need to answer in a full sentence?',
        a: 'No. A short answer that matches one of the accepted answers is enough. For example, for "What is the supreme law of the land?" you can simply say "the Constitution."',
      },
      {
        q: 'Can I ask the officer to repeat a question?',
        a: 'Yes. If you did not hear or understand a question, you can politely ask the officer to repeat it.',
      },
      {
        q: 'How long should I study for the civics test?',
        a: 'It depends on how much you already know, but most people need several weeks of short daily practice to be ready for all 128 questions. Start as soon as you file Form N-400 rather than waiting for your interview notice.',
      },
      {
        q: 'Does my answer have to match the official wording exactly?',
        a: 'No. The officer accepts an answer that means the same thing as one on the official list. Saying the answer clearly matters more than matching every word.',
      },
    ],
    updated: GUIDES_UPDATED,
  },
  {
    slug: '2025-civics-test-changes',
    title: 'What changed in the 2025 civics test',
    metaTitle: '2025 Civics Test Changes: 128 Questions, 20 Asked, 12 to Pass',
    metaDescription:
      'The 2025 USCIS civics test has 128 questions, up to 20 asked and 12 correct to pass. Who takes it and how it differs from the 2008 test.',
    answer:
      'The 2025 civics test applies to anyone who filed Form N-400 on or after October 20, 2025. The question list grew from 100 to 128, the officer asks up to 20 questions instead of 10, and you need 12 correct to pass instead of 6. The officer stops as soon as you reach 12 correct or 9 incorrect.',
    sections: [
      {
        heading: '2008 test vs 2025 test',
        bullets: [
          'Who takes it: 2008 test if you filed before October 20, 2025; 2025 test if you filed on or after that date.',
          'Question list: 100 questions (2008) vs 128 questions (2025).',
          'Questions asked: up to 10 (2008) vs up to 20 (2025).',
          'To pass: 6 correct (2008) vs 12 correct (2025).',
          'Test ends early: at 6 correct or 5 wrong (2008) vs at 12 correct or 9 wrong (2025).',
        ],
        links: [{ href: '/which-civics-test', label: 'Check which test you take' }],
      },
      {
        heading: 'Why it changed',
        paragraphs: [
          'USCIS announced the 2025 test in a Federal Register notice on September 18, 2025, as part of a wider update to naturalization standards. A version of this longer test was briefly used in 2020 and 2021 and then withdrawn. The 2025 test brings back a longer format with a new list of 128 questions.',
        ],
      },
      {
        heading: 'What is new in the question list',
        paragraphs: [
          'Most of the 100 questions from the 2008 list are still there, sometimes with different wording or answers. The new questions go deeper into the founding documents, the Constitution\'s structure and American history. Some ask why something is the way it is, not just what it is. For example, you may be asked why the Electoral College matters, why Supreme Court justices serve for life, or why each state has two senators.',
        ],
        links: [
          q(49, 'Why the Electoral College is important'),
          q(56, 'Why justices serve for life'),
          q(28, 'Why each state has two senators'),
        ],
      },
      {
        heading: 'What stayed the same',
        bullets: [
          'The civics test is still oral and in English, unless you qualify for an exemption.',
          'You still pass with 60% correct.',
          'The 65/20 special consideration still exists: 10 questions from a set of 20, with 6 correct to pass.',
          'The reading, writing and speaking parts of the English test did not change.',
          'If you do not pass, you still get one re-test on the part you failed.',
        ],
      },
      {
        heading: 'How to tell which test you will take',
        paragraphs: [
          'It depends only on the date your Form N-400 was filed, not your interview date. Check the filing date on your receipt notice. On or after October 20, 2025 means the 2025 test. If you filed before that date, you take the 2008 test even if your interview is in 2026 or later.',
        ],
      },
      {
        heading: 'How to study for the 2025 test',
        bullets: [
          'Study the 2025 list of 128 questions. Old 100-question study guides and apps are out of date if you filed on or after October 20, 2025.',
          'Expect to answer more questions in a row. Practice full 20-question mock interviews so the length does not surprise you.',
          'Spend extra time on the "why" questions. They usually have one or two accepted answers, so a short, clear phrase is enough.',
          'Remember the early stop. Twelve correct answers ends the test with a pass, so a confident start helps.',
        ],
      },
      {
        heading: 'Answers that change',
        paragraphs: [
          'Some 2025 questions ask about people in office now. USCIS keeps the current answers on its test updates page, and the officer expects the answer that is correct on the day of your interview. Others depend on where you live. Check all of these in the week before your interview.',
        ],
        links: [
          q(38, 'The President now'),
          q(39, 'The Vice President now'),
          q(30, 'The Speaker of the House now'),
          q(57, 'The Chief Justice now'),
          q(23, 'One of your U.S. senators now'),
          q(61, 'Your governor now'),
        ],
      },
    ],
    faqs: [
      {
        q: 'How many questions are on the 2025 civics test?',
        a: 'There are 128 official questions. The officer asks up to 20 of them during your interview.',
      },
      {
        q: 'How many do I need to get right on the 2025 civics test?',
        a: 'You need 12 correct answers to pass. The officer stops asking once you reach 12 correct or 9 incorrect.',
      },
      {
        q: 'I filed before October 20, 2025. Which test do I take?',
        a: 'You take the 2008 civics test: up to 10 questions from a list of 100, with 6 correct to pass.',
      },
      {
        q: 'Is the 2025 test harder than the 2008 test?',
        a: 'There are more questions to learn and you answer more of them at the interview, but the pass mark is still 60%. Most people find it takes longer to prepare, not that the questions themselves are much harder.',
      },
      {
        q: 'Where can I find the official 2025 question list?',
        a: 'USCIS publishes the 128 questions and answers on uscis.gov, in English and Spanish. Civics Study uses the same list and links each question to its official answers.',
      },
      {
        q: 'Is the 65/20 list the same on both tests?',
        a: 'No. Each test has its own 20 marked questions. Use the list that matches the test you take, which depends on your Form N-400 filing date.',
      },
    ],
    updated: GUIDES_UPDATED,
  },
  {
    slug: 'how-many-questions-on-civics-test',
    title: 'How many questions are on the citizenship civics test?',
    metaTitle: 'How Many Questions Are on the Citizenship Civics Test? (2025 Test)',
    metaDescription:
      'There are 128 official civics questions. The officer asks up to 20 and you need 12 correct to pass. How scoring and early stopping work.',
    answer:
      'On the 2025 civics test there are 128 official questions. At your naturalization interview the officer asks up to 20 of them, and you need 12 correct to pass. The officer stops as soon as you reach 12 correct (you pass) or 9 incorrect (you do not pass), so many people answer fewer than 20.',
    sections: [
      {
        heading: 'How the scoring works',
        bullets: [
          'Questions are chosen from the official list of 128.',
          'Any answer on the official accepted-answer list counts as correct.',
          'Reach 12 correct and the civics test ends with a pass.',
          'Reach 9 incorrect and the civics test ends without a pass.',
          'If you are 65 or older with 20 or more years as a permanent resident, you are asked 10 questions from a set of 20 and need 6 correct.',
        ],
      },
      {
        heading: 'How the 128 questions are organized',
        paragraphs: [
          'The official list is split into three parts: American Government, American History, and Symbols and Holidays. Civics Study groups them into the same eight topics USCIS uses:',
        ],
        bullets: [
          'Principles of American Government: 15 questions',
          'System of Government: 47 questions',
          'Rights and Responsibilities: 10 questions',
          'Colonial Period and Independence: 17 questions',
          'The 1800s: 10 questions',
          'Recent American History and Other Important Historical Information: 19 questions',
          'Symbols: 6 questions',
          'Holidays: 4 questions',
        ],
      },
      {
        heading: 'What the early stop means for you',
        paragraphs: [
          'Because the officer stops at 12 correct, a strong start can end the test quickly. If you answer your first 12 questions correctly, you are done after 12. If you miss a few, the officer keeps going until you reach 12 correct, up to the 20-question limit.',
          'The officer also stops at 9 incorrect, because at that point 12 correct is no longer possible within 20 questions. In practice, you can miss up to 8 questions and still pass.',
        ],
      },
      {
        heading: 'Three example interviews',
        bullets: [
          'You answer the first 12 correctly. The test ends after 12 questions and you pass.',
          'You miss 3 along the way. You reach 12 correct on question 15 and pass.',
          'You miss 9 questions before reaching 12 correct. The test ends at your ninth wrong answer and you have not passed, so USCIS schedules a re-test.',
        ],
      },
      {
        heading: 'What this means for studying',
        paragraphs: [
          'Because questions are random, you need to be ready for all 128, not just a favorite few. The early stop means a strong start matters: if you answer the first 12 correctly, you are done.',
          'System of Government is by far the largest topic, with 47 questions, so it is likely to come up several times in your interview. It is a good place to start.',
        ],
        links: [
          { href: '/civics-questions', label: 'Browse all 128 questions by topic' },
        ],
      },
      {
        heading: 'The English test is separate',
        paragraphs: [
          'The civics questions are only one part of the naturalization test. Most applicants also take an English test with three parts: reading one of three sentences out loud, writing one of three sentences the officer reads to you, and speaking, which the officer judges from your answers during the whole interview. The civics questions do not count toward the English score, and the English test does not count toward civics.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Will I be asked all 20 questions?',
        a: 'Not always. The officer stops once you have 12 correct or 9 incorrect, so you are only asked all 20 if the result is still undecided.',
      },
      {
        q: 'Are the questions multiple choice?',
        a: 'No. The officer asks each question out loud and you answer out loud.',
      },
      {
        q: 'How many questions can I get wrong and still pass?',
        a: 'Up to 8. On the 2025 test the officer stops at 9 incorrect, which means you have not passed.',
      },
      {
        q: 'How many questions were on the old test?',
        a: 'The 2008 test had a list of 100 questions. The officer asked up to 10 and you needed 6 correct. It still applies to people who filed Form N-400 before October 20, 2025.',
      },
      {
        q: 'Which questions come up most often?',
        a: 'None. The officer chooses at random from the full list, so every question has the same chance. That is why it is worth preparing all 128 rather than guessing which ones will be asked.',
      },
    ],
    updated: GUIDES_UPDATED,
  },
  {
    slug: '65-20-rule',
    title: 'The 65/20 rule for the civics test',
    metaTitle: 'The 65/20 Rule for the Citizenship Civics Test Explained',
    metaDescription:
      'If you are 65+ and a permanent resident for 20+ years, you study 20 marked civics questions, are asked 10 and need 6 correct.',
    answer:
      'If you are 65 or older and have been a lawful permanent resident for 20 or more years when you file Form N-400, you qualify for special consideration on the civics test. You only study 20 specially marked questions. The officer asks 10 of them and you need 6 correct to pass, and you may take the civics test in the language of your choice with an interpreter.',
    sections: [
      {
        heading: 'Who qualifies',
        bullets: [
          'You are 65 or older at the time you file Form N-400.',
          'You have been a lawful permanent resident (green card holder) for at least 20 years at that time.',
        ],
        paragraphs: [
          'Both conditions are measured on the day you file, not on the day of your interview. If you are close to qualifying, it can be worth waiting to file until you meet both.',
        ],
      },
      {
        heading: 'An example',
        paragraphs: [
          'Maria turned 66 in March 2026 and got her green card in 2004. When she filed Form N-400 in June 2026 she was 66 and had been a permanent resident for 22 years, so she qualifies. Her husband got his green card the same year but was 63 when he filed his own N-400 the same day. He does not qualify and takes the regular test.',
        ],
      },
      {
        heading: 'How the 65/20 test works',
        bullets: [
          'Study list: the 20 questions marked with an asterisk on the official list.',
          'Questions asked: 10.',
          'To pass: 6 correct.',
          'Language: you may take the civics test in your own language with an interpreter.',
        ],
      },
      {
        heading: 'The 20 questions on the 65/20 list',
        paragraphs: [
          'These are the 20 questions marked with an asterisk on the 2025 list. Each link shows the official answers and a short explanation.',
        ],
        links: [
          q(2, 'The supreme law of the land'),
          q(7, 'How many amendments the Constitution has'),
          q(12, 'The economic system'),
          q(20, 'One power of Congress'),
          q(30, 'The Speaker of the House now'),
          q(36, 'How many years the President is elected for'),
          q(38, 'The President now'),
          q(39, 'The Vice President now'),
          q(44, 'Who vetoes bills'),
          q(52, 'The highest court'),
          q(61, 'Your governor now'),
          q(66, 'Loyalty in the Pledge of Allegiance'),
          q(74, 'Who lived in America before the Europeans'),
          q(78, 'Who wrote the Declaration of Independence'),
          q(86, 'George Washington'),
          q(94, 'Abraham Lincoln'),
          q(113, 'Martin Luther King, Jr.'),
          q(115, 'September 11, 2001'),
          q(121, 'Why the flag has 13 stripes'),
          q(126, 'Three national holidays'),
        ],
      },
      {
        heading: 'Bringing an interpreter',
        paragraphs: [
          'If you take the civics test in another language, you bring your own interpreter. The interpreter must be fluent in English and your language. Your attorney or accredited representative cannot interpret for you. The officer still asks the questions in English and the interpreter translates them for you.',
        ],
      },
      {
        heading: 'Studying for 65/20',
        bullets: [
          'Learn the 20 questions in your own language first, then learn the English names and words you may still hear, such as Abraham Lincoln or Martin Luther King, Jr.',
          'Four of the 20 answers change or depend on where you live: the President, Vice President, Speaker of the House and your governor. Check them shortly before your interview.',
          'Practice with 10-question mock interviews that stop at 6 correct, the same as the real test.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do I still have to take the English test under 65/20?',
        a: 'No. If you qualify for 65/20 you are also exempt from the English test, so you can take the civics test in your own language with an interpreter. Similar English exemptions apply at age 50 with 20 years and age 55 with 15 years as a permanent resident, but only 65/20 also shortens the civics list.',
      },
      {
        q: 'Which questions are on the 65/20 list?',
        a: 'The 20 questions marked with an asterisk on the official USCIS list. Civics Study has a dedicated 65/20 mode that shows only those questions.',
      },
      {
        q: 'What if I qualify for 50/20 or 55/15 instead?',
        a: 'You can take the civics test in your own language with an interpreter, but you study the full list of 128 questions and take the regular test: up to 20 questions, 12 correct to pass.',
      },
      {
        q: 'Can I get an exception from the civics test entirely?',
        a: 'Only with a medical disability exception. A licensed medical professional completes Form N-648 to show that a physical or developmental disability or mental impairment keeps you from learning the material.',
      },
    ],
    updated: GUIDES_UPDATED,
  },
  {
    slug: 'what-if-i-fail-the-civics-test',
    title: 'What happens if you fail the civics test?',
    metaTitle: 'What Happens If You Fail the Citizenship Civics Test?',
    metaDescription:
      'If you fail the civics test, USCIS gives you a second chance, usually 60 to 90 days later, on only the part you failed.',
    answer:
      'If you do not pass the civics test at your interview, you get a second chance. USCIS schedules a re-test, usually within 60 to 90 days, and you only retake the part you did not pass. If you do not pass the second time, your application is denied and you would need to file again.',
    sections: [
      {
        heading: 'What happens at the interview',
        paragraphs: [
          'If you reach 9 incorrect answers, the officer stops the civics test. You do not lose your application on the spot. At the end of the interview the officer gives you a results notice, Form N-652, which shows which parts you passed and which you did not. Keep it, because it tells you what you need to retake.',
          'The rest of your interview still counts. If you passed the reading and writing tests, you keep those results and do not take them again.',
        ],
      },
      {
        heading: 'How the re-test works',
        bullets: [
          'USCIS sends you a notice for a second interview, usually 60 to 90 days after the first.',
          'You only retake the part you did not pass, such as civics.',
          'The re-test follows the same rules as the first test: up to 20 questions, 12 correct to pass.',
          'The questions are chosen again at random, so you may get different ones.',
        ],
      },
      {
        heading: 'If you do not pass the second time',
        paragraphs: [
          'USCIS denies the application. You can file Form N-336 to ask for a hearing on the denial, or file a new Form N-400 later and pay the fee again. Not passing the civics test does not affect your green card. You stay a permanent resident.',
        ],
      },
      {
        heading: 'Before your re-test',
        bullets: [
          'Focus on the questions you missed or hesitated on.',
          'Practice out loud every day, not just reading the answers.',
          'Take full mock interviews until you pass them comfortably.',
          'Re-check the answers that change, such as the current President and Speaker of the House, close to your re-test date.',
          'If nerves were the problem, practice with someone reading the questions to you, at normal speed, without warning which topic comes next.',
        ],
      },
      {
        heading: 'Not ready yet? Rescheduling vs the re-test',
        paragraphs: [
          'If you get your interview notice and feel unprepared, you can ask USCIS to reschedule, but a new date can take months and may slow down your case. Because you get a second attempt anyway, many people do better going to the first interview: you see what it is like, you may pass, and if not, you know exactly which part to retake.',
        ],
      },
      {
        heading: 'Common reasons people miss questions',
        paragraphs: [
          'Most missed questions fall into a few patterns: confusing the Declaration of Independence with the Constitution, mixing up the number of senators and representatives, forgetting the answers that depend on your state, and not understanding the question when it is read aloud. Practicing those specific questions out loud fixes most of them.',
        ],
        links: [
          q(9, 'Which document said the colonies were free'),
          q(11, 'Where "Life, Liberty and the pursuit of Happiness" comes from'),
          q(21, 'How many senators there are'),
          q(24, 'How many voting members the House has'),
          q(23, 'One of your U.S. senators'),
          q(29, 'Your U.S. representative'),
        ],
      },
    ],
    faqs: [
      {
        q: 'Do I have to retake the English test if I only failed civics?',
        a: 'No. At the re-test you only retake the portion you did not pass.',
      },
      {
        q: 'How long until the civics re-test?',
        a: 'USCIS usually schedules the re-test 60 to 90 days after your first interview.',
      },
      {
        q: 'Do I lose my green card if I fail the citizenship test?',
        a: 'No. Failing the naturalization test does not change your permanent resident status.',
      },
      {
        q: 'Do I have to pay again for the re-test?',
        a: 'No. The re-test is part of the same application. You only pay again if your application is denied and you file a new Form N-400.',
      },
      {
        q: 'Can I take the re-test in another language?',
        a: 'Only if you qualify for a language exemption, such as 50/20, 55/15 or 65/20. Otherwise the civics re-test is in English, the same as the first attempt.',
      },
    ],
    updated: GUIDES_UPDATED,
  },
  {
    slug: 'citizenship-interview-what-to-expect',
    title: 'What happens at your citizenship interview',
    metaTitle: 'What Happens at the Citizenship Interview? Step by Step (N-400)',
    metaDescription:
      'At the naturalization interview a USCIS officer reviews your N-400 under oath and gives the English and civics tests. What happens, in order, and the results.',
    answer:
      'At your naturalization interview, a USCIS officer puts you under oath, goes through your Form N-400 with you, and gives you the English and civics tests. At the end you get a results notice, Form N-652, which says whether your case is approved, continued or denied. If it is approved, you become a citizen at an oath ceremony, sometimes on the same day.',
    sections: [
      {
        heading: 'Before you go',
        bullets: [
          'Bring everything your interview notice asks for, and arrive on time.',
          'You may bring an attorney or accredited representative. They file Form G-28, can advise you, but should not answer the questions put to you.',
          'If you qualify to take the civics test in your own language, for example under the 50/20, 55/15 or 65/20 rule, you can bring an interpreter at your own expense. The interpreter takes an oath, translates word for word and shows a government ID.',
          'Reread your copy of your N-400. The officer will ask about your answers, and the conversation is also how your spoken English is judged.',
        ],
      },
      {
        heading: 'The interview, step by step',
        paragraphs: [
          'Every office runs the interview a little differently, and the tests can come before or after the N-400 review. These are the parts you can expect.',
        ],
        bullets: [
          'Introduction and oath: the officer introduces themselves, explains the interview and asks you to swear or affirm that you will tell the truth.',
          'Your N-400: the officer goes through your application and asks follow-up questions about your background, where you have lived and worked, trips outside the US, moral character, any arrests or criminal history, and your attachment to the Constitution. If an answer has changed, say so. The officer can record the change.',
          'Speaking: there is no separate speaking test. The officer judges your spoken English from the whole conversation.',
          'Reading: you read aloud one of up to three sentences correctly.',
          'Writing: you write one of up to three sentences correctly, as the officer reads it to you.',
          'Civics: on the 2025 test, the officer asks up to 20 of the 128 questions and you need 12 correct. The test ends at 12 correct or 9 wrong. If you filed before October 20, 2025, you take the 2008 test instead: up to 10 questions, 6 correct to pass.',
        ],
        links: [
          { href: '/civics-questions', label: 'Practice all 128 civics questions' },
          { href: '/guides/citizenship-reading-writing-test', label: 'How the reading and writing test works' },
        ],
      },
      {
        heading: 'Your results: Form N-652',
        paragraphs: [
          'Before you leave, the officer gives you Form N-652, Naturalization Interview Results. It shows one of three outcomes.',
        ],
        bullets: [
          'Approved: USCIS schedules your oath ceremony. Some offices let you take the oath the same day. Otherwise USCIS mails Form N-445 with the date, time and place. You become a citizen only when you take the oath, and you receive your Certificate of Naturalization at the ceremony.',
          'Continued: the officer needs something more before deciding. That can be a request for documents on Form N-14, which usually gives you 30 days to respond, or a second try at a test you did not pass, scheduled 60 to 90 days after the interview.',
          'Denied: USCIS sends a written decision explaining which requirements were not met and how to ask for a hearing.',
        ],
      },
      {
        heading: 'If you can\'t make your interview',
        paragraphs: [
          'Contact USCIS as soon as you can, following the instructions on your interview notice. If you miss the interview without good cause and do not tell USCIS why within 30 days, your application can be closed as abandoned. You can ask in writing to reopen it within one year.',
        ],
      },
      {
        heading: 'How to prepare in the last two weeks',
        bullets: [
          'Take a full mock interview every day, out loud, until you pass with room to spare.',
          'Practice reading and writing short sentences about civics, holidays and famous Americans.',
          'Check the answers that change, such as your senators, your representative and the President.',
          'Go through your N-400 answers so you can explain each one in simple English.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can I bring a lawyer to my citizenship interview?',
        a: 'Yes. An attorney or accredited representative can attend if they file Form G-28. They can advise you, but the officer expects you to answer the questions yourself.',
      },
      {
        q: 'Can I bring an interpreter?',
        a: 'Only if you qualify to take the test in your own language, such as under the 65/20 rule. Otherwise the interview and tests are in English.',
      },
      {
        q: 'When do I find out if I passed?',
        a: 'At the end of the interview. The officer gives you Form N-652 with the result. USCIS has 120 days after the interview to make a final decision.',
      },
      {
        q: 'When do I become a US citizen?',
        a: 'When you take the Oath of Allegiance at a naturalization ceremony, not at the interview. That can be the same day or a few weeks later.',
      },
      {
        q: 'What if I fail one part of the test?',
        a: 'You get one more try at that part only, usually 60 to 90 days after your interview.',
      },
    ],
    updated: '2026-12-28',
  },
  {
    slug: 'citizenship-reading-writing-test',
    title: 'The reading and writing test for US citizenship',
    metaTitle: 'Citizenship Reading and Writing Test: How It Works (2026)',
    metaDescription:
      'The English test has speaking, reading and writing parts. Read one of three sentences and write one of three correctly. How it works and how to practice.',
    answer:
      'The English part of the naturalization test has three parts. Speaking is judged during your whole interview. For reading, you read one of up to three sentences aloud correctly. For writing, you write one of up to three sentences correctly as the officer reads it to you. USCIS publishes the vocabulary the sentences use, so you can practice with the same words.',
    sections: [
      {
        heading: 'How each part works',
        bullets: [
          'Speaking: there is no separate test. The officer judges whether you can speak and understand English from your answers about your N-400.',
          'Reading: the officer gives you a sentence to read aloud. Read one correctly and you pass. You get up to three tries.',
          'Writing: the officer reads a sentence out loud and you write it down. Write one correctly and you pass. You get up to three tries.',
        ],
      },
      {
        heading: 'The official vocabulary lists',
        paragraphs: [
          'USCIS publishes a Reading Test Vocabulary List and a Writing Test Vocabulary List on its study page. The words are mostly about civics and history: names of famous Americans, places, holidays, months, and a few common question words and verbs. Learning to read and spell these words covers most of what the sentences can contain.',
        ],
        links: [
          { href: '/reading-vocabulary', label: 'The full reading vocabulary list' },
          { href: '/writing-vocabulary', label: 'The full writing vocabulary list' },
          { href: '/civics-questions', label: 'The 128 civics questions use many of the same words' },
        ],
      },
      {
        heading: 'Did the 2025 test change the English test?',
        paragraphs: [
          'No. The 2025 change applies to the civics test for people who filed Form N-400 on or after October 20, 2025. The speaking, reading and writing parts stayed the same.',
        ],
      },
      {
        heading: 'How to practice',
        bullets: [
          'Read each word on the reading list out loud until you can say it without stopping.',
          'Have someone read short sentences to you, and write them down without looking.',
          'Practice capital letters on names, places, holidays and months, since many of the words are proper names.',
          'Use full sentences about civics, such as who the first president was or when Independence Day is, so the words come in the order you will hear them.',
        ],
      },
      {
        heading: 'If you do not pass, or cannot take it',
        paragraphs: [
          'If you do not pass the reading or writing test, USCIS gives you one more try at that part, 60 to 90 days after your interview. If you are 50 or older with 20 years as a permanent resident, 55 or older with 15 years, or 65 or older with 20 years, you are exempt from the English test. A medical exception on Form N-648 can also apply.',
        ],
        links: [
          { href: '/guides/65-20-rule', label: 'The 65/20 rule and other exemptions' },
        ],
      },
    ],
    faqs: [
      {
        q: 'How many sentences do I have to read and write?',
        a: 'One of each, correctly. You get up to three sentences for reading and up to three for writing.',
      },
      {
        q: 'Is there a separate speaking test?',
        a: 'No. The officer judges your speaking and understanding during the interview about your N-400.',
      },
      {
        q: 'Where do I find the vocabulary lists?',
        a: 'On the USCIS citizenship study page, under the reading and writing test materials.',
      },
      {
        q: 'Who is exempt from the English test?',
        a: 'People who are 50 or older with 20 years as a permanent resident, 55 or older with 15 years, or 65 or older with 20 years, and people with an approved medical exception on Form N-648.',
      },
    ],
    updated: '2026-12-23',
  },
]

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug)
}
