// Eduvelto — English Course Level 1, conversation-first spoken data (Day 3).
//
// Each Level 1 lesson gets a real two-person dialogue (the lesson's
// core — Listen / Repeat / Real Conversation) plus a 30–60 second
// Speaking Mission. Original teaching content written for this course.
// Dialogues use only words and patterns the lesson itself teaches;
// the Bangla line is a meaning, not a word-for-word translation.

export interface DialogueLine {
  who: 'A' | 'B';
  en: string;
  bn: string;
}

export interface LessonDialogue {
  personAEn: string;
  personABn: string;
  personBEn: string;
  personBBn: string;
  lines: DialogueLine[];
}

export interface SpokenMission {
  taskEn: string;
  taskBn: string;
  tipEn: string;
  tipBn: string;
  /** Seconds the learner should speak for. */
  seconds: number;
}

export interface LessonSpoken {
  dialogue: LessonDialogue;
  mission: SpokenMission;
}

export const LEVEL1_LESSON_SPOKEN: Record<string, LessonSpoken> = {
  'alphabet-sounds': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Hello! My name is Rina. R-I-N-A.', bn: 'হ্যালো! আমার নাম রিনা। R-I-N-A।' },
        { who: 'B', en: 'Hello, Rina! I am Karim. K-A-R-I-M.', bn: 'হ্যালো, রিনা! আমি করিম। K-A-R-I-M।' },
        { who: 'A', en: 'Nice to meet you, Karim. How do you spell your name?', bn: 'তোমার সঙ্গে পরিচিত হয়ে ভালো লাগলো, করিম। তোমার নামের বানান কী?' },
        { who: 'B', en: 'K-A-R-I-M. Karim. And you? How do you spell Rina?', bn: 'K-A-R-I-M। করিম। আর তুমি? রিনা বানান কী?' },
        { who: 'A', en: 'R-I-N-A. Rina.', bn: 'R-I-N-A। রিনা।' },
        { who: 'B', en: 'A is for Apple. B is for Ball.', bn: 'A দিয়ে Apple। B দিয়ে Ball।' },
        { who: 'A', en: 'Yes! A, E, I, O, U are vowels.', bn: 'হ্যাঁ! A, E, I, O, U হলো স্বরধ্বনি।' },
        { who: 'B', en: 'Good! Now I can spell my name in English.', bn: 'ভালো! এখন আমি ইংরেজিতে নিজের নামের বানান বলতে পারি।' },
      ],
    },
    mission: {
      taskEn: 'Say your own name aloud, then spell it letter by letter — 5 times, a little faster each time.',
      taskBn: 'নিজের নাম জোরে বলুন, তারপর প্রতিটি বর্ণ আলাদা করে বলুন — ৫ বার, প্রতিবার একটু দ্রুত।',
      tipEn: 'Say every letter clearly: "My name is … M-A-H-…".',
      tipBn: 'প্রতিটি বর্ণ স্পষ্ট করে বলুন: "My name is … M-A-H-…"।',
      seconds: 30,
    },
  },
  greetings: {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Good morning, Karim! How are you?', bn: 'শুভ সকাল, করিম! কেমন আছো?' },
        { who: 'B', en: 'Good morning, Rina! I am fine, thank you. And you?', bn: 'শুভ সকাল, রিনা! আমি ভালো আছি, ধন্যবাদ। আর তুমি?' },
        { who: 'A', en: 'I am fine too. Thank you for your help yesterday.', bn: 'আমিও ভালো আছি। গতকাল সাহায্যের জন্য ধন্যবাদ।' },
        { who: 'B', en: 'You are welcome! Are you going to school now?', bn: 'আপনাকেও স্বাগতম! তুমি কি এখন স্কুলে যাচ্ছো?' },
        { who: 'A', en: 'Yes, I am. Sorry, I am a little late today.', bn: 'হ্যাঁ, যাচ্ছি। দুঃখিত, আজ আমার একটু দেরি হয়ে গেছে।' },
        { who: 'B', en: 'No problem. Goodbye! See you tomorrow.', bn: 'কোনো সমস্যা নেই। বিদায়! আগামীকাল দেখা হবে।' },
        { who: 'A', en: 'Goodbye, Karim! Have a nice day!', bn: 'বিদায়, করিম! তোমার দিনটি সুন্দর হোক!' },
        { who: 'B', en: 'Thank you! You too!', bn: 'ধন্যবাদ! তোমারও!' },
      ],
    },
    mission: {
      taskEn: 'Greet three people in English today — "Good morning", "How are you?" and "Thank you" — and answer when they reply.',
      taskBn: 'আজ তিনজনকে ইংরেজিতে শুভেচ্ছা জানান — "Good morning", "How are you?" ও "Thank you" — আর উত্তরে উত্তর দিন।',
      tipEn: 'After their reply, say "I am fine, thank you".',
      tipBn: 'উত্তর শুনে "I am fine, thank you" বলুন।',
      seconds: 60,
    },
  },
  'introducing-yourself': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Hello! What is your name?', bn: 'হ্যালো! তোমার নাম কী?' },
        { who: 'B', en: 'My name is Karim. What is your name?', bn: 'আমার নাম করিম। তোমার নাম কী?' },
        { who: 'A', en: 'My name is Rina. I am a student.', bn: 'আমার নাম রিনা। আমি একজন ছাত্রী।' },
        { who: 'B', en: 'Nice to meet you, Rina. Where do you live?', bn: 'তোমার সঙ্গে পরিচিত হয়ে ভালো লাগলো, রিনা। তুমি কোথায় থাকো?' },
        { who: 'A', en: 'I live in Chattogram. What do you do?', bn: 'আমি চট্টগ্রামে থাকি। তুমি কী করো?' },
        { who: 'B', en: 'I am a teacher. I like reading books. What do you like?', bn: 'আমি একজন শিক্ষক। আমি বই পড়তে পছন্দ করি। তুমি কী পছন্দ করো?' },
        { who: 'A', en: 'I like playing cricket and reading books.', bn: 'আমি ক্রিকেট খেলতে ও বই পড়তে পছন্দ করি।' },
        { who: 'B', en: 'That is nice! See you again, Rina.', bn: 'খুব ভালো! আবার দেখা হবে, রিনা।' },
      ],
    },
    mission: {
      taskEn: 'Introduce yourself in 30 seconds: name, home, work or study, and one hobby. Time yourself.',
      taskBn: '৩০ সেকেন্ডে নিজের পরিচয় দিন: নাম, বাড়ি, পেশা বা পড়াশোনা, আর একটি শখ। সময় মেপে দেখুন।',
      tipEn: 'Use this frame: "I am … I live in … I like …".',
      tipBn: '"I am … I live in … I like …" — এই ছকটি ব্যবহার করুন।',
      seconds: 30,
    },
  },
  'numbers-time-days': {
    dialogue: {
      personAEn: 'Karim',
      personABn: 'করিম',
      personBEn: 'Rina',
      personBBn: 'রিনা',
      lines: [
        { who: 'A', en: 'Excuse me, Rina. What time is it?', bn: 'মাফ করবেন, রিনা। এখন কয়টা বাজে?' },
        { who: 'B', en: 'It is half past nine. The class starts at ten o’clock.', bn: 'এখন সাড়ে নয়টা। ক্লাস দশটায় শুরু হয়।' },
        { who: 'A', en: 'Thank you. What day is it today?', bn: 'ধন্যবাদ। আজ কোন দিন?' },
        { who: 'B', en: 'Today is Monday. Tomorrow is Tuesday.', bn: 'আজ সোমবার। আগামীকাল মঙ্গলবার।' },
        { who: 'A', en: 'How many students are in the class? Twenty?', bn: 'ক্লাসে কতজন ছাত্রছাত্রী আছে? বিশজন?' },
        { who: 'B', en: 'No, twenty-five. Fifteen boys and ten girls.', bn: 'না, পঁচিশজন। পনেরোজন ছেলে ও দশজন মেয়ে।' },
        { who: 'A', en: 'My birthday is in January. When is your birthday?', bn: 'আমার জন্মদিন জানুয়ারিতে। তোমার জন্মদিন কখন?' },
        { who: 'B', en: 'My birthday is in December. I am twelve years old.', bn: 'আমার জন্মদিন ডিসেম্বরে। আমার বয়স বারো বছর।' },
      ],
    },
    mission: {
      taskEn: 'Count aloud from 1 to 50 in English, then say the time and the day five times today.',
      taskBn: '১ থেকে ৫০ পর্যন্ত ইংরেজিতে জোরে গুনুন, তারপর আজ ৫ বার সময় ও দিন বলুন।',
      tipEn: 'Say the full sentence each time, not just the number: "It is three o’clock."',
      tipBn: 'প্রতিবার পূর্ণ বাক্যে বলুন, শুধু সংখ্যা নয়: "It is three o’clock."',
      seconds: 60,
    },
  },
};

