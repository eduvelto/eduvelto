// Eduvelto — English Course Level 2 lesson BODIES + spoken data (Day 3).
//
// Level 2 (Elementary): the step after Basic — longer everyday
// conversations, present continuous, future plans, comparisons and
// opinions. Same shape as Level 1 (3+3 explanation paragraphs,
// 6 examples, 6 vocabulary, 4 practice) PLUS a real two-person
// dialogue and a Speaking Mission per lesson (conversation-first).
// Original teaching content written for this course — no textbook
// text copied. Keyed by lesson slug; every LEVEL2_LESSONS slug must
// have an entry here (guarded by englishCourse.test.ts).

import type { CourseLessonBody } from './englishCourse';
import type { LessonSpoken } from './englishCourseLevel1Spoken';

export const LEVEL2_LESSON_BODIES: Record<string, CourseLessonBody> = {
  'present-continuous': {
    explanationBn: [
      'Present continuous দিয়ে এখন যা চলছে তা বলা হয়। গঠন: am/is/are + verb-ing। যেমন: "I am reading a book now." (আমি এখন বই পড়ছি), "She is cooking rice." (সে ভাত রান্না করছে), "They are playing football." (তারা ফুটবল খেলছে)।',
      'I-এর সঙ্গে am, he/she/it-এর সঙ্গে is, you/we/they-এর সঙ্গে are বসে। Verb-ing বানাতে ক্রিয়ার শেষে ing যোগ করি: play → playing, read → reading, cook → cooking। e দিয়ে শেষ হলে e বাদ দিয়ে ing: make → making, write → writing। এক অক্ষরের শব্দে শেষে ব্যঞ্জনধ্বনি দ্বিগুণ হয়: run → running, sit → sitting।',
      'না-বোধক: am/is/are-এর পর not — "I am not sleeping." প্রশ্ন: am/is/are আগে — "Are you reading?" উত্তরে: "Yes, I am." / "No, I am not."। "এখন" বোঝাতে now, at the moment, today শব্দগুলো ব্যবহৃত হয়।',
    ],
    explanationEn: [
      'The present continuous talks about what is happening right now. Form: am/is/are + verb-ing. For example: "I am reading a book now.", "She is cooking rice.", "They are playing football."',
      'Use "am" with I, "is" with he/she/it, and "are" with you/we/they. To make the -ing form, add ing to the verb: play → playing, read → reading, cook → cooking. If the verb ends in e, drop the e first: make → making, write → writing. In short words ending in one consonant, double it: run → running, sit → sitting.',
      'Negative: add "not" after am/is/are — "I am not sleeping." Question: put am/is/are first — "Are you reading?" Answer: "Yes, I am." / "No, I am not." Words like now, at the moment and today often go with this tense.',
    ],
    examples: [
      { en: 'I am reading a book now.', bn: 'আমি এখন বই পড়ছি।' },
      { en: 'She is cooking rice in the kitchen.', bn: 'সে রান্নাঘরে ভাত রান্না করছে।' },
      { en: 'They are playing football in the field.', bn: 'তারা মাঠে ফুটবল খেলছে।' },
      { en: 'It is raining today.', bn: 'আজ বৃষ্টি পড়ছে।' },
      { en: 'Are you listening to me?', bn: 'তুমি কি আমার কথা শুনছো?' },
      { en: 'He is not sleeping. He is studying.', bn: 'সে ঘুমাচ্ছে না। সে পড়াশোনা করছে।' },
    ],
    vocabulary: [
      { en: 'now', bn: 'এখন' },
      { en: 'at the moment', bn: 'এই মুহূর্তে' },
      { en: 'reading / writing', bn: 'পড়ছে / লিখছে' },
      { en: 'cooking', bn: 'রান্না করছে' },
      { en: 'playing', bn: 'খেলছে' },
      { en: 'raining', bn: 'বৃষ্টি পড়ছে' },
    ],
    practice: [
      { questionEn: 'Make a sentence: She / read / a book / now.', questionBn: 'বাক্য তৈরি করুন: She / read / a book / now।', answerEn: '"She is reading a book now."', answerBn: '"She is reading a book now." — She-এর সঙ্গে is।' },
      { questionEn: 'Make it negative: They are playing.', questionBn: 'না-বোধক করুন: They are playing।', answerEn: '"They are not playing."', answerBn: '"They are not playing." — are-এর পর not।' },
      { questionEn: 'Ask a question: You / listen / to me?', questionBn: 'প্রশ্ন করুন: You / listen / to me?', answerEn: '"Are you listening to me?"', answerBn: '"Are you listening to me?"' },
      { questionEn: 'What is the -ing form of "make"?', questionBn: '"make"-এর -ing রূপ কী?', answerEn: 'Making.', answerBn: 'Making — e বাদ দিয়ে ing।' },
    ],
  },
  'future-plans': {
    explanationBn: [
      'ভবিষ্যৎ পরিকল্পনা বলতে দুটি রূপ সবচেয়ে বেশি ব্যবহৃত হয়: will এবং going to। Will দিয়ে সিদ্ধান্ত ও প্রতিশ্রুতি: "I will help you." (আমি তোমাকে সাহায্য করবো), "She will come tomorrow."। Going to দিয়ে আগে থেকে ঠিক করা পরিকল্পনা: "I am going to visit Dhaka next week." (আমি আগামী সপ্তাহে ঢাকা যাবো)।',
      'Will-এর গঠন: will + মূল ক্রিয়া — সবার সঙ্গে একই: I will, you will, he will। না-বোধক: will not (won’t) — "I will not go." প্রশ্ন: will আগে — "Will you come?" উত্তরে: "Yes, I will." / "No, I won’t."।',
      'Going to-এর গঠন: am/is/are + going to + মূল ক্রিয়া — "I am going to buy a book." "She is going to play cricket."। পরিকল্পনা আগে থেকে ঠিক থাকলে going to, আর এখনই সিদ্ধান্ত নিলে will — এই পার্থক্যটি মনে রাখুন।',
    ],
    explanationEn: [
      'Two forms are used most for future plans: "will" and "going to". Use "will" for decisions and promises: "I will help you.", "She will come tomorrow." Use "going to" for plans already decided: "I am going to visit Dhaka next week."',
      '"Will" is the same for everyone: will + base verb — I will, you will, he will. Negative: will not (won’t) — "I will not go." Question: put "will" first — "Will you come?" Answer: "Yes, I will." / "No, I won’t."',
      '"Going to" uses am/is/are + going to + base verb — "I am going to buy a book.", "She is going to play cricket." Remember the difference: "going to" for a plan already made, "will" for a decision made right now.',
    ],
    examples: [
      { en: 'I will help you with your homework.', bn: 'আমি তোমার বাড়ির কাজে সাহায্য করবো।' },
      { en: 'She will come tomorrow morning.', bn: 'সে আগামীকাল সকালে আসবে।' },
      { en: 'I am going to visit Dhaka next week.', bn: 'আমি আগামী সপ্তাহে ঢাকা যাবো।' },
      { en: 'We are going to play cricket on Friday.', bn: 'আমরা শুক্রবার ক্রিকেট খেলবো।' },
      { en: 'Will you come to my house?', bn: 'তুমি কি আমার বাড়িতে আসবে?' },
      { en: 'He is not going to school today.', bn: 'সে আজ স্কুলে যাবে না।' },
    ],
    vocabulary: [
      { en: 'will', bn: 'ভবিষ্যতের সহায়ক ক্রিয়া' },
      { en: 'going to', bn: 'পরিকল্পনা (যাবো/করবো)' },
      { en: 'tomorrow', bn: 'আগামীকাল' },
      { en: 'next week', bn: 'আগামী সপ্তাহে' },
      { en: 'promise', bn: 'প্রতিশ্রুতি' },
      { en: 'plan', bn: 'পরিকল্পনা' },
    ],
    practice: [
      { questionEn: 'Say you will visit your friend tomorrow.', questionBn: 'আগামীকাল বন্ধুর কাছে যাবেন বলুন।', answerEn: '"I will visit my friend tomorrow."', answerBn: '"I will visit my friend tomorrow."' },
      { questionEn: 'Make a sentence: She / going to / buy / a book.', questionBn: 'বাক্য তৈরি করুন: She / going to / buy / a book।', answerEn: '"She is going to buy a book."', answerBn: '"She is going to buy a book." — She-এর সঙ্গে is।' },
      { questionEn: 'Ask: Will he come today?', questionBn: 'প্রশ্ন করুন: সে কি আজ আসবে?', answerEn: '"Will he come today?"', answerBn: '"Will he come today?"' },
      { questionEn: 'Make it negative: I will go to school.', questionBn: 'না-বোধক করুন: I will go to school।', answerEn: '"I will not go to school."', answerBn: '"I will not go to school." — will not।' },
    ],
  },
  'making-comparisons': {
    explanationBn: [
      'দুটি জিনিসের তুলনা করতে comparative ব্যবহার করি। ছোট বিশেষণে -er যোগ হয়: tall → taller, big → bigger, cheap → cheaper। "than" দিয়ে তুলনা: "Rina is taller than Karim." (রিনা করিমের চেয়ে লম্বা)।',
      'লম্বা বিশেষণে more বসে: beautiful → more beautiful, interesting → more interesting। যেমন: "This book is more interesting than that book."। সবচেয়ে বেশি বোঝাতে superlative: -est বা most — "Rina is the tallest girl in the class." "This is the most interesting book."।',
      'কিছু শব্দের রূপ সম্পূর্ণ বদলে যায়: good → better → best, bad → worse → worst, far → farther/further → farthest। যেমন: "My English is better than before." (আমার ইংরেজি আগের চেয়ে ভালো)।',
    ],
    explanationEn: [
      'To compare two things we use the comparative. Short adjectives add -er: tall → taller, big → bigger, cheap → cheaper. Compare with "than": "Rina is taller than Karim."',
      'Long adjectives use "more": beautiful → more beautiful, interesting → more interesting. For example: "This book is more interesting than that book." For the most of all, use the superlative: -est or "most" — "Rina is the tallest girl in the class.", "This is the most interesting book."',
      'Some words change completely: good → better → best, bad → worse → worst, far → farther/further → farthest. For example: "My English is better than before."',
    ],
    examples: [
      { en: 'Rina is taller than Karim.', bn: 'রিনা করিমের চেয়ে লম্বা।' },
      { en: 'This book is more interesting than that book.', bn: 'এই বইটি ওই বইটির চেয়ে বেশি মজার।' },
      { en: 'Dhaka is bigger than Chattogram.', bn: 'ঢাকা চট্টগ্রামের চেয়ে বড়।' },
      { en: 'My English is better than before.', bn: 'আমার ইংরেজি আগের চেয়ে ভালো।' },
      { en: 'Rina is the tallest girl in the class.', bn: 'রিনা ক্লাসের সবচেয়ে লম্বা মেয়ে।' },
      { en: 'This is the cheapest shirt in the shop.', bn: 'এটি দোকানের সবচেয়ে সস্তা শার্ট।' },
    ],
    vocabulary: [
      { en: 'taller / bigger', bn: 'আরও লম্বা / আরও বড়' },
      { en: 'more interesting', bn: 'আরও মজার' },
      { en: 'better / best', bn: 'আরও ভালো / সবচেয়ে ভালো' },
      { en: 'than', bn: 'চেয়ে / থেকে' },
      { en: 'the tallest', bn: 'সবচেয়ে লম্বা' },
      { en: 'cheap / expensive', bn: 'সস্তা / দামি' },
    ],
    practice: [
      { questionEn: 'Compare: Rina / tall / Karim.', questionBn: 'তুলনা করুন: Rina / tall / Karim।', answerEn: '"Rina is taller than Karim."', answerBn: '"Rina is taller than Karim." — tall → taller + than।' },
      { questionEn: 'Say this book is more interesting than that one.', questionBn: 'এই বইটি ওই বইটির চেয়ে বেশি মজার বলুন।', answerEn: '"This book is more interesting than that one."', answerBn: '"This book is more interesting than that one."' },
      { questionEn: 'What is the superlative of "good"?', questionBn: '"good"-এর superlative কী?', answerEn: 'Best.', answerBn: 'Best — good → better → best।' },
      { questionEn: 'Correct this: She is more taller than me.', questionBn: 'শুদ্ধ করুন: She is more taller than me।', answerEn: '"She is taller than me."', answerBn: '"She is taller than me." — -er-এর সঙ্গে more বসে না।' },
    ],
  },
  'giving-opinions': {
    explanationBn: [
      'মতামত দিতে বলি: "I think …" (আমার মনে হয় …), "In my opinion …" (আমার মতে …), "I believe …" (আমি বিশ্বাস করি …)। যেমন: "I think this book is very good."। একমত হতে: "I agree." (আমি একমত) বা "I agree with you."।',
      'দ্বিমত করতে ভদ্রভাবে বলি: "I do not agree." বা "I am sorry, but I do not think so."। সরাসরি "You are wrong." বলা অভদ্র শোনায় — তার বদলে বলুন: "I see it differently." (আমি বিষয়টি অন্যভাবে দেখি)।',
      'মতামতের পক্ষে কারণ দিন: "because" দিয়ে। যেমন: "I think cricket is the best game because it is exciting."। কারণ দিলে মতামত শক্তিশালী হয় — শুধু "I like it." বলার চেয়ে "I like it because …" অনেক ভালো।',
    ],
    explanationEn: [
      'To give an opinion, say: "I think …", "In my opinion …", "I believe …". For example: "I think this book is very good." To agree: "I agree." or "I agree with you."',
      'To disagree politely, say: "I do not agree." or "I am sorry, but I do not think so." Saying "You are wrong." directly sounds rude — say instead: "I see it differently."',
      'Give a reason for your opinion with "because". For example: "I think cricket is the best game because it is exciting." A reason makes an opinion stronger — "I like it because …" is much better than just "I like it."',
    ],
    examples: [
      { en: 'I think this book is very good.', bn: 'আমার মনে হয় এই বইটি খুব ভালো।' },
      { en: 'In my opinion, cricket is the best game.', bn: 'আমার মতে, ক্রিকেট সেরা খেলা।' },
      { en: 'I agree with you. It is a good idea.', bn: 'আমি তোমার সঙ্গে একমত। এটি একটি ভালো ধারণা।' },
      { en: 'I am sorry, but I do not think so.', bn: 'দুঃখিত, কিন্তু আমি তা মনে করি না।' },
      { en: 'I like football because it is exciting.', bn: 'আমি ফুটবল পছন্দ করি কারণ এটি রোমাঞ্চকর।' },
      { en: 'I believe English is very useful.', bn: 'আমি বিশ্বাস করি ইংরেজি খুব দরকারি।' },
    ],
    vocabulary: [
      { en: 'I think', bn: 'আমার মনে হয়' },
      { en: 'in my opinion', bn: 'আমার মতে' },
      { en: 'I agree', bn: 'আমি একমত' },
      { en: 'I do not agree', bn: 'আমি একমত নই' },
      { en: 'because', bn: 'কারণ' },
      { en: 'exciting', bn: 'রোমাঞ্চকর' },
    ],
    practice: [
      { questionEn: 'Give your opinion: This book is good.', questionBn: 'মতামত দিন: এই বইটি ভালো।', answerEn: '"I think this book is good."', answerBn: '"I think this book is good."' },
      { questionEn: 'Agree with your friend politely.', questionBn: 'বন্ধুর সঙ্গে ভদ্রভাবে একমত হোন।', answerEn: '"I agree with you."', answerBn: '"I agree with you."' },
      { questionEn: 'Disagree politely.', questionBn: 'ভদ্রভাবে দ্বিমত করুন।', answerEn: '"I am sorry, but I do not think so."', answerBn: '"I am sorry, but I do not think so."' },
      { questionEn: 'Say why you like cricket.', questionBn: 'কেন ক্রিকেট পছন্দ করেন বলুন।', answerEn: '"I like cricket because it is exciting."', answerBn: '"I like cricket because it is exciting." — because দিয়ে কারণ।' },
    ],
  },
};

