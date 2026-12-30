// 질문 데이터. 질문을 늘리는 법은 tools/README.md
// lv: 단계(없으면 1). 한 단계를 깨면 다음 단계가 열린다.
//  카드: [그림, 답 문장, 정답이면 1]. open: 모든 카드가 정답(아이 마음대로 답하는 질문)
// scene: [그림, x%, y%, 크기%] / intro: 질문 전에 들려주는 이야기 / call: 화상영어 놀이에도 나옴
const YES = ['thumbs-up', 'Yes, I do!'], NO = ['thumbs-down', "No, I don't!"];
const CAN = ['thumbs-up', 'Yes, I can!'], CANT = ['thumbs-down', "No, I can't!"];
const AM = ['thumbs-up', 'Yes, I am!'], AMNOT = ['thumbs-down', "No, I'm not!"];
const ITIS = ['thumbs-up', 'Yes, it is!'], ISNT = ['thumbs-down', "No, it isn't!"];
const AGE_WORDS = { 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' };
const STORY = 'Look! Yesterday, Daddy saw a lion at the zoo!', ZOO_DAY = [['ZOO', 50, 40, 90], ['man', 30, 70, 40], ['lion', 70, 70, 40]];
// How many 질문은 정답과 보기를 모두 10 이상으로 한다. many: 그림을 cols칸씩 줄 맞춰 놓는다
const many = (n, cols, size, ...pics) => [...Array(n)].map((_, i) => { const rows = Math.ceil(n / cols), r = i / cols | 0, wide = r === rows - 1 ? n - r * cols : cols; return [pics[i % pics.length], 50 + (i % cols - (wide - 1) / 2) * 96 / cols, 50 + (r - (rows - 1) / 2) * 94 / rows, size]; });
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
    /* 2단계: Do you 더 하기, Can you */
    { lv: 2, q: 'Do you remember the gorilla?', open: 1, call: 1, scene: [['gorilla', 50, 52, 62]], a: [YES, NO] },
    { lv: 2, q: 'Do you have a sister?', open: 1, call: 1, scene: [['girl', 50, 50, 60]], a: [YES, NO] },
    { lv: 2, q: 'Do you want milk?', open: 1, call: 1, scene: [['glass-of-milk', 50, 50, 60]], a: [YES, NO] },
    { lv: 2, q: 'Do you like dinosaurs?', open: 1, call: 1, scene: [['t-rex', 32, 52, 52], ['sauropod', 72, 50, 52]], a: [YES, NO] },
    { lv: 2, q: 'Can you swim?', open: 1, call: 1, scene: [['water-wave', 50, 62, 66], ['fish', 50, 34, 34]], a: [CAN, CANT] },
    { lv: 2, q: 'Can you fly?', open: 1, call: 1, scene: [['airplane', 50, 48, 62]], a: [CAN, CANT] },
    /* 3단계: Is it, Are you */
    { lv: 3, q: 'Is it a cat?', scene: [['dog-face', 50, 52, 62]], a: [ITIS, [...ISNT, 1]] },
    { lv: 3, q: 'Is it big?', scene: [['elephant', 46, 48, 78], ['mouse', 88, 74, 18]], a: [[...ITIS, 1], ISNT] },
    { lv: 3, q: 'Are you a robot?', open: 1, call: 1, scene: [['robot', 50, 50, 62]], a: [AM, AMNOT] },
    { lv: 3, q: 'Are you hungry?', open: 1, call: 1, scene: [['fork-and-knife-with-plate', 50, 50, 60]], a: [AM, AMNOT] },
    { lv: 3, q: 'Do you have a brother?', open: 1, call: 1, scene: [['boy', 50, 50, 60]], a: [YES, NO] },
    { lv: 3, q: 'Can you jump?', open: 1, call: 1, scene: [['frog', 50, 50, 56]], a: [CAN, CANT] },
    /* 4단계: 좋아하는 것 고르기 */
    { lv: 4, q: 'Do you want pizza or ice cream?', open: 1, call: 1, scene: [['pizza', 30, 52, 46], ['soft-ice-cream', 72, 50, 48]], a: [['pizza', 'Pizza, please!'], ['soft-ice-cream', 'Ice cream, please!']] },
    { lv: 4, q: 'Do you like cats or dogs?', open: 1, call: 1, scene: [['cat-face', 30, 52, 48], ['dog-face', 72, 52, 48]], a: [['cat-face', 'I like cats!'], ['dog-face', 'I like dogs!']] },
    { lv: 4, q: 'What is your favorite color?', open: 1, call: 1, scene: [['rainbow', 50, 50, 70]], a: [['red-circle', 'I like red!'], ['blue-circle', 'I like blue!'], ['green-circle', 'I like green!']] },
    { lv: 4, q: 'What is your favorite animal?', open: 1, call: 1, scene: [['paw-prints', 50, 50, 56]], a: [['lion', 'I like lions!'], ['tiger', 'I like tigers!'], ['t-rex', 'I like dinosaurs!']] },
    { lv: 4, q: 'What is your favorite food?', open: 1, call: 1, scene: [['fork-and-knife-with-plate', 50, 50, 60]], a: [['pizza', 'I like pizza!'], ['poultry-leg', 'I like chicken!'], ['steaming-bowl', 'I like noodles!']] },
    { lv: 4, q: 'Are you ready?', open: 1, call: 1, scene: [['rocket', 50, 48, 64]], a: [AM, AMNOT] },
    /* 5단계: 수업 시간에 선생님이 하는 말 */
    { lv: 5, q: 'Can you hear me?', open: 1, call: 1, scene: [['ear', 50, 50, 56]], a: [CAN, CANT] },
    { lv: 5, q: 'Can you see me?', open: 1, call: 1, scene: [['eyes', 50, 50, 58]], a: [CAN, CANT] },
    { lv: 5, q: 'How was your day?', open: 1, call: 1, scene: [['sun', 34, 44, 46], ['crescent-moon', 72, 54, 36]], a: [['thumbs-up', 'It was good!'], ['star-struck', 'It was fun!'], ['thumbs-down', 'It was bad!']] },
    { lv: 5, q: 'Are you okay?', open: 1, call: 1, scene: [['adhesive-bandage', 50, 50, 56]], a: [['ok-hand', "I'm okay!"], ['face-with-thermometer', "I'm sick!"]] },
    { lv: 5, q: 'Do you have a question?', open: 1, call: 1, scene: [['red-question-mark', 50, 50, 58]], a: [YES, NO] },
    { lv: 5, q: 'What did you eat today?', open: 1, call: 1, scene: [['fork-and-knife-with-plate', 50, 50, 60]], a: [['cooked-rice', 'I ate rice!'], ['bread', 'I ate bread!'], ['egg', 'I ate an egg!']] },
  ] },
  { id: 'what', hero: 'dino', ko: 'What, Who, Where', qs: [
    { q: 'What is it?', scene: [['gorilla', 50, 52, 62]], a: [['gorilla', "It's a gorilla!", 1], ['bathtub', 'In the bath!'], ['woman', "It's Mommy!"]] },
    { q: 'Where is the dinosaur?', must: 1, scene: [['t-rex', 50, 36, 46], ['bathtub', 50, 66, 62]], a: [['bathtub', 'In the bath!', 1], ['robot', "It's a robot!"], ['man', "It's Daddy!"]] },
    { q: 'Where is the gorilla?', scene: [['deciduous-tree', 50, 50, 88], ['gorilla', 52, 34, 34]], a: [['deciduous-tree', 'In the tree!', 1], ['woman', "It's Mommy!"], ['red-circle', "It's red!"]] },
    { q: 'Who is eating pizza?', must: 1, scene: [['t-rex', 40, 48, 60], ['pizza', 74, 56, 34]], a: [['t-rex', 'The dinosaur!', 1], ['pizza', "It's pizza!"], ['deciduous-tree', 'In the tree!']] },
    { q: 'What is the tiger eating?', scene: [['tiger', 38, 56, 54], ['soft-ice-cream', 76, 48, 40]], a: [['soft-ice-cream', 'Ice cream!', 1], ['tiger', 'The tiger!'], ['bathtub', 'In the bath!']] },
    { q: 'What color is the car?', scene: [['automobile', 50, 54, 62]], a: [['red-circle', "It's red!", 1], ['blue-circle', "It's blue!"], ['man', "It's Daddy!"]] },
    { q: 'What word starts with A?', call: 1, scene: [['A', 50, 50, 70]], a: [['red-apple', 'Apple!', 1], ['banana', 'Banana!'], ['tiger', 'Tiger!']] },
    { q: 'What word starts with B?', call: 1, scene: [['B', 50, 50, 70]], a: [['soccer-ball', 'Ball!', 1], ['cat-face', 'Cat!'], ['pizza', 'Pizza!']] },
    { q: 'Who is the king in your house?', open: 1, call: 1, scene: [['house', 50, 62, 58], ['crown', 50, 24, 34]], a: [['man', 'Daddy is the king!'], ['woman', 'Mommy is the king!'], ['boy', "I'm the king!"]] },
    /* 2단계 */
    { lv: 2, q: 'What is this?', scene: [['octopus', 50, 50, 62]], a: [['octopus', "It's an octopus!", 1], ['water-wave', 'In the water!'], ['man', "It's Daddy!"]] },
    { lv: 2, q: 'Where is the cat?', scene: [['cat-face', 50, 34, 42], ['package', 50, 68, 54]], a: [['package', 'In the box!', 1], ['cat-face', "It's a cat!"], ['yellow-circle', "It's yellow!"]] },
    { lv: 2, q: 'Where is the monkey?', scene: [['bus', 50, 60, 66], ['monkey', 50, 22, 36]], a: [['bus', 'On the bus!', 1], ['monkey', "It's a monkey!"], ['crescent-moon', 'At night!']] },
    { lv: 2, q: 'Who is sleeping?', scene: [['bear', 46, 56, 58], ['zzz', 78, 24, 28]], a: [['bear', 'The bear!', 1], ['bed', 'In my bed!'], ['crescent-moon', 'At night!']] },
    { lv: 2, q: 'What color is the banana?', scene: [['banana', 50, 50, 60]], a: [['yellow-circle', "It's yellow!", 1], ['blue-circle', "It's blue!"], ['monkey', "It's a monkey!"]] },
    { lv: 2, q: 'What word starts with C?', call: 1, scene: [['C', 50, 50, 70]], a: [['cat-face', 'Cat!', 1], ['dog-face', 'Dog!'], ['sun', 'Sun!']] },
    /* 3단계 */
    { lv: 3, q: 'Where is the penguin?', scene: [['rocket', 50, 50, 86], ['penguin', 54, 44, 30]], a: [['rocket', 'In the rocket!', 1], ['penguin', "It's a penguin!"], ['blue-circle', "It's blue!"]] },
    { lv: 3, q: 'Who is in the car?', scene: [['automobile', 50, 64, 62], ['dog-face', 50, 24, 36]], a: [['dog-face', 'The dog!', 1], ['automobile', 'In the car!'], ['red-circle', "It's red!"]] },
    { lv: 3, q: 'What is the rabbit eating?', scene: [['rabbit-face', 36, 52, 52], ['carrot', 74, 56, 40]], a: [['carrot', 'A carrot!', 1], ['rabbit-face', 'The rabbit!'], ['package', 'In the box!']] },
    { lv: 3, q: 'What color is the frog?', scene: [['frog', 50, 50, 60]], a: [['green-circle', "It's green!", 1], ['red-circle', "It's red!"], ['frog', "It's a frog!"]] },
    { lv: 3, q: 'What word starts with D?', call: 1, scene: [['D', 50, 50, 70]], a: [['dog-face', 'Dog!', 1], ['red-apple', 'Apple!'], ['fish', 'Fish!']] },
    { lv: 3, q: 'What is in the box?', scene: [['soccer-ball', 50, 32, 36], ['package', 50, 68, 54]], a: [['soccer-ball', 'A ball!', 1], ['package', 'In the box!'], ['dog-face', 'The dog!']] },
    /* 4단계 */
    { lv: 4, q: 'Where is Mommy?', scene: [['house', 40, 48, 74], ['woman', 70, 60, 44]], a: [['house', 'At home!', 1], ['woman', "It's Mommy!"], ['crescent-moon', 'At night!']] },
    { lv: 4, q: 'Who is in the house?', scene: [['house', 40, 48, 74], ['pig-face', 70, 62, 38]], a: [['pig-face', 'The pig!', 1], ['house', 'At home!'], ['red-circle', "It's red!"]] },
    { lv: 4, q: 'What do you see?', scene: [['rainbow', 50, 48, 74]], a: [['rainbow', 'A rainbow!', 1], ['crescent-moon', 'At night!'], ['pig-face', 'The pig!']] },
    { lv: 4, q: 'What number is it?', scene: [['5', 50, 50, 74]], a: [['5', 'Five!', 1], ['3', 'Three!'], ['2', 'Two!']] },
    { lv: 4, q: 'What word starts with S?', call: 1, scene: [['S', 50, 50, 70]], a: [['sun', 'Sun!', 1], ['crescent-moon', 'Moon!'], ['cat-face', 'Cat!']] },
    { lv: 4, q: 'Where is the fish?', scene: [['water-wave', 50, 56, 78], ['fish', 50, 54, 34]], a: [['water-wave', 'In the water!', 1], ['fish', "It's a fish!"], ['blue-circle', "It's blue!"]] },
    /* 5단계: 내 이야기 */
    { lv: 5, q: 'What do you do after school?', open: 1, call: 1, scene: [['school', 50, 50, 64]], a: [['soccer-ball', 'I play!'], ['fork-and-knife', 'I eat!'], ['sleeping-face', 'I sleep!']] },
    { lv: 5, q: 'Who do you love?', open: 1, call: 1, scene: [['red-heart', 50, 50, 56]], a: [['woman', 'I love Mommy!'], ['man', 'I love Daddy!']] },
    { lv: 5, q: 'Where do you play?', open: 1, call: 1, scene: [['soccer-ball', 50, 50, 50]], a: [['playground-slide', 'At the park!'], ['house', 'At home!'], ['school', 'At school!']] },
    { lv: 5, q: 'What toy do you like?', open: 1, call: 1, scene: [['teddy-bear', 50, 50, 58]], a: [['robot', 'I like robots!'], ['automobile', 'I like cars!'], ['soccer-ball', 'I like balls!']] },
    { lv: 5, q: 'What word starts with M?', call: 1, scene: [['M', 50, 50, 70]], a: [['crescent-moon', 'Moon!', 1], ['sun', 'Sun!'], ['dog-face', 'Dog!']] },
    { lv: 5, q: 'Where did you go yesterday?', open: 1, call: 1, scene: [['YESTERDAY', 50, 50, 56]], a: [['school', 'I went to school!'], ['playground-slide', 'I went to the park!'], ['ZOO', 'I went to the zoo!']] },
  ] },
  { id: 'why', hero: 'tiger', ko: 'When, Why, How', qs: [
    { q: 'When do you sleep?', call: 1, scene: [['sleeping-face', 50, 50, 54]], a: [['crescent-moon', 'At night!', 1], ['bed', 'In my bed!'], ['soft-ice-cream', 'Ice cream!']] },
    { q: 'When do you eat breakfast?', call: 1, scene: [['bread', 34, 54, 40], ['glass-of-milk', 68, 52, 42]], a: [['sunrise', 'In the morning!', 1], ['crescent-moon', 'At night!'], ['bread', "It's bread!"]] },
    { q: 'Why is the dinosaur happy?', scene: [['t-rex', 36, 52, 56], ['birthday-cake', 74, 62, 36], ['balloon', 74, 24, 30]], a: [['birthday-cake', "Because it's his birthday!", 1], ['crescent-moon', 'At night!'], ['deciduous-tree', 'In the tree!']] },
    { q: 'Why do you like robots?', must: 1, open: 1, call: 1, scene: [['robot', 50, 50, 60]], a: [['flexed-biceps', "Because they're strong!"], ['smiling-face-with-sunglasses', "Because they're cool!"], ['star-struck', "Because they're fun!"]] },
    { q: 'How do you go to school?', open: 1, call: 1, scene: [['school', 50, 50, 62]], a: [['bus', 'By bus!'], ['automobile', 'By car!'], ['running-shoe', 'I walk!']] },
    { q: 'How many dinosaurs?', scene: many(10, 5, 27, 't-rex', 'sauropod'), a: [['10', 'Ten!', 1], ['12', 'Twelve!'], ['20', 'Twenty!']] },
    { q: 'How is the weather?', call: 1, scene: [['sun', 50, 48, 64]], a: [['sun', "It's sunny!", 1], ['umbrella-with-rain-drops', "It's rainy!"], ['t-rex', 'The dinosaur!']] },
    { q: 'Where did you see the gorilla?', must: 1, call: 1, intro: 'Look! Yesterday, you saw a gorilla at the zoo!', scene: [['ZOO', 50, 40, 90], ['gorilla', 50, 66, 42]], a: [['ZOO', 'At the zoo!', 1], ['YESTERDAY', 'Yesterday!'], ['gorilla', "It's a gorilla!"]] },
    { q: 'When did you see the gorilla?', call: 1, intro: 'Look! Yesterday, you saw a gorilla at the zoo!', scene: [['ZOO', 50, 40, 90], ['gorilla', 50, 66, 42]], a: [['YESTERDAY', 'Yesterday!', 1], ['ZOO', 'At the zoo!'], ['gorilla', "It's a gorilla!"]] },
    /* 2단계 */
    { lv: 2, q: 'When do you see the moon?', call: 1, scene: [['crescent-moon', 50, 50, 58]], a: [['night-with-stars', 'At night!', 1], ['crescent-moon', 'Moon!'], ['package', 'In the box!']] },
    { lv: 2, q: 'When do you brush your teeth?', call: 1, scene: [['toothbrush', 50, 50, 58]], a: [['sunrise', 'In the morning!', 1], ['crescent-moon', 'At night!', 1], ['bear', 'The bear!']] },
    { lv: 2, q: 'Why is the bear sleeping?', scene: [['bear', 46, 56, 58], ['zzz', 78, 24, 28]], a: [['yawning-face', "Because it's tired!", 1], ['bear', 'The bear!'], ['bed', 'In my bed!']] },
    { lv: 2, q: 'How many apples?', scene: many(12, 4, 29, 'red-apple'), a: [['12', 'Twelve!', 1], ['10', 'Ten!'], ['15', 'Fifteen!']] },
    { lv: 2, q: 'How is the weather?', scene: [['cloud-with-rain', 50, 48, 68]], a: [['umbrella-with-rain-drops', "It's rainy!", 1], ['sun', "It's sunny!"], ['bear', 'The bear!']] },
    { lv: 2, q: 'How is the pizza?', call: 1, scene: [['pizza', 50, 50, 60]], a: [['face-savoring-food', "It's yummy!", 1], ['fire', "It's hot!", 1], ['crescent-moon', 'At night!']] },
    /* 3단계 */
    { lv: 3, q: 'When is Christmas?', call: 1, scene: [['christmas-tree', 50, 50, 72]], a: [['snowflake', 'In winter!', 1], ['beach-with-umbrella', 'In summer!'], ['santa-claus', "It's Santa!"]] },
    { lv: 3, q: 'Why are you happy?', open: 1, call: 1, scene: [['grinning-face-with-big-eyes', 50, 50, 58]], a: [['birthday-cake', "Because it's my birthday!"], ['star-struck', "Because it's fun!"]] },
    { lv: 3, q: 'Why is the boy wet?', scene: [['cloud-with-rain', 50, 26, 46], ['boy', 50, 70, 46]], a: [['umbrella-with-rain-drops', "Because it's rainy!", 1], ['boy', 'The boy!'], ['crescent-moon', 'At night!']] },
    { lv: 3, q: 'How do you feel?', open: 1, call: 1, scene: [['red-heart', 50, 50, 54]], a: [['grinning-face-with-big-eyes', 'I feel good!'], ['crying-face', 'I feel sad!'], ['sleeping-face', 'I feel sleepy!']] },
    { lv: 3, q: 'How many cats?', scene: many(15, 5, 26, 'cat-face'), a: [['15', 'Fifteen!', 1], ['11', 'Eleven!'], ['20', 'Twenty!']] },
    { lv: 3, q: 'When do you play?', open: 1, call: 1, scene: [['soccer-ball', 50, 50, 54]], a: [['school', 'After school!'], ['sun', 'Every day!'], ['sunrise', 'In the morning!']] },
    /* 4단계: 본 것 기억하기 */
    { lv: 4, q: 'Where did you see the monkey?', intro: 'Look! Last night, you saw a monkey on the bus!', scene: [['bus', 50, 60, 66], ['monkey', 50, 22, 36], ['crescent-moon', 88, 18, 22]], a: [['bus', 'On the bus!', 1], ['night-with-stars', 'Last night!'], ['monkey', "It's a monkey!"]] },
    { lv: 4, q: 'When did you see the monkey?', intro: 'Look! Last night, you saw a monkey on the bus!', scene: [['bus', 50, 60, 66], ['monkey', 50, 22, 36], ['crescent-moon', 88, 18, 22]], a: [['night-with-stars', 'Last night!', 1], ['bus', 'On the bus!'], ['monkey', "It's a monkey!"]] },
    { lv: 4, q: 'Why do you like dinosaurs?', open: 1, call: 1, scene: [['t-rex', 32, 52, 52], ['sauropod', 72, 50, 52]], a: [['elephant', "Because they're big!"], ['flexed-biceps', "Because they're strong!"], ['smiling-face-with-sunglasses', "Because they're cool!"]] },
    { lv: 4, q: 'How does a bird move?', scene: [['bird', 50, 50, 58]], a: [['airplane', 'It flies!', 1], ['water-wave', 'It swims!'], ['bus', 'On the bus!']] },
    { lv: 4, q: 'How does a fish move?', scene: [['fish', 50, 50, 58]], a: [['water-wave', 'It swims!', 1], ['airplane', 'It flies!'], ['crescent-moon', 'At night!']] },
    { lv: 4, q: 'Why is she crying?', scene: [['girl', 36, 50, 56], ['loudly-crying-face', 76, 34, 32]], a: [['crying-face', "Because she's sad!", 1], ['girl', 'The girl!'], ['crescent-moon', 'At night!']] },
    /* 5단계: 이야기 하나 듣고 Who, What, Where, When */
    { lv: 5, q: 'Who saw the lion?', intro: STORY, scene: ZOO_DAY, a: [['man', 'Daddy!', 1], ['ZOO', 'At the zoo!'], ['YESTERDAY', 'Yesterday!']] },
    { lv: 5, q: 'What did Daddy see?', intro: STORY, scene: ZOO_DAY, a: [['lion', 'A lion!', 1], ['man', 'Daddy!'], ['ZOO', 'At the zoo!']] },
    { lv: 5, q: 'Where did Daddy see the lion?', intro: STORY, scene: ZOO_DAY, a: [['ZOO', 'At the zoo!', 1], ['lion', 'A lion!'], ['YESTERDAY', 'Yesterday!']] },
    { lv: 5, q: 'When did Daddy see the lion?', intro: STORY, scene: ZOO_DAY, a: [['YESTERDAY', 'Yesterday!', 1], ['man', 'Daddy!'], ['lion', 'A lion!']] },
    { lv: 5, q: 'What did you do yesterday?', open: 1, call: 1, scene: [['YESTERDAY', 50, 50, 56]], a: [['soccer-ball', 'I played!'], ['pizza', 'I ate pizza!'], ['sleeping-face', 'I slept!']] },
    { lv: 5, q: 'Why do you like Daddy?', open: 1, call: 1, scene: [['man', 40, 52, 58], ['red-heart', 76, 32, 30]], a: [['star-struck', "Because he's fun!"], ['flexed-biceps', "Because he's strong!"], ['red-heart', 'Because I love Daddy!']] },
  ] },
  // 교재 학생책의 과별 질문. 과를 마음대로 고를 수 있다. 문장과 그림은 직접 만든 것
  { id: 'book', hero: 'truck', ko: '수업 질문', units: ['기분', '장난감', '책가방', '색깔', '모양', '색과 모양', '얼굴', '몸과 로봇'], qs: [
    /* 1과: 기분 */
    { lv: 1, q: 'How are you?', scene: [['grinning-face-with-big-eyes', 50, 50, 60]], a: [['grinning-face-with-big-eyes', 'I am happy!', 1], ['crying-face', 'I am sad!'], ['sleeping-face', 'I am sleepy!']] },
    { lv: 1, q: 'How are you?', scene: [['sleeping-face', 50, 50, 60]], a: [['sleeping-face', 'I am sleepy!', 1], ['angry-face', 'I am angry!'], ['grinning-face-with-big-eyes', 'I am happy!']] },
    { lv: 1, q: 'How are you?', scene: [['angry-face', 50, 50, 60]], a: [['angry-face', 'I am angry!', 1], ['slightly-smiling-face', 'I am fine!'], ['sleeping-face', 'I am sleepy!']] },
    { lv: 1, q: 'How are you?', scene: [['crying-face', 50, 50, 60]], a: [['crying-face', 'I am sad!', 1], ['star-struck', 'I am great!'], ['angry-face', 'I am angry!']] },
    { lv: 1, q: 'How are you?', scene: [['star-struck', 50, 50, 60]], a: [['star-struck', 'I am great!', 1], ['crying-face', 'I am sad!'], ['sleeping-face', 'I am sleepy!']] },
    { lv: 1, q: 'How are you?', scene: [['slightly-smiling-face', 50, 50, 60]], a: [['slightly-smiling-face', 'I am fine!', 1], ['angry-face', 'I am angry!'], ['crying-face', 'I am sad!']] },
    { lv: 1, q: 'Are you happy?', open: 1, call: 1, scene: [['grinning-face-with-big-eyes', 50, 50, 60]], a: [AM, AMNOT] },
    { lv: 1, q: 'Are you sleepy?', open: 1, call: 1, scene: [['sleeping-face', 50, 50, 60]], a: [AM, AMNOT] },
    /* 2과: 장난감 */
    { lv: 2, q: 'What can you see?', scene: [['robot', 50, 50, 60]], a: [['robot', 'I can see a robot!', 1], ['kite', 'I can see a kite!'], ['locomotive', 'I can see a train!']] },
    { lv: 2, q: 'What can you see?', scene: [['teddy-bear', 50, 50, 60]], a: [['teddy-bear', 'I can see a teddy bear!', 1], ['basketball', 'I can see a ball!'], ['yo-yo', 'I can see a yo-yo!']] },
    { lv: 2, q: 'What can you see?', scene: [['locomotive', 50, 50, 60]], a: [['locomotive', 'I can see a train!', 1], ['robot', 'I can see a robot!'], ['teddy-bear', 'I can see a teddy bear!']] },
    { lv: 2, q: 'What can you see?', scene: [['yo-yo', 50, 50, 60]], a: [['yo-yo', 'I can see a yo-yo!', 1], ['kite', 'I can see a kite!'], ['robot', 'I can see a robot!']] },
    { lv: 2, q: 'Can you see a kite?', scene: [['kite', 30, 46, 46], ['basketball', 72, 58, 40]], a: [[...CAN, 1], CANT] },
    { lv: 2, q: 'Can you see a train?', scene: [['robot', 30, 50, 48], ['yo-yo', 72, 54, 40]], a: [CAN, [...CANT, 1]] },
    { lv: 2, q: 'What is your favorite toy?', open: 1, call: 1, scene: [['wrapped-gift', 50, 50, 60]], a: [['robot', 'I like robots!'], ['locomotive', 'I like trains!'], ['teddy-bear', 'I like teddy bears!']] },
    { lv: 2, q: 'Do you have a robot?', open: 1, call: 1, scene: [['robot', 50, 50, 60]], a: [YES, NO] },
    /* 3과: 책가방 */
    { lv: 3, q: 'What is in your school bag?', open: 1, call: 1, scene: [['backpack', 50, 50, 60]], a: [['CASE', 'I have my pencil case!'], ['notebook', 'I have my notebook!'], ['crayon', 'I have my crayons!']] },
    { lv: 3, q: 'What is in your pencil case?', open: 1, call: 1, scene: [['CASE', 50, 50, 60]], a: [['pencil', 'I have a pencil!'], ['ERASER', 'I have an eraser!'], ['straight-ruler', 'I have a ruler!']] },
    { lv: 3, q: 'What do you have?', scene: [['scissors', 50, 50, 60]], a: [['scissors', 'I have scissors!', 1], ['GLUE', 'I have glue!'], ['pen', 'I have a pen!']] },
    { lv: 3, q: 'What do you have?', scene: [['GLUE', 50, 50, 60]], a: [['GLUE', 'I have glue!', 1], ['notebook', 'I have my notebook!'], ['straight-ruler', 'I have a ruler!']] },
    { lv: 3, q: 'What do you have?', scene: [['ERASER', 50, 50, 60]], a: [['ERASER', 'I have an eraser!', 1], ['pencil', 'I have a pencil!'], ['scissors', 'I have scissors!']] },
    { lv: 3, q: 'Do you have a pencil?', open: 1, call: 1, scene: [['pencil', 50, 50, 60]], a: [YES, NO] },
    { lv: 3, q: 'Can you see a pen?', scene: [['pen', 30, 50, 46], ['backpack', 70, 52, 54]], a: [[...CAN, 1], CANT] },
    /* 4과: 색깔 */
    { lv: 4, q: 'What color do you like?', open: 1, call: 1, scene: [['artist-palette', 50, 50, 60]], a: [['green-circle', 'I like green!'], ['blue-circle', 'I like blue!'], ['red-circle', 'I like red!']] },
    { lv: 4, q: 'What color do you like?', open: 1, call: 1, scene: [['rainbow', 50, 50, 60]], a: [['S:pink:circle', 'I like pink!'], ['purple-circle', 'I like purple!'], ['yellow-circle', 'I like yellow!']] },
    { lv: 4, q: 'What color do you like?', open: 1, call: 1, scene: [['crayon', 50, 50, 60]], a: [['orange-circle', 'I like orange!'], ['black-circle', 'I like black!'], ['white-circle', 'I like white!']] },
    { lv: 4, q: 'What color is the grass?', scene: [['herb', 50, 54, 56]], a: [['green-circle', "It's green!", 1], ['red-circle', "It's red!"], ['purple-circle', "It's purple!"]] },
    { lv: 4, q: 'What color is the sky?', scene: [['cloud', 34, 34, 40], ['airplane', 70, 50, 40]], a: [['blue-circle', "It's blue!", 1], ['yellow-circle', "It's yellow!"], ['brown-circle', "It's brown!"]] },
    { lv: 4, q: 'What color is the pig?', scene: [['pig', 50, 50, 60]], a: [['S:pink:circle', "It's pink!", 1], ['black-circle', "It's black!"], ['green-circle', "It's green!"]] },
    { lv: 4, q: 'What color is the carrot?', scene: [['carrot', 50, 50, 60]], a: [['orange-circle', "It's orange!", 1], ['blue-circle', "It's blue!"], ['white-circle', "It's white!"]] },
    /* 5과: 모양 */
    { lv: 5, q: 'What shape is it?', scene: [['S:yellow:star', 50, 50, 64]], a: [['S:yellow:star', "It's a star!", 1], ['S:red:circle', "It's a circle!"], ['S:blue:square', "It's a square!"]] },
    { lv: 5, q: 'What shape is it?', scene: [['S:green:triangle', 50, 50, 64]], a: [['S:green:triangle', "It's a triangle!", 1], ['S:red:heart', "It's a heart!"], ['S:pink:oval', "It's an oval!"]] },
    { lv: 5, q: 'What shape is it?', scene: [['S:orange:diamond', 50, 50, 64]], a: [['S:orange:diamond', "It's a diamond!", 1], ['S:yellow:star', "It's a star!"], ['S:purple:rectangle', "It's a rectangle!"]] },
    { lv: 5, q: 'What shape is it?', scene: [['S:pink:oval', 50, 50, 64]], a: [['S:pink:oval', "It's an oval!", 1], ['S:green:triangle', "It's a triangle!"], ['S:blue:square', "It's a square!"]] },
    { lv: 5, q: 'What shape is it?', scene: [['S:purple:rectangle', 50, 50, 64]], a: [['S:purple:rectangle', "It's a rectangle!", 1], ['S:red:circle', "It's a circle!"], ['S:orange:diamond', "It's a diamond!"]] },
    { lv: 5, q: 'What can you draw?', open: 1, call: 1, scene: [['pencil', 50, 50, 60]], a: [['S:red:heart', 'I can draw a heart!'], ['S:yellow:star', 'I can draw a star!'], ['S:red:circle', 'I can draw a circle!']] },
    { lv: 5, q: 'Can you draw a triangle?', open: 1, call: 1, scene: [['S:green:triangle', 50, 50, 60]], a: [CAN, CANT] },
    /* 6과: 색과 모양 */
    { lv: 6, q: 'Is it a blue square?', scene: [['S:blue:square', 50, 50, 60]], a: [[...ITIS, 1], ISNT] },
    { lv: 6, q: 'Is it a blue square?', scene: [['S:red:square', 50, 50, 60]], a: [ITIS, [...ISNT, 1]] },
    { lv: 6, q: 'Is it a green triangle?', scene: [['S:yellow:triangle', 50, 50, 60]], a: [ITIS, [...ISNT, 1]] },
    { lv: 6, q: 'Is it a pink heart?', scene: [['S:pink:heart', 50, 50, 60]], a: [[...ITIS, 1], ISNT] },
    { lv: 6, q: 'What is it?', scene: [['S:red:square', 50, 50, 60]], a: [['S:red:square', "It's a red square!", 1], ['S:blue:square', "It's a blue square!"], ['S:red:star', "It's a red star!"]] },
    { lv: 6, q: 'What is it?', scene: [['S:yellow:diamond', 50, 50, 60]], a: [['S:yellow:diamond', "It's a yellow diamond!", 1], ['S:purple:triangle', "It's a purple triangle!"], ['S:blue:circle', "It's a blue circle!"]] },
    { lv: 6, q: 'What is it?', scene: [['S:orange:oval', 50, 50, 60]], a: [['S:orange:oval', "It's an orange oval!", 1], ['S:green:square', "It's a green square!"], ['S:pink:heart', "It's a pink heart!"]] },
    { lv: 6, q: 'What is it?', scene: [['S:purple:triangle', 50, 50, 60]], a: [['S:purple:triangle', "It's a purple triangle!", 1], ['S:yellow:diamond', "It's a yellow diamond!"], ['S:red:star', "It's a red star!"]] },
    /* 7과: 얼굴 */
    { lv: 7, q: 'What can you see?', scene: [['eyes', 50, 50, 60]], a: [['eyes', 'I can see my eyes!', 1], ['nose', 'I can see my nose!'], ['HAIR', 'I can see your hair!']] },
    { lv: 7, q: 'What can you see?', scene: [['ear', 50, 50, 60]], a: [['ear', 'I can see my ears!', 1], ['mouth', 'I can see my mouth!'], ['eyes', 'I can see my eyes!']] },
    { lv: 7, q: 'What can you see?', scene: [['nose', 50, 50, 60]], a: [['nose', 'I can see my nose!', 1], ['ear', 'I can see my ears!'], ['mouth', 'I can see my mouth!']] },
    { lv: 7, q: 'What can you see?', scene: [['mouth', 50, 50, 60]], a: [['mouth', 'I can see my mouth!', 1], ['eyes', 'I can see my eyes!'], ['ear', 'I can see my ears!']] },
    { lv: 7, q: 'What can you see?', scene: [['HAIR', 50, 50, 60]], a: [['HAIR', 'I can see your hair!', 1], ['nose', 'I can see my nose!'], ['mouth', 'I can see my mouth!']] },
    { lv: 7, q: 'Where is your nose?', open: 1, call: 1, scene: [['nose', 50, 50, 60]], a: [['waving-hand', 'Here it is!'], ['grinning-face-with-big-eyes', 'On my face!']] },
    { lv: 7, q: 'How many faces can you see?', scene: many(11, 4, 29, 'grinning-face-with-big-eyes', 'slightly-smiling-face', 'star-struck'), a: [['11', 'I can see eleven faces!', 1], ['12', 'I can see twelve faces!'], ['20', 'I can see twenty faces!']] },
    /* 8과: 몸과 로봇 */
    { lv: 8, q: 'What can you see?', scene: [['BOT:head', 50, 50, 86]], a: [['BOT:head', 'I can see the head!', 1], ['BOT:leg', 'I can see the legs!'], ['BOT:hand', 'I can see the hands!']] },
    { lv: 8, q: 'What can you see?', scene: [['BOT:arm', 50, 50, 86]], a: [['BOT:arm', 'I can see the arms!', 1], ['BOT:head', 'I can see the head!'], ['BOT:foot', 'I can see the feet!']] },
    { lv: 8, q: 'What can you see?', scene: [['BOT:hand', 50, 50, 86]], a: [['BOT:hand', 'I can see the hands!', 1], ['BOT:body', 'I can see the body!'], ['BOT:head', 'I can see the head!']] },
    { lv: 8, q: 'What can you see?', scene: [['BOT:foot', 50, 50, 86]], a: [['BOT:foot', 'I can see the feet!', 1], ['BOT:arm', 'I can see the arms!'], ['BOT:head', 'I can see the head!']] },
    { lv: 8, q: 'What can you see?', scene: [['BOT:body', 50, 50, 86]], a: [['BOT:body', 'I can see the body!', 1], ['BOT:foot', 'I can see the feet!'], ['BOT:hand', 'I can see the hands!']] },
    { lv: 8, q: 'What can you see?', scene: [['BOT:leg', 50, 50, 86]], a: [['BOT:leg', 'I can see the legs!', 1], ['BOT:head', 'I can see the head!'], ['BOT:arm', 'I can see the arms!']] },
    { lv: 8, q: 'Can you make a robot?', open: 1, call: 1, scene: [['robot', 50, 50, 60]], a: [CAN, CANT] },
    { lv: 8, q: 'How many fingers do you have?', call: 1, scene: [['raised-hand', 30, 50, 60], ['raised-hand', 70, 50, 60]], a: [['10', 'I have ten fingers!', 1], ['12', 'I have twelve fingers!'], ['20', 'I have twenty fingers!']] },
    { lv: 8, q: 'How many toes do you have?', call: 1, scene: [['foot', 30, 50, 60], ['foot', 70, 50, 60]], a: [['10', 'I have ten toes!', 1], ['11', 'I have eleven toes!'], ['20', 'I have twenty toes!']] },
  ] },
  // 교재 파닉스의 단원별 알파벳. 문장과 그림은 직접 만든 것
  { id: 'abc', hero: 'rocket', ko: '알파벳 소리', units: ['A B C D', 'E F G H', 'I J K', 'L M N', 'O P Q', 'R S T', 'U V W', 'X Y Z'], qs: [
    /* 1과: A B C D */
    { lv: 1, q: 'What word starts with A?', call: 1, scene: [['A', 50, 50, 70]], a: [['ant', 'Ant!', 1], ['open-book', 'Book!'], ['teacup-without-handle', 'Cup!']] },
    { lv: 1, q: 'What word starts with B?', call: 1, scene: [['B', 50, 50, 70]], a: [['open-book', 'Book!', 1], ['duck', 'Duck!'], ['red-apple', 'Apple!']] },
    { lv: 1, q: 'What word starts with C?', call: 1, scene: [['C', 50, 50, 70]], a: [['carrot', 'Carrot!', 1], ['dog-face', 'Dog!'], ['ant', 'Ant!']] },
    { lv: 1, q: 'What word starts with D?', call: 1, scene: [['D', 50, 50, 70]], a: [['duck', 'Duck!', 1], ['cat-face', 'Cat!'], ['red-apple', 'Apple!']] },
    { lv: 1, q: 'What is it?', scene: [['crocodile', 50, 50, 60]], a: [['crocodile', "It's an alligator!", 1], ['ant', "It's an ant!"], ['duck', "It's a duck!"]] },
    { lv: 1, q: 'Can you see a cat?', scene: [['cat-face', 32, 52, 50], ['drum', 72, 46, 40]], a: [[...CAN, 1], CANT] },
    { lv: 1, q: 'Do you like carrots?', open: 1, call: 1, scene: [['carrot', 50, 50, 60]], a: [YES, NO] },
    /* 2과: E F G H */
    { lv: 2, q: 'What word starts with E?', call: 1, scene: [['E', 50, 50, 70]], a: [['elephant', 'Elephant!', 1], ['fish', 'Fish!'], ['goat', 'Goat!']] },
    { lv: 2, q: 'What word starts with F?', call: 1, scene: [['F', 50, 50, 70]], a: [['frog', 'Frog!', 1], ['horse', 'Horse!'], ['egg', 'Egg!']] },
    { lv: 2, q: 'What word starts with G?', call: 1, scene: [['G', 50, 50, 70]], a: [['goat', 'Goat!', 1], ['elephant', 'Elephant!'], ['top-hat', 'Hat!']] },
    { lv: 2, q: 'What word starts with H?', call: 1, scene: [['H', 50, 50, 70]], a: [['horse', 'Horse!', 1], ['gorilla', 'Gorilla!'], ['fish', 'Fish!']] },
    { lv: 2, q: 'What is it?', scene: [['hippopotamus', 50, 50, 60]], a: [['hippopotamus', "It's a hippo!", 1], ['elephant', "It's an elephant!"], ['frog', "It's a frog!"]] },
    { lv: 2, q: 'Can you see a gorilla?', scene: [['horse', 32, 52, 50], ['sun', 72, 46, 40]], a: [CAN, [...CANT, 1]] },
    { lv: 2, q: 'Do you like elephants?', open: 1, call: 1, scene: [['elephant', 50, 50, 60]], a: [YES, NO] },
    /* 3과: I J K */
    { lv: 3, q: 'What word starts with I?', call: 1, scene: [['I', 50, 50, 70]], a: [['IGLOO', 'Igloo!', 1], ['old-key', 'Key!'], ['airplane', 'Jet!']] },
    { lv: 3, q: 'What word starts with J?', call: 1, scene: [['J', 50, 50, 70]], a: [['airplane', 'Jet!', 1], ['ice', 'Ice!'], ['kangaroo', 'Kangaroo!']] },
    { lv: 3, q: 'What word starts with K?', call: 1, scene: [['K', 50, 50, 70]], a: [['kangaroo', 'Kangaroo!', 1], ['coat', 'Jacket!'], ['ice', 'Ice!']] },
    { lv: 3, q: 'What is it?', scene: [['person-with-crown', 50, 50, 60]], a: [['person-with-crown', "It's a king!", 1], ['airplane', "It's a jet!"], ['kangaroo', "It's a kangaroo!"]] },
    { lv: 3, q: 'What is it?', scene: [['IGLOO', 50, 50, 60]], a: [['IGLOO', "It's an igloo!", 1], ['old-key', "It's a key!"], ['coat', "It's a jacket!"]] },
    { lv: 3, q: 'Can you see a key?', scene: [['old-key', 32, 52, 50], ['coat', 72, 46, 40]], a: [[...CAN, 1], CANT] },
    { lv: 3, q: 'Do you like jelly?', open: 1, call: 1, scene: [['custard', 50, 50, 60]], a: [YES, NO] },
    /* 4과: L M N */
    { lv: 4, q: 'What word starts with L?', call: 1, scene: [['L', 50, 50, 70]], a: [['lemon', 'Lemon!', 1], ['world-map', 'Map!'], ['peanuts', 'Nut!']] },
    { lv: 4, q: 'What word starts with M?', call: 1, scene: [['M', 50, 50, 70]], a: [['melon', 'Melon!', 1], ['lion', 'Lion!'], ['notebook', 'Notebook!']] },
    { lv: 4, q: 'What word starts with N?', call: 1, scene: [['N', 50, 50, 70]], a: [['notebook', 'Notebook!', 1], ['mouth', 'Mouth!'], ['lemon', 'Lemon!']] },
    { lv: 4, q: 'What is it?', scene: [['lion', 50, 50, 60]], a: [['lion', "It's a lion!", 1], ['melon', "It's a melon!"], ['world-map', "It's a map!"]] },
    { lv: 4, q: 'What is it?', scene: [['lemon', 50, 50, 60]], a: [['lemon', "It's a lemon!", 1], ['notebook', "It's a notebook!"], ['lion', "It's a lion!"]] },
    { lv: 4, q: 'Can you see a map?', scene: [['world-map', 32, 52, 50], ['melon', 72, 46, 40]], a: [[...CAN, 1], CANT] },
    { lv: 4, q: 'Do you like lemons?', open: 1, call: 1, scene: [['lemon', 50, 50, 60]], a: [YES, NO] },
    /* 5과: O P Q */
    { lv: 5, q: 'What word starts with O?', call: 1, scene: [['O', 50, 50, 70]], a: [['octopus', 'Octopus!', 1], ['pig', 'Pig!'], ['princess', 'Queen!']] },
    { lv: 5, q: 'What word starts with P?', call: 1, scene: [['P', 50, 50, 70]], a: [['panda', 'Panda!', 1], ['tangerine', 'Orange!'], ['red-question-mark', 'Question!']] },
    { lv: 5, q: 'What word starts with Q?', call: 1, scene: [['Q', 50, 50, 70]], a: [['princess', 'Queen!', 1], ['octopus', 'Octopus!'], ['pencil', 'Pencil!']] },
    { lv: 5, q: 'What is it?', scene: [['octopus', 50, 50, 60]], a: [['octopus', "It's an octopus!", 1], ['panda', "It's a panda!"], ['ox', "It's an ox!"]] },
    { lv: 5, q: 'What is it?', scene: [['pig', 50, 50, 60]], a: [['pig', "It's a pig!", 1], ['princess', "It's a queen!"], ['octopus', "It's an octopus!"]] },
    { lv: 5, q: 'Can you see a panda?', scene: [['panda', 32, 52, 50], ['pig', 72, 46, 40]], a: [[...CAN, 1], CANT] },
    { lv: 5, q: 'Do you have a question?', open: 1, call: 1, scene: [['red-question-mark', 50, 50, 60]], a: [YES, NO] },
    /* 6과: R S T */
    { lv: 6, q: 'What word starts with R?', call: 1, scene: [['R', 50, 50, 70]], a: [['rabbit', 'Rabbit!', 1], ['sun', 'Sun!'], ['tent', 'Tent!']] },
    { lv: 6, q: 'What word starts with S?', call: 1, scene: [['S', 50, 50, 70]], a: [['running-shoe', 'Shoe!', 1], ['tiger', 'Tiger!'], ['rose', 'Rose!']] },
    { lv: 6, q: 'What word starts with T?', call: 1, scene: [['T', 50, 50, 70]], a: [['tiger', 'Tiger!', 1], ['robot', 'Robot!'], ['soap', 'Soap!']] },
    { lv: 6, q: 'What is it?', scene: [['tent', 50, 50, 60]], a: [['tent', "It's a tent!", 1], ['running-shoe', "It's a shoe!"], ['rabbit', "It's a rabbit!"]] },
    { lv: 6, q: 'What is it?', scene: [['rose', 50, 50, 60]], a: [['rose', "It's a rose!", 1], ['delivery-truck', "It's a truck!"], ['tiger', "It's a tiger!"]] },
    { lv: 6, q: 'Can you see a rabbit?', scene: [['delivery-truck', 32, 52, 50], ['sun', 72, 46, 40]], a: [CAN, [...CANT, 1]] },
    { lv: 6, q: 'Do you like trucks?', open: 1, call: 1, scene: [['delivery-truck', 50, 50, 60]], a: [YES, NO] },
    /* 7과: U V W */
    { lv: 7, q: 'What word starts with U?', call: 1, scene: [['U', 50, 50, 70]], a: [['umbrella', 'Umbrella!', 1], ['violin', 'Violin!'], ['window', 'Window!']] },
    { lv: 7, q: 'What word starts with V?', call: 1, scene: [['V', 50, 50, 70]], a: [['violin', 'Violin!', 1], ['watch', 'Watch!'], ['umbrella', 'Umbrella!']] },
    { lv: 7, q: 'What word starts with W?', call: 1, scene: [['W', 50, 50, 70]], a: [['window', 'Window!', 1], ['safety-vest', 'Vest!'], ['umbrella', 'Umbrella!']] },
    { lv: 7, q: 'What is it?', scene: [['umbrella', 50, 50, 60]], a: [['umbrella', "It's an umbrella!", 1], ['watch', "It's a watch!"], ['violin', "It's a violin!"]] },
    { lv: 7, q: 'What is it?', scene: [['watch', 50, 50, 60]], a: [['watch', "It's a watch!", 1], ['window', "It's a window!"], ['safety-vest', "It's a vest!"]] },
    { lv: 7, q: 'Can you see a window?', scene: [['window', 32, 52, 50], ['violin', 72, 46, 40]], a: [[...CAN, 1], CANT] },
    { lv: 7, q: 'Do you want water?', open: 1, call: 1, scene: [['droplet', 50, 50, 60]], a: [YES, NO] },
    /* 8과: X Y Z */
    { lv: 8, q: 'What word ends with X?', call: 1, scene: [['X', 50, 50, 70]], a: [['fox', 'Fox!', 1], ['zebra', 'Zebra!'], ['sailboat', 'Yacht!']] },
    { lv: 8, q: 'What word starts with Y?', call: 1, scene: [['Y', 50, 50, 70]], a: [['yo-yo', 'Yo-yo!', 1], ['package', 'Box!'], ['zebra', 'Zebra!']] },
    { lv: 8, q: 'What word starts with Z?', call: 1, scene: [['Z', 50, 50, 70]], a: [['zebra', 'Zebra!', 1], ['fox', 'Fox!'], ['yo-yo', 'Yo-yo!']] },
    { lv: 8, q: 'What is it?', scene: [['package', 50, 50, 60]], a: [['package', "It's a box!", 1], ['fox', "It's a fox!"], ['sailboat', "It's a yacht!"]] },
    { lv: 8, q: 'What is it?', scene: [['zebra', 50, 50, 60]], a: [['zebra', "It's a zebra!", 1], ['yo-yo', "It's a yo-yo!"], ['package', "It's a box!"]] },
    { lv: 8, q: 'Can you see a fox?', scene: [['fox', 32, 52, 50], ['package', 72, 46, 40]], a: [[...CAN, 1], CANT] },
    { lv: 8, q: 'Do you want to go to the zoo?', open: 1, call: 1, scene: [['ZOO', 50, 50, 60]], a: [YES, NO] },
  ] },
];
/* 화상영어 놀이의 꼬리 질문. 열쇠는 call: 1인 질문의 문장이다.
   on: 이 말이 들리면 이 갈래로 간다 / say: 선생님이 받아 주는 말 / q: 이어서 묻는 질문 / pic: 옆에 뜨는 그림 / a: 예시 답 / then: 한 번 더 이어질 때
   마지막 갈래에는 on이 없다. 못 알아들었을 때 가는 길이라 어떤 대답 뒤에 와도 말이 되어야 한다 */
