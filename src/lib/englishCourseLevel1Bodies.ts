// Eduvelto — English Course Level 1 lesson BODIES (Worker C, 30 Nov 2026).
//
// Split from ./englishCourse.ts the same way the guides split
// meta (publicGuideMeta.ts) from bodies (publicGuideBodies.ts):
// the hub lists lessons from the light meta file; the prose
// travels only with the lazy lesson pages. Original teaching
// content written for this course — no textbook text copied.
// Keyed by lesson slug; every LEVEL1_LESSONS slug must have an
// entry here (guarded by englishCourse.test.ts).

import type { CourseLessonBody } from './englishCourse';

export const LEVEL1_LESSON_BODIES: Record<string, CourseLessonBody> = {
  'alphabet-sounds': {
    explanationBn: [
      'ইংরেজি বর্ণমালায় ২৬টি বর্ণ আছে: A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y, Z। প্রতিটি বর্ণের দুটি রূপ আছে — বড় হাতের (capital) ও ছোট হাতের (small)। বাক্যের শুরুতে ও নামের প্রথম বর্ণে বড় হাতের বর্ণ বসে।',
      'বর্ণগুলো দুই ভাগে ভাগ করা যায়: স্বরধ্বনি (vowel) — A, E, I, O, U — মোট ৫টি; বাকি ২১টি ব্যঞ্জনধ্বনি (consonant)। ইংরেজি শেখার প্রথম ধাপ হলো প্রতিটি বর্ণের নাম ও ধ্বনি চেনা। যেমন A-এর ধ্বনি "এ", B-এর ধ্বনি "বি"।',
      'নিজের নামের বানান বলা (spelling) খুব দরকারি কাজ। কেউ নাম জিজ্ঞাসা করলে বলুন: "My name is Rina. R-I-N-A." — প্রতিটি বর্ণ আলাদা করে বলুন। প্রথমে ধীরে বলুন, পরে গতি বাড়ান।',
    ],
    explanationEn: [
      'The English alphabet has 26 letters: A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y, Z. Each letter has two forms — capital (big) and small. We use a capital letter at the start of a sentence and at the start of a name.',
      'The letters fall into two groups: vowels — A, E, I, O, U — five in total; the other 21 are consonants. The first step in learning English is knowing the name and the sound of each letter. For example, the sound of A is "ay" and of B is "bee".',
      'Spelling your own name is a very useful skill. When someone asks your name, say: "My name is Rina. R-I-N-A." — say each letter separately. Start slowly, then get faster.',
    ],
    examples: [
      { en: 'A is for Apple.', bn: 'A দিয়ে Apple (আপেল)।' },
      { en: 'B is for Ball.', bn: 'B দিয়ে Ball (বল)।' },
      { en: 'C is for Cat.', bn: 'C দিয়ে Cat (বিড়াল)।' },
      { en: 'My name is Rahim. R-A-H-I-M.', bn: 'আমার নাম রহিম। R-A-H-I-M।' },
      { en: 'A, E, I, O, U are vowels.', bn: 'A, E, I, O, U হলো স্বরধ্বনি।' },
      { en: 'B, C, D are consonants.', bn: 'B, C, D হলো ব্যঞ্জনধ্বনি।' },
    ],
    vocabulary: [
      { en: 'alphabet', bn: 'বর্ণমালা' },
      { en: 'letter', bn: 'বর্ণ' },
      { en: 'vowel', bn: 'স্বরধ্বনি' },
      { en: 'consonant', bn: 'ব্যঞ্জনধ্বনি' },
      { en: 'capital letter', bn: 'বড় হাতের বর্ণ' },
      { en: 'spell', bn: 'বানান করা' },
    ],
    practice: [
      { questionEn: 'Say the alphabet from A to Z aloud.', questionBn: 'A থেকে Z পর্যন্ত বর্ণমালা জোরে বলুন।', answerEn: 'A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y, Z.', answerBn: 'A থেকে Z পর্যন্ত সব বর্ণ সঠিক ক্রমে বলতে হবে।' },
      { questionEn: 'Spell your own name in English.', questionBn: 'নিজের নামের বানান ইংরেজিতে বলুন।', answerEn: 'Example: "My name is Rina. R-I-N-A."', answerBn: 'উদাহরণ: "My name is Rina. R-I-N-A." — নিজের নাম দিয়ে বলুন।' },
      { questionEn: 'Name the five vowels.', questionBn: 'পাঁচটি স্বরধ্বনির নাম বলুন।', answerEn: 'A, E, I, O, U.', answerBn: 'A, E, I, O, U।' },
      { questionEn: 'Which letter comes after M?', questionBn: 'M-এর পর কোন বর্ণ আসে?', answerEn: 'N comes after M.', answerBn: 'M-এর পর N আসে।' },
    ],
  },
  greetings: {
    explanationBn: [
      'দিনের সময় অনুযায়ী শুভেচ্ছা বদলায়। সকালে বলি "Good morning", দুপুরে "Good afternoon", সন্ধ্যায় "Good evening"। ঘুমাতে যাওয়ার সময় বলি "Good night" — এটি বিদায়ের কথা, সন্ধ্যার শুভেচ্ছা নয়।',
      'পরিচিত কাউকে দেখলে প্রথমে বলি "Hello" বা "Hi"। তারপর জিজ্ঞাসা করি "How are you?" — উত্তরে বলি "I am fine, thank you. And you?"। কেউ সাহায্য করলে বলি "Thank you" বা "Thanks", উত্তরে "You are welcome"।',
      'ভুল হলে বা কাউকে বিরক্ত করলে বলি "Sorry" বা "Excuse me"। "Excuse me" দিয়ে কারো দৃষ্টি আকর্ষণও করা যায় — যেমন পথ জিজ্ঞাসার আগে। বিদায়ের সময় বলি "Goodbye" বা "Bye"। বিদায়ের সময় হাত নাড়িয়ে "Bye" বলা যায়, আর পরে দেখা হবে বলতে "See you later" বলা হয়।',
    ],
    explanationEn: [
      'Greetings change with the time of day. In the morning we say "Good morning", in the afternoon "Good afternoon", in the evening "Good evening". When we go to bed we say "Good night" — that is a goodbye, not an evening greeting.',
      'When we meet someone we know, we first say "Hello" or "Hi". Then we ask "How are you?" — and answer "I am fine, thank you. And you?" When someone helps us, we say "Thank you" or "Thanks", and the reply is "You are welcome".',
      'When we make a mistake or disturb someone, we say "Sorry" or "Excuse me". "Excuse me" is also used to get someone’s attention — for example before asking the way. When we leave, we say "Goodbye" or "Bye".',
    ],
    examples: [
      { en: 'Good morning, teacher!', bn: 'শুভ সকাল, শিক্ষক!' },
      { en: 'Hello, Rina. How are you?', bn: 'হ্যালো রিনা। কেমন আছো?' },
      { en: 'I am fine, thank you. And you?', bn: 'আমি ভালো আছি, ধন্যবাদ। আর তুমি?' },
      { en: 'Thank you for your help.', bn: 'সাহায্যের জন্য ধন্যবাদ।' },
      { en: 'Sorry, I am late.', bn: 'দুঃখিত, আমার দেরি হয়ে গেছে।' },
      { en: 'Goodbye! See you tomorrow.', bn: 'বিদায়! আগামীকাল দেখা হবে।' },
    ],
    vocabulary: [
      { en: 'hello / hi', bn: 'হ্যালো' },
      { en: 'good morning', bn: 'শুভ সকাল' },
      { en: 'good night', bn: 'শুভ রাত্রি' },
      { en: 'thank you', bn: 'ধন্যবাদ' },
      { en: 'you are welcome', bn: 'আপনাকেও স্বাগতম' },
      { en: 'sorry / excuse me', bn: 'দুঃখিত / মাফ করবেন' },
    ],
    practice: [
      { questionEn: 'Greet your teacher in the morning.', questionBn: 'সকালে শিক্ষককে শুভেচ্ছা জানান।', answerEn: '"Good morning, teacher!"', answerBn: '"Good morning, teacher!"' },
      { questionEn: 'Someone says "How are you?" Reply.', questionBn: 'কেউ "How are you?" বললে উত্তর দিন।', answerEn: '"I am fine, thank you. And you?"', answerBn: '"I am fine, thank you. And you?"' },
      { questionEn: 'Your friend gives you a pen. What do you say?', questionBn: 'বন্ধু আপনাকে একটি কলম দিল। কী বলবেন?', answerEn: '"Thank you!"', answerBn: '"Thank you!"' },
      { questionEn: 'Say goodbye to a friend.', questionBn: 'বন্ধুকে বিদায় জানান।', answerEn: '"Goodbye! See you tomorrow."', answerBn: '"Goodbye! See you tomorrow."' },
    ],
  },
  'introducing-yourself': {
    explanationBn: [
      'নিজের পরিচয় দেওয়ার ছকটি সহজ: নাম, বাড়ি, পেশা/পড়াশোনা, শখ। যেমন: "My name is Rina. I am a student. I live in Dhaka. I like reading books." — চারটি বাক্যেই একটি সম্পূর্ণ পরিচয় হয়ে যায়।',
      '"I am" মানে "আমি হই/আমি"। নামের সঙ্গে: "My name is Rina." বাড়ির সঙ্গে: "I live in Dhaka." পেশার সঙ্গে: "I am a teacher." শখের সঙ্গে: "I like football." — like-এর পর পছন্দের জিনিস বসে।',
      'অন্যের পরিচয় জানতে জিজ্ঞাসা করুন: "What is your name?", "Where do you live?", "What do you do?"। উত্তর শুনে বলুন "Nice to meet you." — এর অর্থ "আপনার সঙ্গে পরিচিত হয়ে ভালো লাগলো"।',
    ],
    explanationEn: [
      'Introducing yourself follows a simple frame: name, home, work or study, and hobby. For example: "My name is Rina. I am a student. I live in Dhaka. I like reading books." — four sentences make a complete introduction.',
      '"I am" means "I am". With a name: "My name is Rina." With a home: "I live in Dhaka." With a job: "I am a teacher." With a hobby: "I like football." — "like" is followed by the thing you like.',
      'To ask about someone else, say: "What is your name?", "Where do you live?", "What do you do?" After hearing the answer, say "Nice to meet you." — it means you are glad to meet them.',
    ],
    examples: [
      { en: 'My name is Karim.', bn: 'আমার নাম করিম।' },
      { en: 'I am a student.', bn: 'আমি একজন ছাত্র।' },
      { en: 'I live in Chattogram.', bn: 'আমি চট্টগ্রামে থাকি।' },
      { en: 'I like playing cricket.', bn: 'আমি ক্রিকেট খেলতে পছন্দ করি।' },
      { en: 'What is your name?', bn: 'তোমার নাম কী?' },
      { en: 'Nice to meet you.', bn: 'তোমার সঙ্গে পরিচিত হয়ে ভালো লাগলো।' },
    ],
    vocabulary: [
      { en: 'name', bn: 'নাম' },
      { en: 'student', bn: 'ছাত্র/ছাত্রী' },
      { en: 'teacher', bn: 'শিক্ষক' },
      { en: 'live', bn: 'থাকা / বাস করা' },
      { en: 'like', bn: 'পছন্দ করা' },
      { en: 'hobby', bn: 'শখ' },
    ],
    practice: [
      { questionEn: 'Introduce yourself in four sentences.', questionBn: 'চারটি বাক্যে নিজের পরিচয় দিন।', answerEn: '"My name is … I am a student. I live in … I like …"', answerBn: '"My name is … I am a student. I live in … I like …" — নিজের তথ্য দিয়ে বলুন।' },
      { questionEn: 'Ask a new friend their name.', questionBn: 'নতুন বন্ধুকে তার নাম জিজ্ঞাসা করুন।', answerEn: '"What is your name?"', answerBn: '"What is your name?"' },
      { questionEn: 'Ask where someone lives.', questionBn: 'কেউ কোথায় থাকে জিজ্ঞাসা করুন।', answerEn: '"Where do you live?"', answerBn: '"Where do you live?"' },
      { questionEn: 'Say you like reading books.', questionBn: 'বই পড়তে পছন্দ করেন বলুন।', answerEn: '"I like reading books."', answerBn: '"I like reading books."' },
    ],
  },
  'numbers-time-days': {
    explanationBn: [
      '১ থেকে ১০: one, two, three, four, five, six, seven, eight, nine, ten। ১১ থেকে ২০: eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty। দশের ঘর: thirty (৩০), forty (৪০), fifty (৫০), sixty (৬০), seventy (৭০), eighty (৮০), ninety (৯০), one hundred (১০০)। যেমন ২৫ = twenty-five।',
      'সময় বলতে "It is" দিয়ে শুরু করি: "It is five o’clock" (৫টা), "It is half past three" (৩:৩০), "It is quarter past six" (৬:১৫)। সময় জিজ্ঞাসা: "What time is it?" বা "What is the time?"।',
      'সপ্তাহের দিন: Saturday, Sunday, Monday, Tuesday, Wednesday, Thursday, Friday। মাস: January থেকে December পর্যন্ত ১২টি। আজ কোন দিন — "What day is it today?" উত্তরে: "Today is Monday."',
    ],
    explanationEn: [
      '1 to 10: one, two, three, four, five, six, seven, eight, nine, ten. 11 to 20: eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty. The tens: thirty (30), forty (40), fifty (50), sixty (60), seventy (70), eighty (80), ninety (90), one hundred (100). For example, 25 = twenty-five.',
      'To tell the time, start with "It is": "It is five o’clock" (5:00), "It is half past three" (3:30), "It is quarter past six" (6:15). To ask the time: "What time is it?" or "What is the time?"',
      'Days of the week: Saturday, Sunday, Monday, Tuesday, Wednesday, Thursday, Friday. Months: twelve, from January to December. To ask what day it is — "What day is it today?" — and the answer is "Today is Monday."',
    ],
    examples: [
      { en: 'One, two, three — I can count.', bn: 'এক, দুই, তিন — আমি গুনতে পারি।' },
      { en: 'It is seven o’clock.', bn: 'এখন সাতটা বাজে।' },
      { en: 'It is half past nine.', bn: 'এখন সাড়ে নয়টা।' },
      { en: 'What time is it? — It is ten o’clock.', bn: 'এখন কয়টা বাজে? — দশটা বাজে।' },
      { en: 'Today is Friday.', bn: 'আজ শুক্রবার।' },
      { en: 'My birthday is in January.', bn: 'আমার জন্মদিন জানুয়ারিতে।' },
    ],
    vocabulary: [
      { en: 'one / two / three', bn: 'এক / দুই / তিন' },
      { en: 'twenty / fifty / hundred', bn: 'বিশ / পঞ্চাশ / শত' },
      { en: "o'clock", bn: 'টা (ঘড়ির সময়)' },
      { en: 'half past', bn: 'সাড়ে' },
      { en: 'today / tomorrow', bn: 'আজ / আগামীকাল' },
      { en: 'month', bn: 'মাস' },
    ],
    practice: [
      { questionEn: 'Count from 1 to 20 in English.', questionBn: '১ থেকে ২০ পর্যন্ত ইংরেজিতে গুনুন।', answerEn: 'One, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty.', answerBn: '১ থেকে ২০ পর্যন্ত সব সংখ্যা সঠিক ক্রমে বলতে হবে।' },
      { questionEn: 'What is the time? It is 4:30.', questionBn: 'সময় বলুন: ৪:৩০।', answerEn: '"It is half past four."', answerBn: '"It is half past four."' },
      { questionEn: 'What day comes after Monday?', questionBn: 'সোমবারের পর কোন দিন আসে?', answerEn: 'Tuesday comes after Monday.', answerBn: 'সোমবারের পর মঙ্গলবার আসে।' },
      { questionEn: 'Say "twenty-five" as a number.', questionBn: '"twenty-five" সংখ্যায় লিখুন।', answerEn: '25', answerBn: '২৫।' },
    ],
  },
};
Object.assign(LEVEL1_LESSON_BODIES, {
  'my-family-my-home': {
    explanationBn: [
      'পরিবারের সদস্য: father (বাবা), mother (মা), brother (ভাই), sister (বোন), grandfather (দাদা/নানা), grandmother (দাদি/নানি), uncle (চাচা/মামা), aunt (চাচি/মামি), cousin (চাচাতো/মামাতো ভাইবোন)। পরিচয় দিতে বলি: "This is my father. His name is …"।',
      'বাড়ির ঘর: bedroom (শোবার ঘর), kitchen (রান্নাঘর), bathroom (গোসলখানা), living room (বসার ঘর), dining room (খাওয়ার ঘর)। ঘরের জিনিস: bed (বিছানা), table (টেবিল), chair (চেয়ার), fan (ফ্যান), light (বাতি)। অনেক বাড়ির সামনে উঠান থাকে, আর ছাদে কাপড় শুকানো হয়।',
      '"This is" দিয়ে একজনকে পরিচয় করানো হয়, "That is" দিয়ে দূরের কাউকে। যেমন: "This is my sister." — কাছে থাকলে; "That is my house." — দূরে দেখিয়ে। পরিবারে কে কে আছে তা বলতে "I have two brothers." এইভাবে বলা যায়।',
    ],
    explanationEn: [
      'Family members: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin. To introduce someone, say: "This is my father. His name is …"',
      'Rooms of the house: bedroom, kitchen, bathroom, living room, dining room. Things in the house: bed, table, chair, fan, light. Many houses also have a yard in front, and clothes are dried on the roof.',
      'We use "This is" to introduce someone near us and "That is" for someone or something farther away. For example: "This is my sister." — near; "That is my house." — pointing at a distance. To say how many people are in your family, say "I have two brothers." or "We are five in our family."',
    ],
    examples: [
      { en: 'This is my mother. Her name is Salma.', bn: 'ইনি আমার মা। তাঁর নাম সালমা।' },
      { en: 'I have one brother and two sisters.', bn: 'আমার একজন ভাই ও দুইজন বোন আছে।' },
      { en: 'My father is a teacher.', bn: 'আমার বাবা একজন শিক্ষক।' },
      { en: 'This is my bedroom.', bn: 'এটি আমার শোবার ঘর।' },
      { en: 'The kitchen is next to the dining room.', bn: 'রান্নাঘরটি খাওয়ার ঘরের পাশে।' },
      { en: 'There is a table and four chairs in the room.', bn: 'ঘরে একটি টেবিল ও চারটি চেয়ার আছে।' },
    ],
    vocabulary: [
      { en: 'father / mother', bn: 'বাবা / মা' },
      { en: 'brother / sister', bn: 'ভাই / বোন' },
      { en: 'bedroom', bn: 'শোবার ঘর' },
      { en: 'kitchen', bn: 'রান্নাঘর' },
      { en: 'living room', bn: 'বসার ঘর' },
      { en: 'chair / table', bn: 'চেয়ার / টেবিল' },
    ],
    practice: [
      { questionEn: 'Introduce your father in two sentences.', questionBn: 'দুটি বাক্যে বাবার পরিচয় দিন।', answerEn: '"This is my father. His name is …"', answerBn: '"This is my father. His name is …" — নিজের বাবার নাম দিয়ে বলুন।' },
      { questionEn: 'Say you have two brothers.', questionBn: 'আপনার দুইজন ভাই আছে বলুন।', answerEn: '"I have two brothers."', answerBn: '"I have two brothers."' },
      { questionEn: 'Name three rooms of a house.', questionBn: 'বাড়ির তিনটি ঘরের নাম বলুন।', answerEn: 'Bedroom, kitchen, bathroom.', answerBn: 'Bedroom, kitchen, bathroom।' },
      { questionEn: 'Where do you cook food?', questionBn: 'কোথায় রান্না করেন?', answerEn: 'In the kitchen.', answerBn: 'রান্নাঘরে।' },
    ],
  },
  'daily-routine': {
    explanationBn: [
      'দৈনন্দিন রুটিন মানে প্রতিদিন যা করি: "I wake up at six o’clock. I brush my teeth. I eat breakfast. I go to school. I come home. I do my homework. I go to bed at ten o’clock." — সময় যোগ করলে রুটিন সম্পূর্ণ হয়।',
      'অভ্যাস বোঝাতে simple present ব্যবহার করি। "I" ও "you/we/they"-এর সঙ্গে ক্রিয়ার মূল রূপ: I eat, they play। কিন্তু "he/she/it"-এর সঙ্গে s/es যোগ হয়: He eats, She plays — এই নিয়মটি ৭ নম্বর পাঠে বিস্তারিত আছে।',
      'রুটিন বলার সময় ক্রম ঠিক রাখুন: প্রথমে, তারপর, এরপর — first, then, after that। যেমন: "First I wake up. Then I wash my face. After that I eat breakfast."',
    ],
    explanationEn: [
      'A daily routine is what you do every day: "I wake up at six o’clock. I brush my teeth. I eat breakfast. I go to school. I come home. I do my homework. I go to bed at ten o’clock." — adding the time makes the routine complete.',
      'For habits we use the simple present. With "I" and "you/we/they" the verb stays in its base form: I eat, they play. But with "he/she/it" we add s/es: He eats, She plays — this rule is covered in detail in lesson 7.',
      'When you tell your routine, keep the order right: first, then, after that. For example: "First I wake up. Then I wash my face. After that I eat breakfast."',
    ],
    examples: [
      { en: 'I wake up at six o’clock.', bn: 'আমি ছয়টায় ঘুম থেকে উঠি।' },
      { en: 'I brush my teeth every morning.', bn: 'আমি প্রতিদিন সকালে দাঁত মাজি।' },
      { en: 'She eats breakfast at seven o’clock.', bn: 'সে সাতটায় নাশতা খায়।' },
      { en: 'We go to school at eight o’clock.', bn: 'আমরা আটটায় স্কুলে যাই।' },
      { en: 'He does his homework in the evening.', bn: 'সে সন্ধ্যায় বাড়ির কাজ করে।' },
      { en: 'I go to bed at ten o’clock.', bn: 'আমি দশটায় ঘুমাতে যাই।' },
    ],
    vocabulary: [
      { en: 'wake up', bn: 'ঘুম থেকে ওঠা' },
      { en: 'brush my teeth', bn: 'দাঁত মাজা' },
      { en: 'breakfast', bn: 'সকালের নাশতা' },
      { en: 'homework', bn: 'বাড়ির কাজ' },
      { en: 'go to bed', bn: 'ঘুমাতে যাওয়া' },
      { en: 'every day', bn: 'প্রতিদিন' },
    ],
    practice: [
      { questionEn: 'Say your routine in 4 sentences with times.', questionBn: 'সময়সহ ৪টি বাক্যে নিজের রুটিন বলুন।', answerEn: 'Example: "I wake up at six. I eat breakfast at seven. I go to school at eight. I go to bed at ten."', answerBn: 'উদাহরণের মতো নিজের সময় দিয়ে বলুন।' },
      { questionEn: 'Say what your mother does in the morning.', questionBn: 'আপনার মা সকালে কী করেন বলুন।', answerEn: '"My mother cooks breakfast in the morning."', answerBn: '"My mother cooks breakfast in the morning."' },
      { questionEn: 'Use "first" and "then" in two sentences.', questionBn: '"first" ও "then" ব্যবহার করে দুটি বাক্য বলুন।', answerEn: '"First I wake up. Then I wash my face."', answerBn: '"First I wake up. Then I wash my face."' },
      { questionEn: 'When do you go to bed?', questionBn: 'আপনি কখন ঘুমাতে যান?', answerEn: '"I go to bed at ten o’clock."', answerBn: '"I go to bed at ten o’clock." — নিজের সময় দিয়ে বলুন।' },
    ],
  },
  'simple-present': {
    explanationBn: [
      'Simple present দিয়ে অভ্যাস, নিয়মিত কাজ ও চিরন্তন সত্য বলা হয়। যেমন: "I eat rice every day." (অভ্যাস), "The sun rises in the east." (চিরন্তন সত্য)।',
      'নিয়ম: I/you/we/they-এর সঙ্গে ক্রিয়ার মূল রূপ — I play, they play। he/she/it-এর সঙ্গে s বা es — He plays, She watches, It rains। s-এর পর es বসে যখন ক্রিয়া শেষ হয় s, sh, ch, x, o দিয়ে — যেমন watch → watches, go → goes।',
      'না-বোধক বাক্য: I/you/we/they-এর সঙ্গে do not (don’t), he/she/it-এর সঙ্গে does not (doesn’t) — আর মূল ক্রিয়া আগের মতোই থাকে: "He does not play." — এখানে plays নয়, play। প্রশ্ন: "Do you play?" / "Does he play?"।',
    ],
    explanationEn: [
      'The simple present talks about habits, regular actions and eternal truths. For example: "I eat rice every day." (a habit), "The sun rises in the east." (an eternal truth).',
      'The rule: with I/you/we/they use the base verb — I play, they play. With he/she/it add s or es — He plays, She watches, It rains. Add es when the verb ends in s, sh, ch, x or o — watch → watches, go → goes.',
      'Negative sentences: use do not (don’t) with I/you/we/they and does not (doesn’t) with he/she/it — and the main verb goes back to its base form: "He does not play." — not "plays". Questions: "Do you play?" / "Does he play?"',
    ],
    examples: [
      { en: 'I play football every Friday.', bn: 'আমি প্রতি শুক্রবার ফুটবল খেলি।' },
      { en: 'She reads books every night.', bn: 'সে প্রতিরাতে বই পড়ে।' },
      { en: 'He does not like tea.', bn: 'সে চা পছন্দ করে না।' },
      { en: 'They go to school by bus.', bn: 'তারা বাসে স্কুলে যায়।' },
      { en: 'Do you speak English?', bn: 'তুমি কি ইংরেজি বলো?' },
      { en: 'The sun rises in the east.', bn: 'সূর্য পূর্ব দিকে ওঠে।' },
    ],
    vocabulary: [
      { en: 'every day', bn: 'প্রতিদিন' },
      { en: 'always / never', bn: 'সবসময় / কখনোই না' },
      { en: 'habit', bn: 'অভ্যাস' },
      { en: 'do not / does not', bn: 'না (না-বোধক)' },
      { en: 'rise', bn: 'ওঠা' },
      { en: 'watch', bn: 'দেখা' },
    ],
    practice: [
      { questionEn: 'Make a sentence: She / play / every day.', questionBn: 'বাক্য তৈরি করুন: She / play / every day।', answerEn: '"She plays every day."', answerBn: '"She plays every day." — She-এর সঙ্গে plays।' },
      { questionEn: 'Make it negative: He likes fish.', questionBn: 'না-বোধক করুন: He likes fish।', answerEn: '"He does not like fish."', answerBn: '"He does not like fish." — does not-এর পর like।' },
      { questionEn: 'Ask a question: You / speak English?', questionBn: 'প্রশ্ন করুন: You / speak English?', answerEn: '"Do you speak English?"', answerBn: '"Do you speak English?"' },
      { questionEn: 'Correct this: They goes to school.', questionBn: 'শুদ্ধ করুন: They goes to school।', answerEn: '"They go to school."', answerBn: '"They go to school." — They-এর সঙ্গে go।' },
    ],
  },
  'simple-past': {
    explanationBn: [
      'Simple past দিয়ে শেষ হয়ে যাওয়া কাজ বলা হয় — গতকাল, গত সপ্তাহে, গত বছর। চিহ্ন: yesterday, last night, last week, ago। যেমন: "I played cricket yesterday."',
      'নিয়মিত ক্রিয়ায় ed যোগ হয়: play → played, watch → watched, work → worked। ক্রিয়া e দিয়ে শেষ হলে শুধু d: like → liked। ব্যঞ্জনধ্বনি + y হলে y → ied: study → studied।',
      'অনিয়মিত ক্রিয়ার রূপ মুখস্থ করতে হয়: go → went, eat → ate, see → saw, come → came, do → did, buy → bought, take → took। না-বোধক: did not + মূল ক্রিয়া — "I did not go." প্রশ্ন: "Did you go?"',
    ],
    explanationEn: [
      'The simple past talks about finished actions — yesterday, last week, last year. Signal words: yesterday, last night, last week, ago. For example: "I played cricket yesterday."',
      'Regular verbs add ed: play → played, watch → watched, work → worked. If the verb ends in e, add only d: like → liked. If it ends in consonant + y, change y to ied: study → studied.',
      'Irregular verbs must be memorised: go → went, eat → ate, see → saw, come → came, do → did, buy → bought, take → took. Negative: did not + base verb — "I did not go." Question: "Did you go?"',
    ],
    examples: [
      { en: 'I played football yesterday.', bn: 'আমি গতকাল ফুটবল খেলেছিলাম।' },
      { en: 'She watched TV last night.', bn: 'সে গতরাতে টিভি দেখেছিল।' },
      { en: 'We went to Dhaka last week.', bn: 'আমরা গত সপ্তাহে ঢাকা গিয়েছিলাম।' },
      { en: 'He ate rice in the morning.', bn: 'সে সকালে ভাত খেয়েছিল।' },
      { en: 'Did you see the film?', bn: 'তুমি কি ছবিটি দেখেছিলে?' },
      { en: 'I did not go to school yesterday.', bn: 'আমি গতকাল স্কুলে যাইনি।' },
    ],
    vocabulary: [
      { en: 'yesterday', bn: 'গতকাল' },
      { en: 'last week', bn: 'গত সপ্তাহে' },
      { en: 'went / ate / saw', bn: 'গিয়েছিল / খেয়েছিল / দেখেছিল' },
      { en: 'played / watched', bn: 'খেলেছিল / দেখেছিল' },
      { en: 'did not', bn: 'করেনি / যায়নি' },
      { en: 'ago', bn: 'আগে' },
    ],
    practice: [
      { questionEn: 'Say what you did yesterday in one sentence.', questionBn: 'গতকাল কী করেছেন, একটি বাক্যে বলুন।', answerEn: 'Example: "Yesterday I played cricket."', answerBn: 'উদাহরণের মতো নিজের কাজ দিয়ে বলুন।' },
      { questionEn: 'What is the past form of "eat"?', questionBn: '"eat"-এর past form কী?', answerEn: 'Ate.', answerBn: 'Ate।' },
      { questionEn: 'Make it negative: She went to school.', questionBn: 'না-বোধক করুন: She went to school।', answerEn: '"She did not go to school."', answerBn: '"She did not go to school." — did not-এর পর go।' },
      { questionEn: 'Ask a question: You / watch TV / last night?', questionBn: 'প্রশ্ন করুন: You / watch TV / last night?', answerEn: '"Did you watch TV last night?"', answerBn: '"Did you watch TV last night?"' },
    ],
  },
});
Object.assign(LEVEL1_LESSON_BODIES, {
  'asking-questions': {
    explanationBn: [
      'Wh-প্রশ্ন দিয়ে তথ্য জানতে চাওয়া হয়: What (কী), Where (কোথায়), When (কখন), Who (কে), Why (কেন), How (কেমন/কীভাবে), Whose (কার), Which (কোনটি)। যেমন: "What is your name?", "Where do you live?", "When do you wake up?"।',
      'Yes/No প্রশ্নের উত্তরে Yes বা No আসে। Do/Does দিয়ে: "Do you like tea?" — "Yes, I do." / "No, I don’t."। Does ব্যবহার হয় he/she/it-এর সঙ্গে, আর মূল ক্রিয়া থাকে মূল রূপে: "Does she like tea?" — likes নয়।',
      'Be-verb (am/is/are) দিয়ে প্রশ্ন: "Are you a student?" — "Yes, I am."। "Is he your brother?" — "Yes, he is."। উত্তর দেওয়ার সময় সংক্ষেপে বলা যায়, তবে পূর্ণ বাক্যও ঠিক।',
    ],
    explanationEn: [
      'Wh-questions ask for information: What, Where, When, Who, Why, How, Whose, Which. For example: "What is your name?", "Where do you live?", "When do you wake up?"',
      'Yes/No questions are answered with Yes or No. With Do/Does: "Do you like tea?" — "Yes, I do." / "No, I don’t." "Does" is used with he/she/it, and the main verb stays in its base form: "Does she like tea?" — not "likes".',
      'Questions with be-verbs (am/is/are): "Are you a student?" — "Yes, I am." "Is he your brother?" — "Yes, he is." Short answers are fine, and full sentences are also correct.',
    ],
    examples: [
      { en: 'What is your favourite food?', bn: 'তোমার প্রিয় খাবার কী?' },
      { en: 'Where is the school?', bn: 'স্কুলটি কোথায়?' },
      { en: 'When do you go to bed?', bn: 'তুমি কখন ঘুমাতে যাও?' },
      { en: 'Who is that man?', bn: 'ওই লোকটি কে?' },
      { en: 'Why are you late?', bn: 'তুমি দেরি করলে কেন?' },
      { en: 'Do you like football? — Yes, I do.', bn: 'তুমি কি ফুটবল পছন্দ করো? — হ্যাঁ, করি।' },
    ],
    vocabulary: [
      { en: 'what / where / when', bn: 'কী / কোথায় / কখন' },
      { en: 'who / why / how', bn: 'কে / কেন / কীভাবে' },
      { en: 'whose / which', bn: 'কার / কোনটি' },
      { en: 'favourite', bn: 'প্রিয়' },
      { en: 'yes / no', bn: 'হ্যাঁ / না' },
      { en: 'do / does', bn: 'প্রশ্নের সহায়ক ক্রিয়া' },
    ],
    practice: [
      { questionEn: 'Ask your friend’s favourite colour.', questionBn: 'বন্ধুর প্রিয় রং জিজ্ঞাসা করুন।', answerEn: '"What is your favourite colour?"', answerBn: '"What is your favourite colour?"' },
      { questionEn: 'Ask where the hospital is.', questionBn: 'হাসপাতাল কোথায় জিজ্ঞাসা করুন।', answerEn: '"Where is the hospital?"', answerBn: '"Where is the hospital?"' },
      { questionEn: 'Ask: Does he play cricket?', questionBn: 'প্রশ্ন করুন: সে কি ক্রিকেট খেলে?', answerEn: '"Does he play cricket?"', answerBn: '"Does he play cricket?" — Does-এর পর play।' },
      { questionEn: 'Answer: Are you a student? (Yes)', questionBn: 'উত্তর দিন: Are you a student? (হ্যাঁ)', answerEn: '"Yes, I am."', answerBn: '"Yes, I am."' },
    ],
  },
  'shopping-market': {
    explanationBn: [
      'দোকানে ঢুকে বলি: "I want to buy a shirt." বা "I am looking for a shirt."। দাম জানতে: "How much is this?" — উত্তরে: "It is two hundred taka."। একাধিক জিনিস হলে: "How much are these?"।',
      'দরদাম করতে বলি: "It is too expensive." (দাম বেশি), "Can you give a discount?" (ছাড় দেবেন?), "Please give me a good price."। কিনতে রাজি হলে: "Okay, I will take it." না কিনলে ভদ্রভাবে: "Thank you, I will come again."।',
      'টাকা দেওয়ার সময়: "Here is the money." খুচরা চাইলে: "Do you have change?"। দোকানদার ধন্যবাদ দিলে উত্তর: "You are welcome." কেনাকাটা শেষে দোকানদারকে "Thank you" বলুন — ভদ্রতা সব জায়গায় কাজে লাগে।',
    ],
    explanationEn: [
      'In a shop, say: "I want to buy a shirt." or "I am looking for a shirt." To ask the price: "How much is this?" — the answer is "It is two hundred taka." For more than one thing: "How much are these?"',
      'To bargain, say: "It is too expensive.", "Can you give a discount?", "Please give me a good price." If you agree to buy: "Okay, I will take it." If not, politely: "Thank you, I will come again."',
      'When you pay: "Here is the money." If you need change: "Do you have change?" When the shopkeeper thanks you, reply: "You are welcome."',
    ],
    examples: [
      { en: 'How much is this shirt?', bn: 'এই শার্টটির দাম কত?' },
      { en: 'It is five hundred taka.', bn: 'এটির দাম পাঁচশত টাকা।' },
      { en: 'It is too expensive. Please give a discount.', bn: 'দাম বেশি। দয়া করে ছাড় দিন।' },
      { en: 'I will take two kilos of rice.', bn: 'আমি দুই কেজি চাল নেব।' },
      { en: 'Do you have change for one hundred taka?', bn: 'একশত টাকার খুচরা আছে?' },
      { en: 'Thank you. I will come again.', bn: 'ধন্যবাদ। আমি আবার আসব।' },
    ],
    vocabulary: [
      { en: 'how much', bn: 'কত দাম' },
      { en: 'expensive / cheap', bn: 'দামি / সস্তা' },
      { en: 'discount', bn: 'ছাড়' },
      { en: 'change', bn: 'খুচরা টাকা' },
      { en: 'kilo', bn: 'কেজি' },
      { en: 'buy / sell', bn: 'কেনা / বেচা' },
    ],
    practice: [
      { questionEn: 'Ask the price of a book.', questionBn: 'একটি বইয়ের দাম জিজ্ঞাসা করুন।', answerEn: '"How much is this book?"', answerBn: '"How much is this book?"' },
      { questionEn: 'Say the price is too high.', questionBn: 'দাম বেশি বলুন।', answerEn: '"It is too expensive."', answerBn: '"It is too expensive."' },
      { questionEn: 'Ask for a discount.', questionBn: 'ছাড় চান।', answerEn: '"Can you give a discount?"', answerBn: '"Can you give a discount?"' },
      { questionEn: 'Say you will buy one kilo of potatoes.', questionBn: 'এক কেজি আলু কিনবেন বলুন।', answerEn: '"I will take one kilo of potatoes."', answerBn: '"I will take one kilo of potatoes."' },
    ],
  },
  'directions-places': {
    explanationBn: [
      'পথ জিজ্ঞাসা করতে প্রথমে ভদ্রভাবে বলি: "Excuse me, where is the hospital?"। উত্তর আসতে পারে: "Go straight." (সোজা যান), "Turn left." (বামে যান), "Turn right." (ডানে যান)। পথ জিজ্ঞাসার আগে "Excuse me" বলা ভদ্রতা — সরাসরি প্রশ্ন না করে প্রথমে দৃষ্টি আকর্ষণ করুন।',
      'দূরত্ব বোঝাতে: "It is near." (কাছে), "It is far." (দূরে), "It is next to the school." (স্কুলের পাশে), "It is in front of the market." (বাজারের সামনে), "It is behind the bank." (ব্যাংকের পেছনে)। কত দূর জানতে জিজ্ঞাসা করুন: "How far is it?"',
      'স্থানের নাম: hospital (হাসপাতাল), school (স্কুল), market (বাজার), bank (ব্যাংক), mosque (মসজিদ), station (স্টেশন), post office (ডাকঘর), road (রাস্তা), bridge (সেতু)। রাস্তা পার হওয়ার সময় সাবধানে দেখে পার হোন।',
    ],
    explanationEn: [
      'To ask the way, start politely: "Excuse me, where is the hospital?" The answer may be: "Go straight.", "Turn left.", "Turn right." Always start with "Excuse me" before asking the way — it is polite to get someone’s attention first.',
      'For distance, say: "It is near.", "It is far.", "It is next to the school.", "It is in front of the market.", "It is behind the bank." You can also ask "How far is it?" and the answer may be "It is five minutes on foot."',
      'Place names: hospital, school, market, bank, mosque, station, post office, road, bridge. A mosque, a school and a market are places you will find in almost every town and village.',
    ],
    examples: [
      { en: 'Excuse me, where is the station?', bn: 'মাফ করবেন, স্টেশন কোথায়?' },
      { en: 'Go straight, then turn left.', bn: 'সোজা যান, তারপর বামে যান।' },
      { en: 'The hospital is next to the school.', bn: 'হাসপাতালটি স্কুলের পাশে।' },
      { en: 'Is the bank far from here?', bn: 'এখান থেকে ব্যাংক কি দূরে?' },
      { en: 'No, it is near. It is in front of the market.', bn: 'না, কাছে। এটি বাজারের সামনে।' },
      { en: 'Thank you very much.', bn: 'অনেক ধন্যবাদ।' },
    ],
    vocabulary: [
      { en: 'go straight', bn: 'সোজা যাওয়া' },
      { en: 'turn left / turn right', bn: 'বামে / ডানে যাওয়া' },
      { en: 'near / far', bn: 'কাছে / দূরে' },
      { en: 'next to', bn: 'পাশে' },
      { en: 'in front of / behind', bn: 'সামনে / পেছনে' },
      { en: 'hospital / station', bn: 'হাসপাতাল / স্টেশন' },
    ],
    practice: [
      { questionEn: 'Ask where the post office is.', questionBn: 'ডাকঘর কোথায় জিজ্ঞাসা করুন।', answerEn: '"Excuse me, where is the post office?"', answerBn: '"Excuse me, where is the post office?"' },
      { questionEn: 'Tell someone to turn right.', questionBn: 'কাউকে ডানে যেতে বলুন।', answerEn: '"Turn right."', answerBn: '"Turn right."' },
      { questionEn: 'Say the school is behind the market.', questionBn: 'স্কুল বাজারের পেছনে বলুন।', answerEn: '"The school is behind the market."', answerBn: '"The school is behind the market."' },
      { questionEn: 'Ask if the mosque is far from here.', questionBn: 'মসজিদ এখান থেকে দূরে কি না জিজ্ঞাসা করুন।', answerEn: '"Is the mosque far from here?"', answerBn: '"Is the mosque far from here?"' },
    ],
  },
  'picture-description-basics': {
    explanationBn: [
      'ছবি বর্ণনা শুরু করুন সামগ্রিকভাবে: "This is a picture of a village." তারপর কী আছে বলুন — একটি জিনিস হলে There is, একাধিক হলে There are। যেমন: "There is a tree. There are two children."',
      'তারপর মানুষ কী করছে বলুন — am/is/are + verb-ing: "A boy is playing. A girl is reading."। রং যোগ করুন: "The tree is green. The sky is blue."। মানুষের পোশাকের রংও বলা যায়: "The boy is wearing a red shirt."। শেষে নিজের অনুভূতি: "I like this picture."',
      'ক্রম ঠিক রাখুন: প্রথমে ছবিটি কীসের, তারপর জিনিস, তারপর মানুষ ও তাদের কাজ, তারপর রং ও আবহাওয়া। ৫টি বাক্য দিয়েই একটি ভালো বর্ণনা হয়।',
    ],
    explanationEn: [
      'Start describing a picture with the whole scene: "This is a picture of a village." Then say what is in it — "There is" for one thing, "There are" for more than one. For example: "There is a tree. There are two children."',
      'Then say what people are doing — am/is/are + verb-ing: "A boy is playing. A girl is reading." Add colours: "The tree is green. The sky is blue." Finish with your feeling: "I like this picture."',
      'Keep the order: first what the picture is of, then the things, then the people and their actions, then colours and weather. Five sentences make a good description.',
    ],
    examples: [
      { en: 'This is a picture of a park.', bn: 'এটি একটি পার্কের ছবি।' },
      { en: 'There is a big tree in the park.', bn: 'পার্কে একটি বড় গাছ আছে।' },
      { en: 'There are three children in the picture.', bn: 'ছবিতে তিনজন শিশু আছে।' },
      { en: 'A boy is playing with a ball.', bn: 'একটি ছেলে বল দিয়ে খেলছে।' },
      { en: 'The sky is blue and the trees are green.', bn: 'আকাশ নীল আর গাছগুলো সবুজ।' },
      { en: 'I like this picture very much.', bn: 'আমার এই ছবিটি খুব পছন্দ।' },
    ],
    vocabulary: [
      { en: 'there is / there are', bn: 'আছে (একটি / একাধিক)' },
      { en: 'in the picture', bn: 'ছবিতে' },
      { en: 'in front of', bn: 'সামনে' },
      { en: 'colour', bn: 'রং' },
      { en: 'sky', bn: 'আকাশ' },
      { en: 'playing / reading', bn: 'খেলছে / পড়ছে' },
    ],
    practice: [
      { questionEn: 'Describe a picture with one tree and two birds in two sentences.', questionBn: 'একটি গাছ ও দুটি পাখির ছবি দুটি বাক্যে বর্ণনা করুন।', answerEn: '"There is a tree. There are two birds on the tree."', answerBn: '"There is a tree. There are two birds on the tree."' },
      { questionEn: 'Say what a girl is doing: she / read / a book.', questionBn: 'মেয়েটি কী করছে বলুন: she / read / a book।', answerEn: '"She is reading a book."', answerBn: '"She is reading a book."' },
      { questionEn: 'Start a picture description in one sentence.', questionBn: 'একটি বাক্যে ছবি বর্ণনার শুরু করুন।', answerEn: '"This is a picture of a village."', answerBn: '"This is a picture of a village." — নিজের ছবি দিয়ে বলুন।' },
      { questionEn: 'Say the sky is blue.', questionBn: 'আকাশ নীল বলুন।', answerEn: '"The sky is blue."', answerBn: '"The sky is blue."' },
    ],
  },
});