Object.assign(LEVEL2_LESSON_BODIES, {
  'talking-on-the-phone': {
    explanationBn: [
      'ফোনে কথা বলার শুরুতে বলি: "Hello, this is Rina." (হ্যালো, আমি রিনা বলছি)। কাউকে চাইলে: "May I speak to Karim, please?" (দয়া করে করিমের সঙ্গে কথা বলতে পারি?)। ফোনে "this is" ব্যবহার করি — "I am" নয়।',
      'অন্য পাশের মানুষটি না থাকলে বলি: "He is not here now. Can I take a message?" (তিনি এখন এখানে নেই। আমি কি বার্তা নিতে পারি?)। বার্তা দিতে: "Please tell him Rina called." (দয়া করে তাঁকে বলবেন রিনা ফোন করেছিল)। নম্বর ভুল হলে: "Sorry, wrong number." (দুঃখিত, ভুল নম্বর)।',
      'ফোনে কথা শোনা না গেলে বলি: "Sorry, I cannot hear you. Can you speak louder, please?"। বিদায়ের সময়: "Thank you for calling. Goodbye!"। ফোনে কথা বলার সময় ধীরে ও স্পষ্ট করে বলুন।',
    ],
    explanationEn: [
      'On the phone, start with: "Hello, this is Rina." To ask for someone: "May I speak to Karim, please?" On the phone we say "this is" — not "I am".',
      'If the person is not there, say: "He is not here now. Can I take a message?" To leave a message: "Please tell him Rina called." If you dialled the wrong number: "Sorry, wrong number."',
      'If you cannot hear well, say: "Sorry, I cannot hear you. Can you speak louder, please?" To end the call: "Thank you for calling. Goodbye!" Speak slowly and clearly on the phone.',
      'When the call ends, always say goodbye politely — a short "Thank you, goodbye!" leaves a good feeling. If you miss a call, call back as soon as you can and say: "Sorry, I missed your call."',
    ],
    examples: [
      { en: 'Hello, this is Rina speaking.', bn: 'হ্যালো, আমি রিনা বলছি।' },
      { en: 'May I speak to Karim, please?', bn: 'দয়া করে করিমের সঙ্গে কথা বলতে পারি?' },
      { en: 'Sorry, he is not here now.', bn: 'দুঃখিত, তিনি এখন এখানে নেই।' },
      { en: 'Can I take a message?', bn: 'আমি কি বার্তা নিতে পারি?' },
      { en: 'Please tell him Rina called.', bn: 'দয়া করে তাঁকে বলবেন রিনা ফোন করেছিল।' },
      { en: 'Sorry, I cannot hear you. Can you speak louder, please?', bn: 'দুঃখিত, আপনার কথা শুনতে পাচ্ছি না। দয়া করে একটু জোরে বলবেন?' },
    ],
    vocabulary: [
      { en: 'this is Rina speaking', bn: 'আমি রিনা বলছি' },
      { en: 'may I speak to…?', bn: '…এর সঙ্গে কথা বলতে পারি?' },
      { en: 'take a message', bn: 'বার্তা নেওয়া' },
      { en: 'wrong number', bn: 'ভুল নম্বর' },
      { en: 'speak louder', bn: 'জোরে বলা' },
      { en: 'call back', bn: 'আবার ফোন করা' },
    ],
    practice: [
      { questionEn: 'Introduce yourself on the phone.', questionBn: 'ফোনে নিজের পরিচয় দিন।', answerEn: '"Hello, this is Rina speaking."', answerBn: '"Hello, this is Rina speaking." — ফোনে this is।' },
      { questionEn: 'Ask to speak to Karim.', questionBn: 'করিমের সঙ্গে কথা বলতে চান।', answerEn: '"May I speak to Karim, please?"', answerBn: '"May I speak to Karim, please?"' },
      { questionEn: 'Say he is not here now.', questionBn: 'তিনি এখন এখানে নেই বলুন।', answerEn: '"Sorry, he is not here now."', answerBn: '"Sorry, he is not here now."' },
      { questionEn: 'Leave a message: Rina called.', questionBn: 'বার্তা দিন: রিনা ফোন করেছিল।', answerEn: '"Please tell him Rina called."', answerBn: '"Please tell him Rina called."' },
    ],
  },
  'invitations-suggestions': {
    explanationBn: [
      'আমন্ত্রণ জানাতে বলি: "Would you like to come to my house tomorrow?" (তুমি কি আগামীকাল আমার বাড়িতে আসতে চাও?)। "Let’s …" দিয়েও প্রস্তাব দেওয়া যায়: "Let’s play cricket on Friday." (চলো শুক্রবার ক্রিকেট খেলি)।',
      'প্রস্তাব দিতে আরও বলি: "How about …?" (…কেমন হয়?) — "How about a cup of tea?" (এক কাপ চা কেমন হয়?)। "Why don’t we …?" — "Why don’t we go to the park?" (আমরা পার্কে যাই না কেন?)।',
      'আমন্ত্রণ গ্রহণ করতে: "Yes, I would love to." (হ্যাঁ, খুব খুশি হবো) বা "That sounds great!" (দারুণ শোনাচ্ছে!)। ভদ্রভাবে না করতে: "I am sorry, I cannot come. I am busy tomorrow." (দুঃখিত, আসতে পারবো না। আগামীকাল ব্যস্ত আছি)।',
    ],
    explanationEn: [
      'To invite someone, say: "Would you like to come to my house tomorrow?" You can also suggest with "Let’s …": "Let’s play cricket on Friday."',
      'More ways to suggest: "How about …?" — "How about a cup of tea?" "Why don’t we …?" — "Why don’t we go to the park?"',
      'To accept an invitation: "Yes, I would love to." or "That sounds great!" To refuse politely: "I am sorry, I cannot come. I am busy tomorrow."',
      'To accept, say "Yes, I would love to!" and to refuse politely, say "Thank you, but I cannot come this time." Always add a reason when you refuse — "I am busy on Friday" sounds kind and honest.',
    ],
    examples: [
      { en: 'Would you like to come to my birthday party?', bn: 'তুমি কি আমার জন্মদিনের অনুষ্ঠানে আসতে চাও?' },
      { en: 'Let’s play cricket on Friday.', bn: 'চলো শুক্রবার ক্রিকেট খেলি।' },
      { en: 'How about a cup of tea?', bn: 'এক কাপ চা কেমন হয়?' },
      { en: 'Why don’t we go to the park?', bn: 'আমরা পার্কে যাই না কেন?' },
      { en: 'Yes, I would love to. Thank you!', bn: 'হ্যাঁ, খুব খুশি হবো। ধন্যবাদ!' },
      { en: 'I am sorry, I cannot come. I am busy tomorrow.', bn: 'দুঃখিত, আসতে পারবো না। আগামীকাল ব্যস্ত আছি।' },
    ],
    vocabulary: [
      { en: 'would you like to…?', bn: '…চাও?' },
      { en: 'let’s…', bn: 'চলো …' },
      { en: 'how about…?', bn: '…কেমন হয়?' },
      { en: 'why don’t we…?', bn: 'আমরা … যাই না কেন?' },
      { en: 'I would love to', bn: 'খুব খুশি হবো' },
      { en: 'that sounds great', bn: 'দারুণ শোনাচ্ছে' },
    ],
    practice: [
      { questionEn: 'Invite a friend to your house tomorrow.', questionBn: 'বন্ধুকে আগামীকাল বাড়িতে আসার আমন্ত্রণ জানান।', answerEn: '"Would you like to come to my house tomorrow?"', answerBn: '"Would you like to come to my house tomorrow?"' },
      { questionEn: 'Suggest playing cricket on Friday.', questionBn: 'শুক্রবার ক্রিকেট খেলার প্রস্তাব দিন।', answerEn: '"Let’s play cricket on Friday."', answerBn: '"Let’s play cricket on Friday."' },
      { questionEn: 'Accept the invitation happily.', questionBn: 'খুশি হয়ে আমন্ত্রণ গ্রহণ করুন।', answerEn: '"Yes, I would love to. Thank you!"', answerBn: '"Yes, I would love to. Thank you!"' },
      { questionEn: 'Refuse politely — you are busy tomorrow.', questionBn: 'ভদ্রভাবে না করুন — আগামীকাল ব্যস্ত আছেন।', answerEn: '"I am sorry, I cannot come. I am busy tomorrow."', answerBn: '"I am sorry, I cannot come. I am busy tomorrow."' },
    ],
  },
  'past-experiences': {
    explanationBn: [
      'অতীতের অভিজ্ঞতা বলতে past tense ব্যবহার করি — তবে গল্প বলার সময় ঘটনার ক্রম ঠিক রাখা জরুরি: first, then, after that, finally। যেমন: "First I went to the market. Then I bought a shirt. Finally I came home."।',
      'অভিজ্ঞতা বলার সময় অনুভূতিও যোগ করুন: "I was very happy." (আমি খুব খুশি ছিলাম), "It was a wonderful day." (দিনটি চমৎকার ছিল)। Was/were দিয়ে অতীতের অবস্থা বলা হয়: "I was at home." "They were very kind."।',
      'কোনো অভিজ্ঞতা কখনো হয়নি বলতে: "I have never been to Dhaka." — have never + past participle। আর অভিজ্ঞতা আছে বলতে: "I have visited Cox’s Bazar."। এই রূপটি (present perfect) পরের লেভেলে বিস্তারিত আসবে; এখানে শুধু চেনা থাকলেই চলবে।',
    ],
    explanationEn: [
      'To talk about past experiences, use the past tense — and keep the order of events clear: first, then, after that, finally. For example: "First I went to the market. Then I bought a shirt. Finally I came home."',
      'Add feelings too: "I was very happy.", "It was a wonderful day." Use was/were for past states: "I was at home.", "They were very kind."',
      'To say you have never had an experience: "I have never been to Dhaka." — have never + past participle. To say you have: "I have visited Cox’s Bazar." This form (present perfect) is covered in detail in the next level; knowing it here is enough.',
    ],
    examples: [
      { en: 'First I went to the market. Then I bought a shirt.', bn: 'প্রথমে বাজারে গিয়েছিলাম। তারপর একটি শার্ট কিনেছিলাম।' },
      { en: 'It was a wonderful day. I was very happy.', bn: 'দিনটি চমৎকার ছিল। আমি খুব খুশি ছিলাম।' },
      { en: 'I have never been to Dhaka.', bn: 'আমি কখনো ঢাকা যাইনি।' },
      { en: 'I have visited Cox’s Bazar.', bn: 'আমি কক্সবাজার গিয়েছি।' },
      { en: 'Last year we went to a village. The people were very kind.', bn: 'গত বছর আমরা একটি গ্রামে গিয়েছিলাম। মানুষগুলো খুব দয়ালু ছিল।' },
      { en: 'Finally I came home and told my mother everything.', bn: 'অবশেষে বাড়ি ফিরে মাকে সব বলেছিলাম।' },
    ],
    vocabulary: [
      { en: 'first / then / finally', bn: 'প্রথমে / তারপর / অবশেষে' },
      { en: 'wonderful', bn: 'চমৎকার' },
      { en: 'was / were', bn: 'ছিল' },
      { en: 'I have never…', bn: 'আমি কখনো …নি' },
      { en: 'experience', bn: 'অভিজ্ঞতা' },
      { en: 'last year', bn: 'গত বছর' },
    ],
    practice: [
      { questionEn: 'Tell a short story with first, then, finally.', questionBn: 'first, then, finally দিয়ে একটি ছোট গল্প বলুন।', answerEn: '"First I went to the market. Then I bought a book. Finally I came home."', answerBn: 'নিজের গল্প দিয়ে বলুন — ক্রম ঠিক রাখুন।' },
      { questionEn: 'Say you were very happy yesterday.', questionBn: 'গতকাল খুব খুশি ছিলেন বলুন।', answerEn: '"I was very happy yesterday."', answerBn: '"I was very happy yesterday." — was।' },
      { questionEn: 'Say you have never been to Dhaka.', questionBn: 'কখনো ঢাকা যাননি বলুন।', answerEn: '"I have never been to Dhaka."', answerBn: '"I have never been to Dhaka."' },
      { questionEn: 'Say the day was wonderful.', questionBn: 'দিনটি চমৎকার ছিল বলুন।', answerEn: '"It was a wonderful day."', answerBn: '"It was a wonderful day."' },
    ],
  },
  'everyday-problems': {
    explanationBn: [
      'দৈনন্দিন সমস্যা বলতে বলি: "I have a problem." (আমার একটি সমস্যা আছে)। সমস্যাটি বলুন: "My phone is not working." (আমার ফোন কাজ করছে না), "I lost my book." (আমার বই হারিয়ে গেছে), "I am feeling sick." (আমার শরীর খারাপ লাগছে)।',
      'সাহায্য চাইতে: "Can you help me, please?" (দয়া করে সাহায্য করবেন?)। সমাধান দিতে: "You should …" (তোমার … করা উচিত) — "You should drink water." (তোমার পানি খাওয়া উচিত), "You should go to the doctor." (তোমার ডাক্তারের কাছে যাওয়া উচিত)।',
      'সমস্যা মিটে গেলে বলি: "Thank you! The problem is solved." (ধন্যবাদ! সমস্যা মিটে গেছে)। আর সমস্যা এখনো থাকলে: "The problem is still there." (সমস্যাটি এখনো আছে)।',
    ],
    explanationEn: [
      'To talk about an everyday problem, say: "I have a problem." Then say what it is: "My phone is not working.", "I lost my book.", "I am feeling sick."',
      'To ask for help: "Can you help me, please?" To offer a solution: "You should …" — "You should drink water.", "You should go to the doctor."',
      'When the problem is fixed, say: "Thank you! The problem is solved." If it is still there: "The problem is still there."',
      'When someone tells you a problem, first listen with care and say "I am sorry to hear that." Then offer help: "Can I help you?" Small kind words make a big difference when someone is in trouble.',
    ],
    examples: [
      { en: 'I have a problem. My phone is not working.', bn: 'আমার একটি সমস্যা আছে। আমার ফোন কাজ করছে না।' },
      { en: 'I lost my book in the classroom.', bn: 'শ্রেণিকক্ষে আমার বই হারিয়ে গেছে।' },
      { en: 'Can you help me, please?', bn: 'দয়া করে সাহায্য করবেন?' },
      { en: 'You should drink water and take rest.', bn: 'তোমার পানি খাওয়া ও বিশ্রাম নেওয়া উচিত।' },
      { en: 'You should go to the doctor.', bn: 'তোমার ডাক্তারের কাছে যাওয়া উচিত।' },
      { en: 'Thank you! The problem is solved.', bn: 'ধন্যবাদ! সমস্যা মিটে গেছে।' },
    ],
    vocabulary: [
      { en: 'problem', bn: 'সমস্যা' },
      { en: 'is not working', bn: 'কাজ করছে না' },
      { en: 'lost', bn: 'হারিয়ে গেছে' },
      { en: 'feeling sick', bn: 'শরীর খারাপ' },
      { en: 'you should…', bn: 'তোমার … করা উচিত' },
      { en: 'solved', bn: 'মিটে গেছে' },
    ],
    practice: [
      { questionEn: 'Say your phone is not working.', questionBn: 'ফোন কাজ করছে না বলুন।', answerEn: '"My phone is not working."', answerBn: '"My phone is not working."' },
      { questionEn: 'Ask for help politely.', questionBn: 'ভদ্রভাবে সাহায্য চান।', answerEn: '"Can you help me, please?"', answerBn: '"Can you help me, please?"' },
      { questionEn: 'Give advice: drink water.', questionBn: 'পরামর্শ দিন: পানি খাওয়া।', answerEn: '"You should drink water."', answerBn: '"You should drink water." — should।' },
      { questionEn: 'Say the problem is solved.', questionBn: 'সমস্যা মিটে গেছে বলুন।', answerEn: '"The problem is solved."', answerBn: '"The problem is solved."' },
    ],
  },
});