const YEP = ['Yes!', 'Yes, I do!', 'Yes, I can!', 'Yeah!'], NOPE = ['No!', "No, I don't!", "No, I can't!"];
const ASK = { // 여러 곳에서 같이 쓰는 꼬리 질문
  pizza: { q: 'What pizza do you like?', pic: 'pizza', a: [['cheese-wedge', 'I like cheese pizza!'], ['potato', 'I like potato pizza!']] },
  ice: { q: 'What ice cream do you want?', pic: 'soft-ice-cream', a: [['chocolate-bar', 'Chocolate, please!'], ['strawberry', 'Strawberry, please!']],
    then: [{ say: 'Here you are!', q: 'What do you say?', pic: 'ice-cream', a: [['red-heart', 'Thank you!']] }] },
  eat: { q: 'What do you want to eat?', pic: 'fork-and-knife-with-plate', a: [['pizza', 'I want pizza!'], ['poultry-leg', 'I want chicken!']] },
  dino: { q: 'What dinosaur do you like?', pic: 't-rex', a: [['t-rex', 'I like T-Rex!'], ['sauropod', 'I like big dinosaurs!']] },
  animal: { q: 'What animal do you like?', pic: 'paw-prints', a: [['lion', 'I like lions!'], ['dog-face', 'I like dogs!']] },
  robot: { q: 'What can your robot do?', pic: 'robot', a: [['airplane', 'It can fly!'], ['flexed-biceps', 'It can fight!'], ['automobile', 'It can be a car!']] },
  who: { q: 'Who do you play with?', pic: 'soccer-ball', a: [['man', 'With Daddy!'], ['woman', 'With Mommy!'], ['boy', 'With my friend!']] },
  did: { q: 'What did you do today?', pic: 'sun', a: [['soccer-ball', 'I played!'], ['school', 'I went to school!']] },
  okay: { q: 'Are you okay?', pic: 'adhesive-bandage', a: [['ok-hand', "I'm okay!"], ['thumbs-down', "No, I'm not!"]] },
  zoo: { q: 'Where can you see it?', pic: 'ZOO', a: [['ZOO', 'At the zoo!'], ['open-book', 'In a book!']] },
  pet: { q: 'Do you have a pet?', pic: 'paw-prints', a: [YES, NO] },
};
const COLORS = [
  { on: ['Red!', 'I like red!'], say: 'Red! Cool!', q: 'What is red?', pic: 'red-circle', a: [['red-apple', 'An apple is red!'], ['fire-engine', 'A fire truck is red!']] },
  { on: ['Blue!', 'I like blue!'], say: 'Blue! Nice!', q: 'What is blue?', pic: 'blue-circle', a: [['cloud', 'The sky is blue!'], ['whale', 'A whale is blue!']] },
  { on: ['Green!', 'I like green!'], say: 'Green! Nice!', q: 'What is green?', pic: 'green-circle', a: [['frog', 'A frog is green!'], ['herb', 'The grass is green!']] },
  { on: ['Yellow!', 'I like yellow!'], say: 'Yellow! So bright!', q: 'What is yellow?', pic: 'yellow-circle', a: [['banana', 'A banana is yellow!'], ['sun', 'The sun is yellow!']] },
  { say: "That's a nice color!", q: 'What color is your bag?', pic: 'backpack', a: [['blue-circle', "It's blue!"], ['red-circle', "It's red!"]] },
];
const FOLLOW = {
  'How are you?': [
    { on: ["I'm happy!", 'I am happy!', 'Happy!', "I'm good!", "I'm great!"], say: "You're happy! Great!", q: 'Why are you happy?', pic: 'grinning-face-with-big-eyes', a: [['star-struck', "Because it's fun!"], ['birthday-cake', "Because it's my birthday!"]] },
    { on: ["I'm sleepy!", 'I am sleepy!', 'Sleepy!', "I'm tired!"], say: "Oh, you're sleepy!", q: 'When do you go to bed?', pic: 'sleeping-face', a: [['crescent-moon', 'At nine!'], ['night-with-stars', 'At night!']] },
    { on: ["I'm hungry!", 'I am hungry!', 'Hungry!'], say: "Oh, you're hungry!", ...ASK.eat },
    { on: ["I'm sad!", 'I am sad!', 'Sad!', 'I am angry!', 'Angry!', "I'm sick!"], say: 'Oh no!', ...ASK.okay },
    { say: 'Thank you!', ...ASK.did },
  ],
  'Do you like pizza?': [{ on: YEP, say: 'Me too! Yummy!', ...ASK.pizza }, { on: NOPE, say: "That's okay!", ...ASK.eat }, { say: 'I see!', ...ASK.eat }],
  'Do you like poop pizza?': [
    { on: YEP, say: 'Oh no! Yucky!', q: 'Is it yummy?', pic: 'pile-of-poo', a: [ITIS, ISNT] },
    { on: NOPE, say: 'Ha ha! Me neither!', ...ASK.pizza }, { say: 'Ha ha! So funny!', ...ASK.pizza }],
  'Do you have a dinosaur?': [
    { on: YEP, say: 'Wow! So cool!', q: 'Is it big?', pic: 't-rex', a: [ITIS, ISNT] },
    { on: NOPE, say: 'Oh, I see!', q: 'Do you want a dinosaur?', pic: 't-rex', a: [YES, NO] }, { say: 'Dinosaurs are cool!', ...ASK.dino }],
  'Do you want ice cream?': [{ on: YEP, say: 'Yummy!', ...ASK.ice }, { on: NOPE, say: 'Okay!', ...ASK.eat }, { say: 'I see!', ...ASK.eat }],
  'Do you like dinosaurs?': [{ on: YEP, say: 'Me too! So cool!', ...ASK.dino }, { on: NOPE, say: "That's okay!", ...ASK.animal }, { say: 'I see!', ...ASK.animal }],
  'Do you have a sister?': [
    { on: YEP, say: 'How nice!', q: 'How old is she?', pic: 'girl', a: [['birthday-cake', 'She is four!'], ['girl', 'She is ten!']] },
    { on: NOPE, say: 'Oh, I see!', ...ASK.pet }, { say: 'I see!', ...ASK.who }],
  'Do you have a brother?': [
    { on: YEP, say: 'How nice!', q: 'How old is he?', pic: 'boy', a: [['birthday-cake', 'He is four!'], ['boy', 'He is ten!']] },
    { on: NOPE, say: 'Oh, I see!', ...ASK.pet }, { say: 'I see!', ...ASK.who }],
  'Can you swim?': [
    { on: YEP, say: 'Wow! Great!', q: 'Where do you swim?', pic: 'water-wave', a: [['droplet', 'In the pool!'], ['water-wave', 'In the sea!']] },
    { on: NOPE, say: "That's okay!", q: 'Can you run?', pic: 'running-shoe', a: [CAN, CANT] }, { say: 'I see!', q: 'Can you run?', pic: 'running-shoe', a: [CAN, CANT] }],
  'Do you want pizza or ice cream?': [{ on: ['Pizza!', 'Pizza, please!', 'I want pizza!'], say: 'Pizza! Yummy!', ...ASK.pizza }, { on: ['Ice cream!', 'Ice cream, please!', 'I want ice cream!'], say: 'Ice cream! Yummy!', ...ASK.ice }, { say: 'Yummy!', ...ASK.eat }],
  'Do you like cats or dogs?': [
    { on: ['Cats!', 'Cat!', 'I like cats!'], say: 'Cats are so cute!', q: 'Do you have a cat?', pic: 'cat-face', a: [YES, NO] },
    { on: ['Dogs!', 'Dog!', 'I like dogs!'], say: 'Dogs are so cute!', q: 'Do you have a dog?', pic: 'dog-face', a: [YES, NO] }, { say: 'So cute!', ...ASK.pet }],
  'What is your favorite color?': COLORS, 'What color do you like?': COLORS,
  'What is your favorite animal?': [
    { on: ['Lion!', 'I like lions!'], say: 'Lions are strong!', ...ASK.zoo }, { on: ['Tiger!', 'I like tigers!'], say: 'Tigers are strong!', ...ASK.zoo },
    { on: ['Dinosaur!', 'I like dinosaurs!'], say: 'Dinosaurs are cool!', ...ASK.dino }, { say: 'I like it too!', ...ASK.zoo }],
  'What is your favorite food?': [
    { on: ['Pizza!', 'I like pizza!'], say: 'Pizza! Yummy!', ...ASK.pizza },
    { on: ['Chicken!', 'I like chicken!'], say: 'Chicken! Yummy!', q: 'Who do you eat with?', pic: 'poultry-leg', a: [['woman', 'With Mommy!'], ['man', 'With Daddy!']] },
    { on: ['Noodles!', 'I like noodles!'], say: 'Noodles! Yummy!', q: 'Are they hot?', pic: 'steaming-bowl', a: [['thumbs-up', 'Yes, they are!'], ['thumbs-down', "No, they aren't!"]] },
    { say: 'Yummy!', q: 'Who do you eat with?', pic: 'fork-and-knife-with-plate', a: [['woman', 'With Mommy!'], ['man', 'With Daddy!']] }],
  'What is your favorite toy?': [
    { on: ['Robot!', 'I like robots!'], say: 'Robots are cool!', ...ASK.robot },
    { on: ['Train!', 'I like trains!'], say: 'Trains are cool!', q: 'Is it fast?', pic: 'locomotive', a: [ITIS, ISNT] },
    { on: ['Teddy bear!', 'I like teddy bears!'], say: 'So cute!', q: 'Is it big?', pic: 'teddy-bear', a: [ITIS, ISNT] }, { say: 'So fun!', ...ASK.who }],
  'Do you have a robot?': [{ on: YEP, say: 'Wow! So cool!', ...ASK.robot }, { on: NOPE, say: 'Oh, I see!', q: 'Do you want a robot?', pic: 'robot', a: [YES, NO] }, { say: 'Robots are cool!', ...ASK.who }],
  'How was your day?': [{ on: ['Good!', 'It was good!', 'Fun!', 'It was fun!'], say: 'Great!', ...ASK.did }, { on: ['Bad!', 'It was bad!'], say: 'Oh no!', ...ASK.okay }, { say: 'I see!', ...ASK.did }],
  'What did you do yesterday?': [
    { on: ['I played!', 'Play!'], say: 'How fun!', q: 'Who did you play with?', pic: 'soccer-ball', a: [['man', 'With Daddy!'], ['boy', 'With my friend!']] },
    { on: ['I ate pizza!', 'Pizza!'], say: 'Pizza! Yummy!', ...ASK.pizza }, { on: ['I slept!', 'Sleep!'], say: 'Good!', q: 'When do you go to bed?', pic: 'sleeping-face', a: [['crescent-moon', 'At nine!'], ['night-with-stars', 'At night!']] },
    { say: 'I see!', q: 'Was it fun?', pic: 'star-struck', a: [['thumbs-up', 'Yes, it was!'], ['thumbs-down', "No, it wasn't!"]] }],
  'When do you play?': [{ say: 'So fun!', ...ASK.who }],
  'Why do you like dinosaurs?': [{ say: 'Me too! So cool!', ...ASK.dino }],
};
const allAsks = o => o.flatMap(f => [f, ...allAsks(f.then || [])]); // 꼬리 질문을 모두 펼친다
const PRAISE = ['Great!', 'Awesome!', 'Good job!', 'Wow!'];
const TEACHER = [...PRAISE, 'Your turn!', 'Listen again.', "That's okay!", "Hello! Let's talk!", 'You can say,', 'Bye bye! See you!'];
const HERO_LINES = ['Transform!', 'Mission complete!', "Let's go!"];
const KID = ['Again, please!', "I don't know!", ...Object.values(AGE_WORDS).map(w => `I'm ${w}!`)];
const PRIZES = ['trophy', 'gem-stone', 'rocket', 'sports-medal', 'lollipop', 'teddy-bear', 'unicorn', 'lion', 'octopus', 'helicopter', 'locomotive', 'flying-saucer', 'dolphin', 'kite', 'doughnut', 'ringed-planet',
  'crown', 'guitar', 'butterfly', 'whale', 'sailboat', 'racing-car', 'police-car', 'fire-engine', 'motorcycle', 'crystal-ball', 'snowman', 'cupcake', 'strawberry', 'owl', 'shark', 'dragon-face', 'castle', 'drum', 'yo-yo', 'glowing-star'];