Object.assign(LEVEL1_LESSON_SPOKEN, {
  'my-family-my-home': {
    dialogue: {
      personAEn: 'Karim',
      personABn: 'করিম',
      personBEn: 'Rina',
      personBBn: 'রিনা',
      lines: [
        { who: 'A', en: 'Rina, how many people are in your family?', bn: 'রিনা, তোমার পরিবারে কতজন আছে?' },
        { who: 'B', en: 'We are five in our family. My father, my mother, my brother, my sister and me.', bn: 'আমাদের পরিবারে পাঁচজন। আমার বাবা, মা, ভাই, বোন আর আমি।' },
        { who: 'A', en: 'What does your father do?', bn: 'তোমার বাবা কী করেন?' },
        { who: 'B', en: 'My father is a teacher. My mother is a doctor.', bn: 'আমার বাবা একজন শিক্ষক। আমার মা একজন ডাক্তার।' },
        { who: 'A', en: 'This is a big house! Is this your bedroom?', bn: 'এটি একটি বড় বাড়ি! এটি কি তোমার শোবার ঘর?' },
        { who: 'B', en: 'Yes, this is my bedroom. There is a bed, a table and a chair in it.', bn: 'হ্যাঁ, এটি আমার শোবার ঘর। এতে একটি বিছানা, একটি টেবিল ও একটি চেয়ার আছে।' },
        { who: 'A', en: 'Where is the kitchen?', bn: 'রান্নাঘর কোথায়?' },
        { who: 'B', en: 'The kitchen is next to the dining room. My mother cooks there every morning.', bn: 'রান্নাঘরটি খাওয়ার ঘরের পাশে। আমার মা প্রতিদিন সকালে সেখানে রান্না করেন।' },
      ],
    },
    mission: {
      taskEn: 'Introduce four family members by name and relation, and name three rooms of your house.',
      taskBn: 'পরিবারের ৪ জন সদস্যের নাম ও সম্পর্ক বলুন, আর বাড়ির তিনটি ঘরের নাম বলুন।',
      tipEn: 'Say "This is my father. His name is …" and "This is my bedroom."',
      tipBn: '"This is my father. His name is …" ও "This is my bedroom." বলুন।',
      seconds: 45,
    },
  },
  'daily-routine': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Karim, what time do you wake up every day?', bn: 'করিম, তুমি প্রতিদিন কখন ঘুম থেকে ওঠো?' },
        { who: 'B', en: 'I wake up at six o’clock. Then I brush my teeth and wash my face.', bn: 'আমি ছয়টায় ঘুম থেকে উঠি। তারপর দাঁত মাজি ও মুখ ধুই।' },
        { who: 'A', en: 'What do you do after that?', bn: 'তারপর তুমি কী করো?' },
        { who: 'B', en: 'After that I eat breakfast at seven o’clock. I eat rice and eggs.', bn: 'তারপর সাতটায় নাশতা খাই। ভাত ও ডিম খাই।' },
        { who: 'A', en: 'When do you go to school?', bn: 'তুমি কখন স্কুলে যাও?' },
        { who: 'B', en: 'I go to school at eight o’clock. I come home at four o’clock.', bn: 'আমি আটটায় স্কুলে যাই। চারটায় বাড়ি ফিরি।' },
        { who: 'A', en: 'Do you do your homework in the evening?', bn: 'তুমি কি সন্ধ্যায় বাড়ির কাজ করো?' },
        { who: 'B', en: 'Yes, I do my homework in the evening. I go to bed at ten o’clock.', bn: 'হ্যাঁ, সন্ধ্যায় বাড়ির কাজ করি। দশটায় ঘুমাতে যাই।' },
      ],
    },
    mission: {
      taskEn: 'Say your daily routine in 6 sentences with times — from waking up to going to bed.',
      taskBn: 'সময়সহ ৬টি বাক্যে নিজের দৈনন্দিন রুটিন বলুন — ঘুম থেকে ওঠা থেকে ঘুমাতে যাওয়া পর্যন্ত।',
      tipEn: 'Use "First … Then … After that …" to keep the order.',
      tipBn: 'ক্রম ঠিক রাখতে "First … Then … After that …" ব্যবহার করুন।',
      seconds: 60,
    },
  },
  'simple-present': {
    dialogue: {
      personAEn: 'Karim',
      personABn: 'করিম',
      personBEn: 'Rina',
      personBBn: 'রিনা',
      lines: [
        { who: 'A', en: 'Rina, do you play football every day?', bn: 'রিনা, তুমি কি প্রতিদিন ফুটবল খেলো?' },
        { who: 'B', en: 'No, I do not play every day. I play football every Friday.', bn: 'না, প্রতিদিন খেলি না। আমি প্রতি শুক্রবার ফুটবল খেলি।' },
        { who: 'A', en: 'Does your brother play football too?', bn: 'তোমার ভাইও কি ফুটবল খেলে?' },
        { who: 'B', en: 'Yes, he plays football. He also reads books every night.', bn: 'হ্যাঁ, সে ফুটবল খেলে। সে প্রতিরাতে বইও পড়ে।' },
        { who: 'A', en: 'What does your mother do every morning?', bn: 'তোমার মা প্রতিদিন সকালে কী করেন?' },
        { who: 'B', en: 'She cooks breakfast. She does not like tea, she likes milk.', bn: 'তিনি নাশতা রান্না করেন। তিনি চা পছন্দ করেন না, দুধ পছন্দ করেন।' },
        { who: 'A', en: 'The sun rises in the east. That is always true!', bn: 'সূর্য পূর্ব দিকে ওঠে। এটি সবসময় সত্য!' },
        { who: 'B', en: 'Yes! And birds sing every morning.', bn: 'হ্যাঁ! আর পাখিরা প্রতিদিন সকালে গান গায়।' },
      ],
    },
    mission: {
      taskEn: 'Talk about your habits for 60 seconds: what you do every day, what your family does, and one thing that is always true.',
      taskBn: '৬০ সেকেন্ড আপনার অভ্যাস নিয়ে বলুন: প্রতিদিন আপনি কী করেন, আপনার পরিবার কী করে, আর একটি চিরন্তন সত্য।',
      tipEn: 'Remember: he/she takes -s — "She plays", "He eats".',
      tipBn: 'মনে রাখুন: he/she-এর সঙ্গে -s বসে — "She plays", "He eats"।',
      seconds: 60,
    },
  },
  'simple-past': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Karim, what did you do yesterday?', bn: 'করিম, গতকাল তুমি কী করেছিলে?' },
        { who: 'B', en: 'Yesterday I went to Dhaka. I saw a big market there.', bn: 'গতকাল আমি ঢাকা গিয়েছিলাম। সেখানে একটি বড় বাজার দেখেছিলাম।' },
        { who: 'A', en: 'Did you buy anything?', bn: 'তুমি কি কিছু কিনেছিলে?' },
        { who: 'B', en: 'Yes, I bought a book and a shirt. I ate rice and fish at noon.', bn: 'হ্যাঁ, একটি বই ও একটি শার্ট কিনেছিলাম। দুপুরে ভাত ও মাছ খেয়েছিলাম।' },
        { who: 'A', en: 'What did you do last night?', bn: 'গতরাতে তুমি কী করেছিলে?' },
        { who: 'B', en: 'Last night I watched TV with my family. We did not go out.', bn: 'গতরাতে পরিবারের সঙ্গে টিভি দেখেছিলাম। আমরা বাইরে যাইনি।' },
        { who: 'A', en: 'I played cricket yesterday. My team won the game!', bn: 'আমি গতকাল ক্রিকেট খেলেছিলাম। আমার দল খেলায় জিতেছিল!' },
        { who: 'B', en: 'That is great! Did you play well?', bn: 'খুব ভালো! তুমি কি ভালো খেলেছিলে?' },
      ],
    },
    mission: {
      taskEn: 'Say in 5 sentences what you did yesterday — use went, played, watched, ate.',
      taskBn: 'গতকাল কী করেছিলেন, ৫টি বাক্যে বলুন — went, played, watched, ate ব্যবহার করুন।',
      tipEn: 'Yesterday takes the past form: "Yesterday I played cricket."',
      tipBn: 'Yesterday থাকলে past form বসে: "Yesterday I played cricket."',
      seconds: 45,
    },
  },
});