Object.assign(LEVEL2_LESSON_BODIES, {
  'ordering-food': {
    explanationBn: [
      'খাবার অর্ডার করতে বলি: "I would like …" (আমি … চাই) — "I would like a plate of rice, please." (দয়া করে এক প্লেট ভাত চাই)। "Can I have …?" দিয়েও চাওয়া যায়: "Can I have a cup of tea?" (এক কাপ চা পেতে পারি?)।',
      'খাবার সম্পর্কে জানতে: "What do you have today?" (আজ কী আছে?)। ঝাল-মিষ্টি বোঝাতে: "Is it spicy?" (এটি কি ঝাল?) — "No, it is not spicy. It is very tasty." (না, ঝাল নয়। খুব সুস্বাদু)।',
      'বিল চাইতে: "Can I have the bill, please?" (দয়া করে বিলটা দেবেন?)। খাবার ভালো লাগলে বলুন: "The food was delicious. Thank you!" (খাবারটি সুস্বাদু ছিল। ধন্যবাদ!)।',
    ],
    explanationEn: [
      'To order food, say: "I would like …" — "I would like a plate of rice, please." You can also say: "Can I have …?" — "Can I have a cup of tea?"',
      'To ask about the food: "What do you have today?" For spicy or sweet: "Is it spicy?" — "No, it is not spicy. It is very tasty."',
      'To ask for the bill: "Can I have the bill, please?" If you liked the food, say: "The food was delicious. Thank you!"',
      'When the food arrives, the waiter may ask "Is everything okay?" You can answer "Yes, thank you, it is very tasty!" If something is wrong, say it politely: "Excuse me, this soup is cold. Could you warm it, please?"',
    ],
    examples: [
      { en: 'I would like a plate of rice, please.', bn: 'দয়া করে এক প্লেট ভাত চাই।' },
      { en: 'Can I have a cup of tea?', bn: 'এক কাপ চা পেতে পারি?' },
      { en: 'What do you have today?', bn: 'আজ কী আছে?' },
      { en: 'Is it spicy? — No, it is not spicy.', bn: 'এটি কি ঝাল? — না, ঝাল নয়।' },
      { en: 'Can I have the bill, please?', bn: 'দয়া করে বিলটা দেবেন?' },
      { en: 'The food was delicious. Thank you!', bn: 'খাবারটি সুস্বাদু ছিল। ধন্যবাদ!' },
    ],
    vocabulary: [
      { en: 'I would like…', bn: 'আমি … চাই' },
      { en: 'a plate of rice', bn: 'এক প্লেট ভাত' },
      { en: 'spicy', bn: 'ঝাল' },
      { en: 'tasty / delicious', bn: 'সুস্বাদু' },
      { en: 'the bill', bn: 'বিল' },
      { en: 'menu', bn: 'খাবারের তালিকা' },
    ],
    practice: [
      { questionEn: 'Order a plate of rice politely.', questionBn: 'ভদ্রভাবে এক প্লেট ভাত অর্ডার করুন।', answerEn: '"I would like a plate of rice, please."', answerBn: '"I would like a plate of rice, please."' },
      { questionEn: 'Ask for a cup of tea.', questionBn: 'এক কাপ চা চান।', answerEn: '"Can I have a cup of tea?"', answerBn: '"Can I have a cup of tea?"' },
      { questionEn: 'Ask if the food is spicy.', questionBn: 'খাবার ঝাল কি না জিজ্ঞাসা করুন।', answerEn: '"Is it spicy?"', answerBn: '"Is it spicy?"' },
      { questionEn: 'Ask for the bill.', questionBn: 'বিল চান।', answerEn: '"Can I have the bill, please?"', answerBn: '"Can I have the bill, please?"' },
    ],
  },
  'talking-about-travel': {
    explanationBn: [
      'ভ্রমণ নিয়ে কথা বলতে: "I am going to visit Cox’s Bazar next month." (আমি আগামী মাসে কক্সবাজার যাবো)। যাতায়াতের মাধ্যম: "We will go by bus." (আমরা বাসে যাবো), "by train" (ট্রেনে), "by boat" (নৌকায়)।',
      'ভ্রমণের অভিজ্ঞতা: "The sea was beautiful." (সমুদ্রটি সুন্দর ছিল), "We stayed in a hotel." (আমরা হোটেলে ছিলাম)। কতদিন থাকবেন জানতে: "How long will you stay?" (আপনি কতদিন থাকবেন?) — "We will stay for three days." (আমরা তিনদিন থাকবো)।',
      'টিকিট কিনতে: "I want to buy two tickets to Dhaka." (আমি ঢাকার দুটি টিকিট কিনতে চাই)। ভাড়া জানতে: "How much is the ticket?" (টিকিটের দাম কত?)।',
      'ভ্রমণের সময় টিকিট ও পাসপোর্ট সবসময় নিরাপদ জায়গায় রাখুন। পথ হারালে স্থানীয় কাউকে জিজ্ঞেস করুন: "Excuse me, how can I go to the station?" — বেশিরভাগ মানুষই ভ্রমণকারীকে সাহায্য করতে খুশি হয়।',
    ],
    explanationEn: [
      'To talk about travel, say: "I am going to visit Cox’s Bazar next month." For transport: "We will go by bus.", "by train", "by boat".',
      'About the trip: "The sea was beautiful.", "We stayed in a hotel." To ask how long: "How long will you stay?" — "We will stay for three days."',
      'To buy a ticket: "I want to buy two tickets to Dhaka." To ask the fare: "How much is the ticket?"',
      'When you travel, always keep your ticket and passport in a safe place. If you lose your way, ask a local person: "Excuse me, how can I go to the station?" Most people are happy to help a traveller.',
    ],
    examples: [
      { en: 'I am going to visit Cox’s Bazar next month.', bn: 'আমি আগামী মাসে কক্সবাজার যাবো।' },
      { en: 'We will go by bus.', bn: 'আমরা বাসে যাবো।' },
      { en: 'The sea was beautiful.', bn: 'সমুদ্রটি সুন্দর ছিল।' },
      { en: 'How long will you stay? — We will stay for three days.', bn: 'আপনি কতদিন থাকবেন? — আমরা তিনদিন থাকবো।' },
      { en: 'I want to buy two tickets to Dhaka.', bn: 'আমি ঢাকার দুটি টিকিট কিনতে চাই।' },
      { en: 'We stayed in a small hotel near the sea.', bn: 'আমরা সমুদ্রের কাছে একটি ছোট হোটেলে ছিলাম।' },
    ],
    vocabulary: [
      { en: 'visit', bn: 'ঘুরতে যাওয়া' },
      { en: 'by bus / by train', bn: 'বাসে / ট্রেনে' },
      { en: 'ticket', bn: 'টিকিট' },
      { en: 'stay', bn: 'থাকা' },
      { en: 'sea / beach', bn: 'সমুদ্র / সৈকত' },
      { en: 'hotel', bn: 'হোটেল' },
    ],
    practice: [
      { questionEn: 'Say you are going to visit Cox’s Bazar next month.', questionBn: 'আগামী মাসে কক্সবাজার যাবেন বলুন।', answerEn: '"I am going to visit Cox’s Bazar next month."', answerBn: '"I am going to visit Cox’s Bazar next month."' },
      { questionEn: 'Say you will go by train.', questionBn: 'ট্রেনে যাবেন বলুন।', answerEn: '"We will go by train."', answerBn: '"We will go by train."' },
      { questionEn: 'Ask the ticket price.', questionBn: 'টিকিটের দাম জিজ্ঞাসা করুন।', answerEn: '"How much is the ticket?"', answerBn: '"How much is the ticket?"' },
      { questionEn: 'Say you stayed in a hotel for three days.', questionBn: 'তিনদিন হোটেলে ছিলেন বলুন।', answerEn: '"We stayed in a hotel for three days."', answerBn: '"We stayed in a hotel for three days."' },
    ],
  },
  'talking-about-weather': {
    explanationBn: [
      'আবহাওয়া নিয়ে কথা বলতে: "What is the weather like today?" (আজ আবহাওয়া কেমন?) — "It is sunny today." (আজ রোদ উঠেছে), "It is cloudy." (মেঘলা), "It is raining." (বৃষ্টি পড়ছে), "It is very hot." (খুব গরম)।',
      'ঋতু নিয়ে: "It is summer now." (এখন গ্রীষ্মকাল), "It is winter." (শীতকাল)। বৃষ্টির দিনে: "Take an umbrella." (ছাতা নিন)। গরমের দিনে: "Drink more water." (বেশি পানি খান)।',
      'আগামীকালের আবহাওয়া জানতে: "What will the weather be like tomorrow?" (আগামীকাল আবহাওয়া কেমন হবে?) — "It will rain tomorrow." (আগামীকাল বৃষ্টি হবে)।',
      'বাইরে যাওয়ার আগে সবসময় আবহাওয়া দেখে নিন। বৃষ্টি হলে ছাতা সঙ্গে নিন। গরমে প্রচুর পানি পান করুন আর হালকা পোশাক পরুন। আবহাওয়া নিয়ে কথা বলা যে কারও সঙ্গে আলাপ শুরু করার একটি বন্ধুত্বপূর্ণ উপায়।',
    ],
    explanationEn: [
      'To talk about the weather, ask: "What is the weather like today?" — "It is sunny today.", "It is cloudy.", "It is raining.", "It is very hot."',
      'About seasons: "It is summer now.", "It is winter." On a rainy day: "Take an umbrella." On a hot day: "Drink more water."',
      'To ask about tomorrow: "What will the weather be like tomorrow?" — "It will rain tomorrow."',
      'Before you go out, always check the weather. If it is going to rain, take an umbrella with you. In hot weather, drink plenty of water and wear light clothes. Talking about the weather is also a friendly way to start a conversation with anyone.',
    ],
    examples: [
      { en: 'What is the weather like today?', bn: 'আজ আবহাওয়া কেমন?' },
      { en: 'It is sunny today.', bn: 'আজ রোদ উঠেছে।' },
      { en: 'It is raining. Take an umbrella.', bn: 'বৃষ্টি পড়ছে। ছাতা নিন।' },
      { en: 'It is very hot today.', bn: 'আজ খুব গরম।' },
      { en: 'It is winter now. It is cold in the morning.', bn: 'এখন শীতকাল। সকালে ঠান্ডা থাকে।' },
      { en: 'It will rain tomorrow.', bn: 'আগামীকাল বৃষ্টি হবে।' },
    ],
    vocabulary: [
      { en: 'sunny', bn: 'রোদেলা' },
      { en: 'cloudy', bn: 'মে�ঘলা' },
      { en: 'rainy', bn: 'বৃষ্টির দিন' },
      { en: 'hot / cold', bn: 'গরম / ঠান্ডা' },
      { en: 'summer / winter', bn: 'গ্রীষ্ম / শীত' },
      { en: 'umbrella', bn: 'ছাতা' },
    ],
    practice: [
      { questionEn: 'Ask about today’s weather.', questionBn: 'আজকের আবহাওয়া জিজ্ঞাসা করুন।', answerEn: '"What is the weather like today?"', answerBn: '"What is the weather like today?"' },
      { questionEn: 'Say it is raining.', questionBn: 'বৃষ্টি পড়ছে বলুন।', answerEn: '"It is raining."', answerBn: '"It is raining." — present continuous।' },
      { questionEn: 'Say it is winter now.', questionBn: 'এখন শীতকাল বলুন।', answerEn: '"It is winter now."', answerBn: '"It is winter now."' },
      { questionEn: 'Say it will rain tomorrow.', questionBn: 'আগামীকাল বৃষ্টি হবে বলুন।', answerEn: '"It will rain tomorrow."', answerBn: '"It will rain tomorrow." — will।' },
    ],
  },
  'short-story': {
    explanationBn: [
      'ছোট গল্প পড়া ও বলার ছক: শুরুতে পরিচয় — "Once there was a boy named Rahim." (একদা রহিম নামে একটি ছেলে ছিল)। তারপর ঘটনা — "One day he went to the market." (একদিন সে বাজারে গেল)। শেষে ফলাফল ও শিক্ষা — "He was very happy." (সে খুব খুশি ছিল)।',
      'গল্প বলার সময় past tense ব্যবহার করুন আর ঘটনার ক্রম ঠিক রাখুন: first, then, after that, finally। গল্পের চরিত্র ও জায়গা প্রথমেই পরিচয় করিয়ে দিন, যাতে শ্রোতা বুঝতে পারে গল্পটি কার ও কোথাকার।',
      'গল্প শেষ করে নিজের মতামত দিন: "I liked the story because …" (গল্পটি আমার ভালো লেগেছে কারণ …)। আর অন্যের গল্প শুনে জিজ্ঞাসা করুন: "What happened then?" (তারপর কী হলো?)।',
    ],
    explanationEn: [
      'A short story follows a frame: first the introduction — "Once there was a boy named Rahim." Then the events — "One day he went to the market." Finally the ending and the lesson — "He was very happy."',
      'When you tell a story, use the past tense and keep the order of events clear: first, then, after that, finally. Introduce the characters and the place first, so the listener knows who the story is about and where it happens.',
      'After a story, give your opinion: "I liked the story because …". And when you listen to someone’s story, ask: "What happened then?"',
    ],
    examples: [
      { en: 'Once there was a boy named Rahim.', bn: 'একদা রহিম নামে একটি ছেলে ছিল।' },
      { en: 'One day he went to the market with his mother.', bn: 'একদিন সে তার মায়ের সঙ্গে বাজারে গেল।' },
      { en: 'He saw a small bird in a cage. The bird was very sad.', bn: 'সে খাঁচায় একটি ছোট পাখি দেখল। পাখিটি খুব দুঃখিত ছিল।' },
      { en: 'Rahim bought the bird and set it free.', bn: 'রহিম পাখিটি কিনে ছেড়ে দিল।' },
      { en: 'The bird flew away happily. Rahim was very happy too.', bn: 'পাখিটি খুশি হয়ে উড়ে গেল। রহিমও খুব খুশি হলো।' },
      { en: 'I liked the story because it teaches kindness.', bn: 'গল্পটি আমার ভালো লেগেছে কারণ এটি দয়া শেখায়।' },
    ],
    vocabulary: [
      { en: 'once upon a time', bn: 'একদা' },
      { en: 'one day', bn: 'একদিন' },
      { en: 'finally', bn: 'অবশেষে' },
      { en: 'kindness', bn: 'দয়া' },
      { en: 'set free', bn: 'মুক্ত করে দেওয়া' },
      { en: 'flew away', bn: 'উড়ে গেল' },
    ],
    practice: [
      { questionEn: 'Start a story in one sentence.', questionBn: 'একটি বাক্যে গল্প শুরু করুন।', answerEn: '"Once there was a boy named Rahim."', answerBn: '"Once there was a boy named Rahim." — Once দিয়েই শুরু।' },
      { questionEn: 'Say what happened one day.', questionBn: 'একদিন কী হলো বলুন।', answerEn: '"One day he went to the market."', answerBn: '"One day he went to the market." — past tense।' },
      { questionEn: 'End the story: he was very happy.', questionBn: 'গল্প শেষ করুন: সে খুব খুশি ছিল।', answerEn: '"He was very happy."', answerBn: '"He was very happy." — was।' },
      { questionEn: 'Say why you liked the story.', questionBn: 'কেন গল্পটি ভালো লেগেছে বলুন।', answerEn: '"I liked the story because it teaches kindness."', answerBn: '"I liked the story because it teaches kindness." — because।' },
    ],
  },
});