/* 로봇 꾸미기 상점. 줄마다 [이름표, 한글, 영어(음성으로 읽어 준다), 상 개수]. 3D 모양은 tools/3d/src/gear.js에 같은 이름표로 있다 */
const SHOP = {
  wing: ['날개', [
    ['jet', '제트 날개', 'Jet wings', 5],
    ['pack', '로켓 가방', 'Rocket pack', 7],
    ['fly', '나비 날개', 'Butterfly wings', 8],
    ['angel', '천사 날개', 'Angel wings', 10],
    ['fire', '불새 날개', 'Fire wings', 12],
    ['ice', '얼음 날개', 'Ice wings', 12],
    ['heli', '헬리콥터 날개', 'Helicopter blades', 14],
    ['drag', '용 날개', 'Dragon wings', 15],
  ]],
  arm: ['무기', [
    ['sword', '번개 검', 'Thunder sword', 5],
    ['pencil', '왕 연필', 'Giant pencil', 6],
    ['pop', '막대사탕 방망이', 'Lollipop bat', 6],
    ['fish', '참치 검', 'Fish sword', 7],
    ['axe', '전투 도끼', 'Battle axe', 8],
    ['trident', '바다 삼지창', 'Sea trident', 9],
    ['hammer', '천둥 망치', 'Thunder hammer', 10],
    ['minigun', '빙글 물총', 'Water blaster', 11],
    ['drill', '뱅글뱅글 드릴', 'Super drill', 12],
    ['gun', '쌍둥이 대포', 'Twin cannons', 15],
  ]],
  off: ['방패', [
    ['hex', '번개 방패', 'Thunder shield', 6],
    ['starsh', '별 방패', 'Star shield', 6],
    ['bubble', '무지개 방패', 'Rainbow shield', 8],
    ['lionsh', '사자 방패', 'Lion shield', 9],
    ['saw', '회전 톱날', 'Spinning saw', 11],
  ]],
  head: ['모자', [
    ['phone', '헤드폰', 'Headphones', 4],
    ['shades', '멋쟁이 안경', 'Cool sunglasses', 4],
    ['horns', '황소 뿔', 'Bull horns', 5],
    ['prop', '프로펠러 모자', 'Propeller hat', 5],
    ['halo', '천사 고리', 'Angel ring', 5],
    ['pirate', '해적 모자', 'Pirate hat', 6],
    ['wizard', '마법사 모자', 'Magic hat', 7],
    ['uni', '유니콘 뿔', 'Unicorn horn', 7],
    ['crown', '왕관', 'Golden crown', 8],
  ]],
  pet: ['친구', [
    ['chick', '병아리 로봇', 'Robot chick', 5],
    ['drone', '꼬마 드론', 'Baby drone', 6],
    ['fairy', '별 요정', 'Star fairy', 7],
    ['kitty', '로봇 고양이', 'Robot cat', 8],
    ['dog', '로봇 강아지', 'Robot puppy', 8],
    ['ufo', '아기 외계인', 'Little alien', 9],
  ]],
  color: ['색깔', [
    ['candy', '솜사탕', 'Cotton candy', 7],
    ['army', '정글 군인', 'Jungle green', 7],
    ['ocean', '바다', 'Deep ocean', 7],
    ['blackgold', '블랙 골드', 'Black and gold', 8],
    ['neon', '네온 퍼플', 'Neon purple', 9],
    ['lava', '용암', 'Hot lava', 10],
    ['silver', '거울 은색', 'Shiny silver', 16],
    ['gold', '번쩍 황금', 'Shiny gold', 20],
    ['rainbow', '무지개 변신색', 'Rainbow', 25],
  ]],
  bg: ['무대', [
    ['space', '우주', 'Outer space', 8],
    ['sea', '바닷속', 'Under the sea', 8],
    ['volcano', '화산', 'Volcano', 9],
    ['candyland', '사탕 나라', 'Candy land', 9],
    ['jungle', '공룡 정글', 'Dino jungle', 9],
    ['city', '밤 도시', 'Night city', 10],
  ]],
  fx: ['반짝이', [
    ['stars', '별가루', 'Star dust', 5],
    ['snow', '눈송이', 'Snow', 6],
    ['love', '하트빔', 'Pink hearts', 6],
    ['flame', '불꽃', 'Fire', 8],
    ['bolt', '번개', 'Lightning', 9],
    ['bow', '무지개 고리', 'Rainbow ring', 10],
  ]],
};
