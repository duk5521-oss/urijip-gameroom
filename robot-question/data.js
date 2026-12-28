// 질문 데이터. 카드: [그림, 답 문장, 정답이면 1]. open: 모든 카드가 정답(아이 마음대로 답하는 질문)
// scene: [그림, x%, y%, 크기%] / intro: 질문 전에 들려주는 이야기 / call: 화상영어 놀이에도 나옴
const YES = ['thumbs-up', 'Yes, I do!'], NO = ['thumbs-down', "No, I don't!"];
const AGE_WORDS = { 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' };
const MISSIONS = [
  { id: 'hello', hero: 'car', ko: '인사와 Do you', qs: [
    { q: 'How are you?', must: 1, open: 1, call: 1, scene: [['waving-hand', 50, 50, 46]], a: [['grinning-face-with-big-eyes', "I'm happy!"], ['sleeping-face', "I'm sleepy!"], ['face-savoring-food', "I'm hungry!"]] },
    { q: 'How old are you?', must: 1, call: 1, scene: [['birthday-cake', 50, 50, 56]], a: [['AGE', 'AGE', 1], ['grinning-face-with-big-eyes', "I'm happy!"], ['pizza', "It's pizza!"]] },
    { q: 'Do you like pizza?', open: 1, call: 1, scene: [['pizza', 50, 50, 56]], a: [YES, NO] },
    { q: 'Do you like poop pizza?', open: 1, call: 1, scene: [['pizza', 48, 58, 58], ['pile-of-poo', 56, 36, 38]], a: [YES, NO] },
    { q: 'Do you have a dinosaur?', open: 1, call: 1, scene: [['house', 34, 50, 50], ['t-rex', 70, 52, 50]], a: [YES, NO] },
    { q: 'Do you want ice cream?', open: 1, call: 1, scene: [['soft-ice-cream', 50, 50, 60]], a: [YES, NO] },
    { q: 'Do you see a tiger?', scene: [['tiger', 52, 54, 60]], a: [[...YES, 1], NO] },
    { q: 'Do you see a robot?', scene: [['gorilla', 34, 54, 48], ['red-apple', 72, 56, 34]], a: [YES, [...NO, 1]] },
    { q: 'Do you know this animal?', open: 1, scene: [['gorilla', 50, 52, 62]], a: [YES, NO] },
  ] },
  { id: 'what', hero: 'dino', ko: 'What, Who, Where', qs: [
    { q: 'What is it?', scene: [['gorilla', 50, 52, 62]], a: [['gorilla', "It's a gorilla!", 1], ['bathtub', 'In the bath!'], ['woman', "It's Mommy!"]] },
    { q: 'Where is the dinosaur?', must: 1, scene: [['t-rex', 50, 36, 46], ['bathtub', 50, 66, 62]], a: [['bathtub', 'In the bath!', 1], ['robot', "It's a robot!"], ['man', "It's Daddy!"]] },
    { q: 'Where is the gorilla?', scene: [['deciduous-tree', 50, 50, 88], ['gorilla', 52, 34, 34]], a: [['deciduous-tree', 'In the tree!', 1], ['woman', "It's Mommy!"], ['red-circle', "It's red!"]] },
    { q: 'Who is eating pizza?', must: 1, scene: [['t-rex', 40, 48, 60], ['pizza', 74, 56, 34]], a: [['t-rex', 'The dinosaur!', 1], ['pizza', "It's pizza!"], ['deciduous-tree', 'In the tree!']] },
    { q: 'What is the tiger eating?', scene: [['tiger', 38, 56, 54], ['soft-ice-cream', 76, 48, 40]], a: [['soft-ice-cream', 'Ice cream!', 1], ['tiger', 'The tiger!'], ['bathtub', 'In the bath!']] },
    { q: 'What color is the car?', scene: [['automobile', 50, 54, 62]], a: [['red-circle', "It's red!", 1], ['blue-circle', "It's blue!"], ['man', "It's Daddy!"]] },
    { q: 'What word starts with A?', call: 1, scene: [['A', 50, 50, 70]], a: [['red-apple', 'Apple!', 1], ['banana', 'Banana!'], ['tiger', 'Tiger!']] },
    { q: 'What word starts with B?', call: 1, scene: [['B', 50, 50, 70]], a: [['soccer-ball', 'Ball!', 1], ['cat', 'Cat!'], ['pizza', 'Pizza!']] },
    { q: 'Who is the king in your house?', open: 1, call: 1, scene: [['house', 50, 62, 58], ['crown', 50, 24, 34]], a: [['man', 'Daddy is the king!'], ['woman', 'Mommy is the king!'], ['boy', "I'm the king!"]] },
  ] },
  { id: 'why', hero: 'tiger', ko: 'When, Why, How', qs: [
    { q: 'When do you sleep?', call: 1, scene: [['sleeping-face', 50, 50, 54]], a: [['crescent-moon', 'At night!', 1], ['bed', 'In my bed!'], ['soft-ice-cream', 'Ice cream!']] },
    { q: 'When do you eat breakfast?', call: 1, scene: [['bread', 34, 54, 40], ['glass-of-milk', 68, 52, 42]], a: [['sunrise', 'In the morning!', 1], ['crescent-moon', 'At night!'], ['bread', "It's bread!"]] },
    { q: 'Why is the dinosaur happy?', scene: [['t-rex', 36, 52, 56], ['birthday-cake', 74, 62, 36], ['balloon', 74, 24, 30]], a: [['birthday-cake', "Because it's his birthday!", 1], ['crescent-moon', 'At night!'], ['deciduous-tree', 'In the tree!']] },
    { q: 'Why do you like robots?', must: 1, open: 1, call: 1, scene: [['robot', 50, 50, 60]], a: [['flexed-biceps', "Because they're strong!"], ['smiling-face-with-sunglasses', "Because they're cool!"], ['star-struck', "Because they're fun!"]] },
    { q: 'How do you go to school?', open: 1, call: 1, scene: [['school', 50, 50, 62]], a: [['bus', 'By bus!'], ['automobile', 'By car!'], ['running-shoe', 'I walk!']] },
    { q: 'How many dinosaurs?', scene: [['t-rex', 22, 56, 38], ['sauropod', 52, 46, 40], ['t-rex', 80, 58, 36]], a: [['3', 'Three!', 1], ['2', 'Two!'], ['5', 'Five!']] },
    { q: 'How is the weather?', call: 1, scene: [['sun', 50, 48, 64]], a: [['sun', "It's sunny!", 1], ['umbrella-with-rain-drops', "It's rainy!"], ['t-rex', 'The dinosaur!']] },
    { q: 'Where did you see the gorilla?', must: 1, call: 1, intro: 'Look! Yesterday, you saw a gorilla at the zoo!', scene: [['ZOO', 50, 40, 90], ['gorilla', 50, 66, 42]], a: [['ZOO', 'At the zoo!', 1], ['YESTERDAY', 'Yesterday!'], ['gorilla', "It's a gorilla!"]] },
    { q: 'When did you see the gorilla?', call: 1, intro: 'Look! Yesterday, you saw a gorilla at the zoo!', scene: [['ZOO', 50, 40, 90], ['gorilla', 50, 66, 42]], a: [['YESTERDAY', 'Yesterday!', 1], ['ZOO', 'At the zoo!'], ['gorilla', "It's a gorilla!"]] },
  ] },
];
const PRAISE = ['Great!', 'Awesome!', 'Good job!', 'Wow!'];
const TEACHER = [...PRAISE, 'Your turn!', 'Listen again.', "That's okay!", "Hello! Let's talk!", 'You can say,', 'Bye bye! See you!'];
const HERO_LINES = ['Transform!', 'Mission complete!', "Let's go!"];
const KID = ['Again, please!', "I don't know!", ...Object.values(AGE_WORDS).map(w => `I'm ${w}!`)];
const PRIZES = ['trophy', 'gem-stone', 'rocket', 'sports-medal', 'lollipop', 'teddy-bear', 'unicorn', 'lion', 'octopus', 'helicopter', 'locomotive', 'flying-saucer', 'dolphin', 'kite', 'doughnut', 'ringed-planet'];