export const LEVEL2_LESSON_SPOKEN: Record<string, LessonSpoken> = {
  'present-continuous': {
    dialogue: {
      personAEn: 'Karim',
      personABn: 'করিম',
      personBEn: 'Rina',
      personBBn: 'রিনা',
      lines: [
        { who: 'A', en: 'Hello, Rina! What are you doing now?', bn: 'হ্যালো, রিনা! তুমি এখন কী করছো?' },
        { who: 'B', en: 'I am reading a book. It is very interesting.', bn: 'আমি বই পড়ছি। এটি খুব মজার।' },
        { who: 'A', en: 'What is your brother doing?', bn: 'তোমার ভাই কী করছে?' },
        { who: 'B', en: 'He is playing football in the field.', bn: 'সে মাঠে ফুটবল খেলছে।' },
        { who: 'A', en: 'Is your mother cooking now?', bn: 'তোমার মা কি এখন রান্না করছেন?' },
        { who: 'B', en: 'Yes, she is cooking rice in the kitchen.', bn: 'হ্যাঁ, তিনি রান্নাঘরে ভাত রান্না করছেন।' },
        { who: 'A', en: 'It is raining today. Are you going out?', bn: 'আজ বৃষ্টি পড়ছে। তুমি কি বাইরে যাচ্ছো?' },
        { who: 'B', en: 'No, I am not going out. I am staying at home.', bn: 'না, বাইরে যাচ্ছি না। বাড়িতে থাকছি।' },
      ],
    },
    mission: {
      taskEn: 'Look around you and say in 6 sentences what people are doing right now — use am/is/are + verb-ing.',
      taskBn: 'আশেপাশে তাকিয়ে ৬টি বাক্যে বলুন এখন কে কী করছে — am/is/are + verb-ing ব্যবহার করুন।',
      tipEn: 'Start with "I am …", "She is …", "They are …".',
      tipBn: '"I am …", "She is …", "They are …" দিয়ে শুরু করুন।',
      seconds: 60,
    },
  },
  'future-plans': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Karim, what are you going to do tomorrow?', bn: 'করিম, আগামীকাল তুমি কী করবে?' },
        { who: 'B', en: 'I am going to visit my grandmother. What about you?', bn: 'আমি দাদির কাছে যাবো। আর তুমি?' },
        { who: 'A', en: 'I will help my mother at home. Then I will read my English book.', bn: 'আমি বাড়িতে মাকে সাহায্য করবো। তারপর ইংরেজি বই পড়বো।' },
        { who: 'B', en: 'Will you play cricket on Friday?', bn: 'শুক্রবার কি ক্রিকেট খেলবে?' },
        { who: 'A', en: 'Yes, we are going to play cricket on Friday morning.', bn: 'হ্যাঁ, আমরা শুক্রবার সকালে ক্রিকেট খেলবো।' },
        { who: 'B', en: 'I will come too! I am going to bring my new bat.', bn: 'আমিও আসবো! আমি আমার নতুন ব্যাট নিয়ে আসবো।' },
        { who: 'A', en: 'Great! Next week I am going to visit Dhaka.', bn: 'দারুণ! আগামী সপ্তাহে আমি ঢাকা যাবো।' },
        { who: 'B', en: 'Have a nice trip! I will wait for your story.', bn: 'তোমার ভ্রমণ সুন্দর হোক! তোমার গল্পের অপেক্ষায় থাকবো।' },
      ],
    },
    mission: {
      taskEn: 'Talk for 60 seconds about your plans for tomorrow and next week — use "will" and "going to".',
      taskBn: 'আগামীকাল ও আগামী সপ্তাহের পরিকল্পনা নিয়ে ৬০ সেকেন্ড বলুন — "will" ও "going to" ব্যবহার করুন।',
      tipEn: 'Plan already made? Use "going to". Decision now? Use "will".',
      tipBn: 'পরিকল্পনা আগে থেকে ঠিক থাকলে "going to", এখনই সিদ্ধান্ত নিলে "will"।',
      seconds: 60,
    },
  },
  'making-comparisons': {
    dialogue: {
      personAEn: 'Karim',
      personABn: 'করিম',
      personBEn: 'Rina',
      personBBn: 'রিনা',
      lines: [
        { who: 'A', en: 'Rina, which book is better — this one or that one?', bn: 'রিনা, কোন বইটি ভালো — এটি নাকি ওটি?' },
        { who: 'B', en: 'This book is more interesting than that book.', bn: 'এই বইটি ওই বইটির চেয়ে বেশি মজার।' },
        { who: 'A', en: 'Is Dhaka bigger than Chattogram?', bn: 'ঢাকা কি চট্টগ্রামের চেয়ে বড়?' },
        { who: 'B', en: 'Yes, Dhaka is bigger than Chattogram. But Chattogram is more beautiful.', bn: 'হ্যাঁ, ঢাকা চট্টগ্রামের চেয়ে বড়। তবে চট্টগ্রাম আরও সুন্দর।' },
        { who: 'A', en: 'Who is taller — you or your brother?', bn: 'কে লম্বা — তুমি নাকি তোমার ভাই?' },
        { who: 'B', en: 'My brother is taller than me. He is the tallest boy in our class.', bn: 'আমার ভাই আমার চেয়ে লম্বা। সে আমাদের ক্লাসের সবচেয়ে লম্বা ছেলে।' },
        { who: 'A', en: 'My English is better than before. I practise every day!', bn: 'আমার ইংরেজি আগের চেয়ে ভালো। আমি প্রতিদিন অনুশীলন করি!' },
        { who: 'B', en: 'That is true! You are the best student in our class.', bn: 'এটি সত্যি! তুমি আমাদের ক্লাসের সেরা শিক্ষার্থী।' },
      ],
    },
    mission: {
      taskEn: 'Compare two things you know well — two books, two friends, two places — in 5 sentences with -er/more/the most.',
      taskBn: 'ভালোভাবে চেনেন এমন দুটি জিনিসের তুলনা করুন — দুটি বই, দুই বন্ধু, দুটি জায়গা — -er/more/the most দিয়ে ৫টি বাক্যে।',
      tipEn: 'Short word? Add -er. Long word? Use more. The most? Add the + -est/most.',
      tipBn: 'ছোট শব্দে -er, লম্বা শব্দে more, সবচেয়ে বোঝাতে the + -est/most।',
      seconds: 60,
    },
  },
  'giving-opinions': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Karim, what do you think about cricket?', bn: 'করিম, ক্রিকেট নিয়ে তুমি কী মনে করো?' },
        { who: 'B', en: 'In my opinion, cricket is the best game. I love it!', bn: 'আমার মতে, ক্রিকেট সেরা খেলা। আমি এটি খুব ভালোবাসি!' },
        { who: 'A', en: 'I agree with you. It is very exciting.', bn: 'আমি তোমার সঙ্গে একমত। এটি খুব রোমাঞ্চকর।' },
        { who: 'B', en: 'Do you think football is better than cricket?', bn: 'তুমি কি মনে করো ফুটবল ক্রিকেটের চেয়ে ভালো?' },
        { who: 'A', en: 'I am sorry, but I do not think so. Cricket is better because it is more exciting.', bn: 'দুঃখিত, কিন্তু আমি তা মনে করি না। ক্রিকেট ভালো কারণ এটি আরও রোমাঞ্চকর।' },
        { who: 'B', en: 'I see it differently, but that is okay. We can both be right!', bn: 'আমি বিষয়টি অন্যভাবে দেখি, তবে তাতে সমস্যা নেই। আমরা দুজনেই ঠিক হতে পারি!' },
        { who: 'A', en: 'I believe English is very useful for our future.', bn: 'আমি বিশ্বাস করি ইংরেজি আমাদের ভবিষ্যতের জন্য খুব দরকারি।' },
        { who: 'B', en: 'I agree. That is why we practise every day!', bn: 'আমি একমত। এজন্যই আমরা প্রতিদিন অনুশীলন করি!' },
      ],
    },
    mission: {
      taskEn: 'Give your opinion on two topics — your favourite game and your favourite food — with a reason for each, using "because".',
      taskBn: 'দুটি বিষয়ে মতামত দিন — প্রিয় খেলা ও প্রিয় খাবার — প্রতিটির কারণসহ, "because" ব্যবহার করে।',
      tipEn: 'Start with "I think …" and add the reason: "I like it because …".',
      tipBn: '"I think …" দিয়ে শুরু করুন আর কারণ যোগ করুন: "I like it because …"।',
      seconds: 60,
    },
  },
};