Object.assign(LEVEL1_LESSON_SPOKEN, {
  'asking-questions': {
    dialogue: {
      personAEn: 'Karim',
      personABn: 'করিম',
      personBEn: 'Rina',
      personBBn: 'রিনা',
      lines: [
        { who: 'A', en: 'Rina, what is your favourite food?', bn: 'রিনা, তোমার প্রিয় খাবার কী?' },
        { who: 'B', en: 'My favourite food is biryani. What is your favourite colour?', bn: 'আমার প্রিয় খাবার বিরিয়ানি। তোমার প্রিয় রং কী?' },
        { who: 'A', en: 'My favourite colour is green. Where do you live?', bn: 'আমার প্রিয় রং সবুজ। তুমি কোথায় থাকো?' },
        { who: 'B', en: 'I live in Chattogram. When do you go to school?', bn: 'আমি চট্টগ্রামে থাকি। তুমি কখন স্কুলে যাও?' },
        { who: 'A', en: 'I go to school at eight o’clock. Who is your best friend?', bn: 'আমি আটটায় স্কুলে যাই। তোমার সেরা বন্ধু কে?' },
        { who: 'B', en: 'My best friend is Karim. Why are you laughing?', bn: 'আমার সেরা বন্ধু করিম। তুমি হাসছো কেন?' },
        { who: 'A', en: 'Because you are my best friend too! Do you like football?', bn: 'কারণ তুমিও আমার সেরা বন্ধু! তুমি কি ফুটবল পছন্দ করো?' },
        { who: 'B', en: 'Yes, I do. How do you play so well?', bn: 'হ্যাঁ, করি। তুমি এত ভালো কীভাবে খেলো?' },
      ],
    },
    mission: {
      taskEn: 'Ask a family member 5 questions in English — one with each of What, Where, When, Who and Why.',
      taskBn: 'পরিবারের একজনকে ৫টি ইংরেজি প্রশ্ন করুন — What, Where, When, Who, Why প্রতিটি দিয়ে একটি করে।',
      tipEn: 'Start with the Wh-word, then the helper: "Where do you live?"',
      tipBn: 'প্রথমে Wh-শব্দ, তারপর সহায়ক ক্রিয়া: "Where do you live?"',
      seconds: 60,
    },
  },
  'shopping-market': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Shopkeeper',
      personBBn: 'দোকানদার',
      lines: [
        { who: 'A', en: 'Good morning! I want to buy a shirt. How much is this?', bn: 'শুভ সকাল! আমি একটি শার্ট কিনতে চাই। এটির দাম কত?' },
        { who: 'B', en: 'Good morning! It is five hundred taka.', bn: 'শুভ সকাল! এটির দাম পাঁচশত টাকা।' },
        { who: 'A', en: 'It is too expensive. Can you give a discount?', bn: 'দাম বেশি। ছাড় দেবেন?' },
        { who: 'B', en: 'Okay, I can give it for four hundred taka. Do you want it?', bn: 'ঠিক আছে, চারশত টাকায় দিতে পারি। নেবেন?' },
        { who: 'A', en: 'Yes, I will take it. I will also take two kilos of rice.', bn: 'হ্যাঁ, নেব। দুই কেজি চালও নেব।' },
        { who: 'B', en: 'Two kilos of rice is one hundred taka. Here is your shirt and rice.', bn: 'দুই কেজি চাল একশত টাকা। এই নিন আপনার শার্ট ও চাল।' },
        { who: 'A', en: 'Here is the money. Do you have change for one thousand taka?', bn: 'এই নিন টাকা। এক হাজার টাকার খুচরা আছে?' },
        { who: 'B', en: 'Yes, here is your change. Thank you! Come again!', bn: 'হ্যাঁ, এই নিন খুচরা। ধন্যবাদ! আবার আসবেন!' },
      ],
    },
    mission: {
      taskEn: 'Act out a shopkeeper–customer dialogue alone, playing both parts: ask the price, bargain, and pay.',
      taskBn: 'একা দুই ভূমিকায় একটি দোকানদার-ক্রেতা সংলাপ বলুন: দাম জিজ্ঞাসা করুন, দরদাম করুন, টাকা দিন।',
      tipEn: 'Use prices, numbers and "please / thank you".',
      tipBn: 'দাম, সংখ্যা ও "please / thank you" ব্যবহার করুন।',
      seconds: 60,
    },
  },
  'directions-places': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Excuse me, where is the hospital?', bn: 'মাফ করবেন, হাসপাতাল কোথায়?' },
        { who: 'B', en: 'Go straight, then turn left. The hospital is next to the school.', bn: 'সোজা যান, তারপর বামে যান। হাসপাতালটি স্কুলের পাশে।' },
        { who: 'A', en: 'Is the hospital far from here?', bn: 'এখান থেকে হাসপাতাল কি দূরে?' },
        { who: 'B', en: 'No, it is near. It is five minutes on foot.', bn: 'না, কাছে। হেঁটে পাঁচ মিনিট।' },
        { who: 'A', en: 'Where is the bank?', bn: 'ব্যাংক কোথায়?' },
        { who: 'B', en: 'The bank is in front of the market. It is behind the post office.', bn: 'ব্যাংকটি বাজারের সামনে। এটি ডাকঘরের পেছনে।' },
        { who: 'A', en: 'Thank you very much. You are very kind!', bn: 'অনেক ধন্যবাদ। আপনি খুব দয়ালু!' },
        { who: 'B', en: 'You are welcome! Have a nice day!', bn: 'আপনাকেও স্বাগতম! আপনার দিনটি সুন্দর হোক!' },
      ],
    },
    mission: {
      taskEn: 'Pretend to ask someone the way to the hospital, the school and the market — then answer each question yourself.',
      taskBn: 'কাল্পনিকভাবে কাউকে হাসপাতাল, স্কুল ও বাজারের পথ জিজ্ঞাসা করুন — তারপর নিজেই প্রতিটির উত্তর দিন।',
      tipEn: 'Use "Go straight, turn left, turn right" and "next to / in front of / behind".',
      tipBn: '"Go straight, turn left, turn right" ও "next to / in front of / behind" ব্যবহার করুন।',
      seconds: 60,
    },
  },
  'picture-description-basics': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Look at this picture, Karim! What can you see?', bn: 'এই ছবিটি দেখো, করিম! তুমি কী দেখতে পাচ্ছো?' },
        { who: 'B', en: 'This is a picture of a park. There is a big tree in the park.', bn: 'এটি একটি পার্কের ছবি। পার্কে একটি বড় গাছ আছে।' },
        { who: 'A', en: 'Yes! There are three children in the picture. What are they doing?', bn: 'হ্যাঁ! ছবিতে তিনজন শিশু আছে। তারা কী করছে?' },
        { who: 'B', en: 'A boy is playing with a ball. A girl is reading a book.', bn: 'একটি ছেলে বল দিয়ে খেলছে। একটি মেয়ে বই পড়ছে।' },
        { who: 'A', en: 'What colour is the sky?', bn: 'আকাশের রং কী?' },
        { who: 'B', en: 'The sky is blue and the trees are green. The boy is wearing a red shirt.', bn: 'আকাশ নীল আর গাছগুলো সবুজ। ছেলেটি লাল শার্ট পরেছে।' },
        { who: 'A', en: 'Do you like this picture?', bn: 'তোমার এই ছবিটি পছন্দ?' },
        { who: 'B', en: 'Yes, I like this picture very much! It is a beautiful park.', bn: 'হ্যাঁ, আমার এই ছবিটি খুব পছন্দ! এটি একটি সুন্দর পার্ক।' },
      ],
    },
    mission: {
      taskEn: 'Pick one scene from the picture-description page and describe it in 5 sentences — try it from memory, without looking.',
      taskBn: 'ছবি বর্ণনা পাতার একটি দৃশ্য বেছে ৫টি বাক্যে বর্ণনা করুন — না দেখে, মনে করে বলার চেষ্টা করুন।',
      tipEn: 'Start with "There is … / There are …" and finish with "I like this picture."',
      tipBn: '"There is … / There are …" দিয়ে শুরু করুন আর "I like this picture." দিয়ে শেষ করুন।',
      seconds: 60,
    },
  },
});
