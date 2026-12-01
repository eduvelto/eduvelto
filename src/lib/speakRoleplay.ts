// Eduvelto Speak — speaking roleplay scenarios (Phase B, 1 Dec 2026).
//
// Choose the right reply in a real situation, then say it aloud with
// the mic (Speech Recognition only, heard text shown, NO fake AI
// pronunciation scoring — same rule as the lessons). Every line comes
// from the verified Level 1 dialogues (greetings + alphabet-sounds),
// so no reply or sentence is invented.

export interface RoleplayTurn {
  /** Mithu (the other person) says this first — listen, then reply. */
  mithuEn: string;
  mithuBn: string;
  /** Reply options in English (the learner picks one, then says it). */
  choices: string[];
  /** Bangla meaning of each choice, same order. */
  choicesBn: string[];
  answerIndex: number;
  explainBn: string;
  explainEn: string;
}

export interface RoleplayScenario {
  id: string;
  titleBn: string;
  titleEn: string;
  placeBn: string;
  placeEn: string;
  turns: RoleplayTurn[];
}

export const SPEAK_ROLEPLAYS: RoleplayScenario[] = [
  {
    id: 'morning-school',
    titleBn: 'সকালে স্কুলে',
    titleEn: 'Morning at School',
    placeBn: 'স্কুলের সামনে, সকালে',
    placeEn: 'In front of school, in the morning',
    turns: [
      {
        mithuEn: 'Good morning, Rina! How are you?',
        mithuBn: 'শুভ সকাল, রিনা! কেমন আছো?',
        choices: ['I am fine, thank you. And you?', 'Goodbye!', 'Thank you!'],
        choicesBn: ['আমি ভালো আছি, ধন্যবাদ। আর তুমি?', 'বিদায়!', 'ধন্যবাদ!'],
        answerIndex: 0,
        explainBn: '"How are you?"-র উত্তরে বলি "I am fine, thank you. And you?"।',
        explainEn: 'We answer "How are you?" with "I am fine, thank you. And you?"',
      },
      {
        mithuEn: 'Are you going to school now?',
        mithuBn: 'তুমি কি এখন স্কুলে যাচ্ছো?',
        choices: ['No problem.', 'Yes, I am.', 'Good night!'],
        choicesBn: ['কোনো সমস্যা নেই।', 'হ্যাঁ, যাচ্ছি।', 'শুভ রাত্রি!'],
        answerIndex: 1,
        explainBn: '"Are you going…?" — হ্যাঁ/না প্রশ্নের উত্তরে "Yes, I am." / "No, I am not."।',
        explainEn: '"Are you going…?" is a yes/no question — answer "Yes, I am." or "No, I am not."',
      },
      {
        mithuEn: 'Goodbye! See you tomorrow.',
        mithuBn: 'বিদায়! আগামীকাল দেখা হবে।',
        choices: ['I am fine.', 'Sorry!', 'Goodbye, Karim! Have a nice day!'],
        choicesBn: ['আমি ভালো আছি।', 'দুঃখিত!', 'বিদায়, করিম! তোমার দিনটি সুন্দর হোক!'],
        answerIndex: 2,
        explainBn: 'বিদায়ের উত্তরে বিদায় জানাই — "Goodbye! Have a nice day!"।',
        explainEn: 'We answer a goodbye with a goodbye — "Goodbye! Have a nice day!"',
      },
    ],
  },
  {
    id: 'new-friend',
    titleBn: 'নতুন বন্ধুর সঙ্গে',
    titleEn: 'Meeting a New Friend',
    placeBn: 'নতুন ক্লাসে, প্রথম দিন',
    placeEn: 'In a new class, on the first day',
    turns: [
      {
        mithuEn: 'Hello! My name is Karim. What is your name?',
        mithuBn: 'হ্যালো! আমার নাম করিম। তোমার নাম কী?',
        choices: ['Good morning!', 'My name is Rina. Nice to meet you.', 'See you tomorrow.'],
        choicesBn: ['শুভ সকাল!', 'আমার নাম রিনা। তোমার সঙ্গে পরিচিত হয়ে ভালো লাগলো।', 'আগামীকাল দেখা হবে।'],
        answerIndex: 1,
        explainBn: 'নাম জিজ্ঞাসা করলে নিজের নাম বলি — "My name is …"।',
        explainEn: 'When someone asks your name, say it — "My name is …"',
      },
      {
        mithuEn: 'Nice to meet you, Rina. How do you spell your name?',
        mithuBn: 'তোমার সঙ্গে পরিচিত হয়ে ভালো লাগলো, রিনা। তোমার নামের বানান কী?',
        choices: ['I am fine.', 'Thank you!', 'R-I-N-A. Rina.'],
        choicesBn: ['আমি ভালো আছি।', 'ধন্যবাদ!', 'R-I-N-A। রিনা।'],
        answerIndex: 2,
        explainBn: 'বানান জিজ্ঞাসা করলে প্রতিটি বর্ণ আলাদা করে বলি — "R-I-N-A"।',
        explainEn: 'When someone asks the spelling, say each letter — "R-I-N-A"',
      },
      {
        mithuEn: 'Good! Now I can spell my name in English.',
        mithuBn: 'ভালো! এখন আমি ইংরেজিতে নিজের নামের বানান বলতে পারি।',
        choices: ['Goodbye!', 'Yes! A, E, I, O, U are vowels.', 'Sorry!'],
        choicesBn: ['বিদায়!', 'হ্যাঁ! A, E, I, O, U হলো স্বরধ্বনি।', 'দুঃখিত!'],
        answerIndex: 1,
        explainBn: 'কথোপকথনে যা শিখেছি তা বলি — স্বরধ্বনি A, E, I, O, U।',
        explainEn: 'Say what you learned in the conversation — the vowels A, E, I, O, U.',
      },
    ],
  },
  {
    id: 'goodbye-class',
    titleBn: 'ক্লাস শেষে বিদায়',
    titleEn: 'Goodbye After Class',
    placeBn: 'ক্লাস শেষে, বিকেলে',
    placeEn: 'After class, in the afternoon',
    turns: [
      {
        mithuEn: 'I am fine too. Thank you for your help yesterday.',
        mithuBn: 'আমিও ভালো আছি। গতকাল সাহায্যের জন্য ধন্যবাদ।',
        choices: ['Good morning!', 'You are welcome!', 'Good night!'],
        choicesBn: ['শুভ সকাল!', 'আপনাকেও স্বাগতম!', 'শুভ রাত্রি!'],
        answerIndex: 1,
        explainBn: '"Thank you"-র উত্তরে বলি "You are welcome!"।',
        explainEn: 'We answer "Thank you" with "You are welcome!"',
      },
      {
        mithuEn: 'Sorry, I am a little late today.',
        mithuBn: 'দুঃখিত, আজ আমার একটু দেরি হয়ে গেছে।',
        choices: ['Thank you!', 'No problem.', 'Goodbye!'],
        choicesBn: ['ধন্যবাদ!', 'কোনো সমস্যা নেই।', 'বিদায়!'],
        answerIndex: 1,
        explainBn: 'কেউ "Sorry" বললে উত্তরে বলি "No problem." — কোনো সমস্যা নেই।',
        explainEn: 'When someone says "Sorry", answer "No problem."',
      },
      {
        mithuEn: 'Goodbye! See you tomorrow.',
        mithuBn: 'বিদায়! আগামীকাল দেখা হবে।',
        choices: ['I am fine.', 'Hello!', 'Goodbye! Have a nice day!'],
        choicesBn: ['আমি ভালো আছি।', 'হ্যালো!', 'বিদায়! তোমার দিনটি সুন্দর হোক!'],
        answerIndex: 2,
        explainBn: 'বিদায়ের সময় বলি "Goodbye! Have a nice day!"।',
        explainEn: 'When we leave, we say "Goodbye! Have a nice day!"',
      },
    ],
  },
];

export function speakRoleplayById(id: string): RoleplayScenario | undefined {
  return SPEAK_ROLEPLAYS.find((r) => r.id === id);
}