Object.assign(LEVEL2_LESSON_SPOKEN, {
  'talking-on-the-phone': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Hello, this is Rina speaking. May I speak to Karim, please?', bn: 'হ্যালো, আমি রিনা বলছি। দয়া করে করিমের সঙ্গে কথা বলতে পারি?' },
        { who: 'B', en: 'Hello, Rina! This is Karim. How are you?', bn: 'হ্যালো, রিনা! আমি করিম। কেমন আছো?' },
        { who: 'A', en: 'I am fine, thank you. Are you coming to school tomorrow?', bn: 'আমি ভালো আছি, ধন্যবাদ। তুমি কি আগামীকাল স্কুলে আসছো?' },
        { who: 'B', en: 'Yes, I am. Sorry, I cannot hear you well. Can you speak louder, please?', bn: 'হ্যাঁ, আসছি। দুঃখিত, আপনার কথা ভালো শুনতে পাচ্ছি না। দয়া করে একটু জোরে বলবেন?' },
        { who: 'A', en: 'Of course! I said — are you coming to school tomorrow?', bn: 'অবশ্যই! আমি বলছিলাম — তুমি কি আগামীকাল স্কুলে আসছো?' },
        { who: 'B', en: 'Yes, I will come at eight o’clock. Thank you for calling!', bn: 'হ্যাঁ, আটটায় আসবো। ফোন করার জন্য ধন্যবাদ!' },
        { who: 'A', en: 'You are welcome. Goodbye!', bn: 'আপনাকেও স্বাগতম। বিদায়!' },
        { who: 'B', en: 'Goodbye, Rina!', bn: 'বিদায়, রিনা!' },
      ],
    },
    mission: {
      taskEn: 'Practise a phone call aloud for 60 seconds: introduce yourself, ask for your friend, and leave a message.',
      taskBn: '৬০ সেকেন্ড ফোনে কথা বলার অনুশীলন করুন: নিজের পরিচয় দিন, বন্ধুকে চান, আর বার্তা দিন।',
      tipEn: 'On the phone say "this is Rina speaking" — not "I am Rina".',
      tipBn: 'ফোনে "this is Rina speaking" বলুন — "I am Rina" নয়।',
      seconds: 60,
    },
  },
  'invitations-suggestions': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Karim, would you like to come to my birthday party tomorrow?', bn: 'করিম, তুমি কি আগামীকাল আমার জন্মদিনের অনুষ্ঠানে আসতে চাও?' },
        { who: 'B', en: 'Yes, I would love to! Thank you for inviting me!', bn: 'হ্যাঁ, খুব খুশি হবো! আমন্ত্রণ জানানোর জন্য ধন্যবাদ!' },
        { who: 'A', en: 'The party starts at four o’clock. Let’s play cricket after the party.', bn: 'অনুষ্ঠান চারটায় শুরু হবে। অনুষ্ঠানের পর চলো ক্রিকেট খেলি।' },
        { who: 'B', en: 'That sounds great! How about a cup of tea now?', bn: 'দারুণ শোনাচ্ছে! এখন এক কাপ চা কেমন হয়?' },
        { who: 'A', en: 'Good idea! Why don’t we go to the park after tea?', bn: 'ভালো ধারণা! চায়ের পর আমরা পার্কে যাই না কেন?' },
        { who: 'B', en: 'I am sorry, I cannot go to the park today. I am busy.', bn: 'দুঃখিত, আজ পার্কে যেতে পারবো না। ব্যস্ত আছি।' },
        { who: 'A', en: 'No problem. We will go tomorrow after school.', bn: 'কোনো সমস্যা নেই। আগামীকাল স্কুলের পর যাবো।' },
        { who: 'B', en: 'Okay! See you tomorrow at the party!', bn: 'ঠিক আছে! আগামীকাল অনুষ্ঠানে দেখা হবে!' },
      ],
    },
    mission: {
      taskEn: 'Invite a friend to your house for 60 seconds: invite, suggest an activity, and answer if they accept or refuse.',
      taskBn: '৬০ সেকেন্ড বন্ধুকে বাড়িতে আসার আমন্ত্রণ জানান: আমন্ত্রণ করুন, একটি কাজের প্রস্তাব দিন, আর গ্রহণ বা না করার উত্তর দিন।',
      tipEn: 'Use "Would you like to …?", "Let’s …" and "How about …?".',
      tipBn: '"Would you like to …?", "Let’s …" ও "How about …?" ব্যবহার করুন।',
      seconds: 60,
    },
  },
  'past-experiences': {
    dialogue: {
      personAEn: 'Karim',
      personABn: 'করিম',
      personBEn: 'Rina',
      personBBn: 'রিনা',
      lines: [
        { who: 'A', en: 'Rina, have you ever been to a village?', bn: 'রিনা, তুমি কি কখনো গ্রামে গিয়েছো?' },
        { who: 'B', en: 'Yes, I have visited my grandmother’s village. It was wonderful!', bn: 'হ্যাঁ, দাদির গ্রামে গিয়েছি। এটি চমৎকার ছিল!' },
        { who: 'A', en: 'What did you do there?', bn: 'সেখানে তুমি কী করেছিলে?' },
        { who: 'B', en: 'First I went to the pond. Then I played with my cousins. Finally I ate mangoes from the tree.', bn: 'প্রথমে পুকুরে গিয়েছিলাম। তারপর চাচাতো ভাইবোনদের সঙ্গে খেলেছিলাম। অবশেষে গাছ থেকে আম খেয়েছিলাম।' },
        { who: 'A', en: 'I have never been to a village. I want to go one day.', bn: 'আমি কখনো গ্রামে যাইনি। একদিন যেতে চাই।' },
        { who: 'B', en: 'You should go! The people were very kind, and the food was delicious.', bn: 'তোমার যাওয়া উচিত! মানুষগুলো খুব দয়ালু ছিল, আর খাবার সুস্বাদু ছিল।' },
        { who: 'A', en: 'What happened then?', bn: 'তারপর কী হলো?' },
        { who: 'B', en: 'Then it started raining, and we played in the rain. I was very happy!', bn: 'তারপর বৃষ্টি শুরু হলো, আর আমরা বৃষ্টিতে খেললাম। আমি খুব খুশি ছিলাম!' },
      ],
    },
    mission: {
      taskEn: 'Tell a short story about a day you remember — first, then, after that, finally — in 60 seconds.',
      taskBn: 'মনে আছে এমন একটি দিনের ছোট গল্প বলুন — first, then, after that, finally — ৬০ সেকেন্ডে।',
      tipEn: 'Use the past tense and add a feeling: "It was wonderful."',
      tipBn: 'Past tense ব্যবহার করুন আর অনুভূতি যোগ করুন: "It was wonderful."',
      seconds: 60,
    },
  },
  'everyday-problems': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Karim, I have a problem. My phone is not working.', bn: 'করিম, আমার একটি সমস্যা আছে। আমার ফোন কাজ করছে না।' },
        { who: 'B', en: 'Oh no! What happened to it?', bn: 'ওহো! এতে কী হয়েছে?' },
        { who: 'A', en: 'I lost my book in the classroom too. Can you help me, please?', bn: 'শ্রেণিকক্ষে আমার বইও হারিয়ে গেছে। দয়া করে সাহায্য করবেন?' },
        { who: 'B', en: 'Of course! First, let’s look in the classroom. Then we can ask the teacher.', bn: 'অবশ্যই! প্রথমে শ্রেণিকক্ষে খুঁজি। তারপর শিক্ষককে জিজ্ঞাসা করতে পারি।' },
        { who: 'A', en: 'I am feeling sick today. I have a headache.', bn: 'আজ আমার শরীর খারাপ লাগছে। মাথা ব্যথা করছে।' },
        { who: 'B', en: 'You should drink water and take rest. You should go to the doctor if it gets worse.', bn: 'তোমার পানি খাওয়া ও বিশ্রাম নেওয়া উচিত। খারাপ হলে ডাক্তারের কাছে যাওয়া উচিত।' },
        { who: 'A', en: 'Thank you for your help. The problem is solved — I found my book!', bn: 'সাহায্যের জন্য ধন্যবাদ। সমস্যা মিটে গেছে — আমার বই পেয়ে গেছি!' },
        { who: 'B', en: 'That is great! Take care of your book next time.', bn: 'খুব ভালো! পরের বার বইয়ের যত্ন নিও।' },
      ],
    },
    mission: {
      taskEn: 'Talk for 60 seconds about a small problem you had — what it was, what you did, and how it was solved.',
      taskBn: 'আপনার একটি ছোট সমস্যা নিয়ে ৬০ সেকেন্ড বলুন — সমস্যাটি কী ছিল, কী করেছিলেন, আর কীভাবে মিটলো।',
      tipEn: 'Use "I have a problem", "Can you help me?" and "You should …".',
      tipBn: '"I have a problem", "Can you help me?" ও "You should …" ব্যবহার করুন।',
      seconds: 60,
    },
  },
});

Object.assign(LEVEL2_LESSON_SPOKEN, {
  'ordering-food': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Waiter',
      personBBn: 'ওয়েটার',
      lines: [
        { who: 'A', en: 'Good evening! I would like a plate of rice, please.', bn: 'শুভ সন্ধ্যা! দয়া করে এক প্লেট ভাত চাই।' },
        { who: 'B', en: 'Good evening! Would you like fish or chicken with the rice?', bn: 'শুভ সন্ধ্যা! ভাতের সঙ্গে মাছ নেবেন নাকি মুরগি?' },
        { who: 'A', en: 'I would like fish, please. Is it spicy?', bn: 'দয়া করে মাছ চাই। এটি কি ঝাল?' },
        { who: 'B', en: 'No, it is not spicy. It is very tasty. Can I have a cup of tea for you?', bn: 'না, ঝাল নয়। খুব সুস্বাদু। আপনার জন্য এক কাপ চা আনবো?' },
        { who: 'A', en: 'Yes, please. Can I have a cup of tea?', bn: 'হ্যাঁ, দয়া করে। এক কাপ চা পেতে পারি?' },
        { who: 'B', en: 'Of course! What do you have today? We have rice, fish, chicken and vegetables.', bn: 'অবশ্যই! আজ কী আছে? আমাদের ভাত, মাছ, মুরগি ও সবজি আছে।' },
        { who: 'A', en: 'The food was delicious. Thank you! Can I have the bill, please?', bn: 'খাবারটি সুস্বাদু ছিল। ধন্যবাদ! দয়া করে বিলটা দেবেন?' },
        { who: 'B', en: 'Here is the bill. Thank you! Come again!', bn: 'এই নিন বিল। ধন্যবাদ! আবার আসবেন!' },
      ],
    },
    mission: {
      taskEn: 'Order a full meal aloud for 60 seconds: greet, order rice and fish, ask about spice, and ask for the bill.',
      taskBn: '৬০ সেকেন্ডে পুরো খাবার অর্ডার করুন: শুভেচ্ছা জানান, ভাত ও মাছ অর্ডার করুন, ঝাল জিজ্ঞাসা করুন, আর বিল চান।',
      tipEn: 'Use "I would like … please" and "Can I have …?".',
      tipBn: '"I would like … please" ও "Can I have …?" ব্যবহার করুন।',
      seconds: 60,
    },
  },
  'talking-about-travel': {
    dialogue: {
      personAEn: 'Karim',
      personABn: 'করিম',
      personBEn: 'Rina',
      personBBn: 'রিনা',
      lines: [
        { who: 'A', en: 'Rina, I am going to visit Cox’s Bazar next month. Will you come with me?', bn: 'রিনা, আমি আগামী মাসে কক্সবাজার যাবো। তুমি কি আমার সঙ্গে আসবে?' },
        { who: 'B', en: 'I would love to! How will we go — by bus or by train?', bn: 'খুব খুশি হবো! আমরা কীভাবে যাবো — বাসে নাকি ট্রেনে?' },
        { who: 'A', en: 'We will go by bus. How long will you stay?', bn: 'আমরা বাসে যাবো। তুমি কতদিন থাকবে?' },
        { who: 'B', en: 'We will stay for three days. I want to buy two tickets to Cox’s Bazar.', bn: 'আমরা তিনদিন থাকবো। আমি কক্সবাজারের দুটি টিকিট কিনতে চাই।' },
        { who: 'A', en: 'How much is the ticket?', bn: 'টিকিটের দাম কত?' },
        { who: 'B', en: 'One ticket is five hundred taka. The sea was beautiful last time!', bn: 'একটি টিকিট পাঁচশত টাকা। গতবার সমুদ্রটি সুন্দর ছিল!' },
        { who: 'A', en: 'We stayed in a small hotel near the sea. It was very nice.', bn: 'আমরা সমুদ্রের কাছে একটি ছোট হোটেলে ছিলাম। এটি খুব সুন্দর ছিল।' },
        { who: 'B', en: 'I am very excited! Let’s go next month!', bn: 'আমি খুব উত্তেজিত! চলো আগামী মাসে যাই!' },
      ],
    },
    mission: {
      taskEn: 'Talk for 60 seconds about a trip you want to take: where, how, how long, and what you will see.',
      taskBn: 'যেতে চান এমন একটি ভ্রমণ নিয়ে ৬০ সেকেন্ড বলুন: কোথায়, কীভাবে, কতদিন, আর কী দেখবেন।',
      tipEn: 'Use "going to", "will" and "by bus / by train".',
      tipBn: '"going to", "will" ও "by bus / by train" ব্যবহার করুন।',
      seconds: 60,
    },
  },
  'talking-about-weather': {
    dialogue: {
      personAEn: 'Rina',
      personABn: 'রিনা',
      personBEn: 'Karim',
      personBBn: 'করিম',
      lines: [
        { who: 'A', en: 'Karim, what is the weather like today?', bn: 'করিম, আজ আবহাওয়া কেমন?' },
        { who: 'B', en: 'It is sunny today. But it is very hot!', bn: 'আজ রোদ উঠেছে। তবে খুব গরম!' },
        { who: 'A', en: 'What will the weather be like tomorrow?', bn: 'আগামীকাল আবহাওয়া কেমন হবে?' },
        { who: 'B', en: 'It will rain tomorrow. Take an umbrella!', bn: 'আগামীকাল বৃষ্টি হবে। ছাতা নিন!' },
        { who: 'A', en: 'It is winter now. It is cold in the morning.', bn: 'এখন শীতকাল। সকালে ঠান্ডা থাকে।' },
        { who: 'B', en: 'Yes! In summer it is very hot. Drink more water.', bn: 'হ্যাঁ! গ্রীষ্মে খুব গরম থাকে। বেশি পানি খান।' },
        { who: 'A', en: 'Is it cloudy now?', bn: 'এখন কি মেঘলা?' },
        { who: 'B', en: 'Yes, it is cloudy. It is going to rain soon.', bn: 'হ্যাঁ, মেঘলা। শীঘ্রই বৃষ্টি হবে।' },
      ],
    },
    mission: {
      taskEn: 'Talk for 45 seconds about today’s weather and tomorrow’s weather — sunny, cloudy, rainy, hot or cold.',
      taskBn: 'আজ ও আগামীকালের আবহাওয়া নিয়ে ৪৫ সেকেন্ড বলুন — রোদ, মেঘ, বৃষ্টি, গরম বা ঠান্ডা।',
      tipEn: 'Use "It is …" for today and "It will …" for tomorrow.',
      tipBn: 'আজকের জন্য "It is …", আগামীকালের জন্য "It will …"।',
      seconds: 45,
    },
  },
  'short-story': {
    dialogue: {
      personAEn: 'Karim',
      personABn: 'করিম',
      personBEn: 'Rina',
      personBBn: 'রিনা',
      lines: [
        { who: 'A', en: 'Rina, can you tell me a short story?', bn: 'রিনা, তুমি কি আমাকে একটি ছোট গল্প বলতে পারবে?' },
        { who: 'B', en: 'Of course! Once there was a boy named Rahim.', bn: 'অবশ্যই! একদা রহিম নামে একটি ছেলে ছিল।' },
        { who: 'A', en: 'What happened then?', bn: 'তারপর কী হলো?' },
        { who: 'B', en: 'One day he went to the market with his mother. He saw a small bird in a cage.', bn: 'একদিন সে তার মায়ের সঙ্গে বাজারে গেল। সে খাঁচায় একটি ছোট পাখি দেখল।' },
        { who: 'A', en: 'Was the bird happy?', bn: 'পাখিটি কি খুশি ছিল?' },
        { who: 'B', en: 'No, the bird was very sad. Rahim bought the bird and set it free.', bn: 'না, পাখিটি খুব দুঃখিত ছিল। রহিম পাখিটি কিনে ছেড়ে দিল।' },
        { who: 'A', en: 'Then what happened?', bn: 'তারপর কী হলো?' },
        { who: 'B', en: 'The bird flew away happily. Rahim was very happy too. I liked the story because it teaches kindness.', bn: 'পাখিটি খুশি হয়ে উড়ে গেল। রহিমও খুব খুশি হলো। গল্পটি আমার ভালো লেগেছে কারণ এটি দয়া শেখায়।' },
      ],
    },
    mission: {
      taskEn: 'Retell the Rahim story in 60 seconds from memory — once, one day, then, finally.',
      taskBn: 'রহিমের গল্পটি মনে করে ৬০ সেকেন্ডে বলুন — once, one day, then, finally।',
      tipEn: 'Keep the order: introduction, events, ending — and add why you liked it.',
      tipBn: 'ক্রম ঠিক রাখুন: পরিচয়, ঘটনা, শেষ — আর কেন ভালো লেগেছে তা যোগ করুন।',
      seconds: 60,
    },
  },
});
