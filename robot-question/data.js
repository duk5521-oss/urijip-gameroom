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
    { q: 'How many dinosaurs?', scene: [['t-rex', 22, 56, 38], ['sauropod', 52, 46, 40], ['t-rex', 80, 58, 36]], a: [['3', 'Three!', 1], ['2', 'Two!'], ['5', 'Five!']] },
    { q: 'How is the weather?', call: 1, scene: [['sun', 50, 48, 64]], a: [['sun', "It's sunny!", 1], ['umbrella-with-rain-drops', "It's rainy!"], ['t-rex', 'The dinosaur!']] },
    { q: 'Where did you see the gorilla?', must: 1, call: 1, intro: 'Look! Yesterday, you saw a gorilla at the zoo!', scene: [['ZOO', 50, 40, 90], ['gorilla', 50, 66, 42]], a: [['ZOO', 'At the zoo!', 1], ['YESTERDAY', 'Yesterday!'], ['gorilla', "It's a gorilla!"]] },
    { q: 'When did you see the gorilla?', call: 1, intro: 'Look! Yesterday, you saw a gorilla at the zoo!', scene: [['ZOO', 50, 40, 90], ['gorilla', 50, 66, 42]], a: [['YESTERDAY', 'Yesterday!', 1], ['ZOO', 'At the zoo!'], ['gorilla', "It's a gorilla!"]] },
    /* 2단계 */
    { lv: 2, q: 'When do you see the moon?', call: 1, scene: [['crescent-moon', 50, 50, 58]], a: [['night-with-stars', 'At night!', 1], ['crescent-moon', 'Moon!'], ['package', 'In the box!']] },
    { lv: 2, q: 'When do you brush your teeth?', call: 1, scene: [['toothbrush', 50, 50, 58]], a: [['sunrise', 'In the morning!', 1], ['crescent-moon', 'At night!', 1], ['bear', 'The bear!']] },
    { lv: 2, q: 'Why is the bear sleeping?', scene: [['bear', 46, 56, 58], ['zzz', 78, 24, 28]], a: [['yawning-face', "Because it's tired!", 1], ['bear', 'The bear!'], ['bed', 'In my bed!']] },
    { lv: 2, q: 'How many apples?', scene: [['red-apple', 32, 52, 42], ['red-apple', 68, 52, 42]], a: [['2', 'Two!', 1], ['3', 'Three!'], ['5', 'Five!']] },
    { lv: 2, q: 'How is the weather?', scene: [['cloud-with-rain', 50, 48, 68]], a: [['umbrella-with-rain-drops', "It's rainy!", 1], ['sun', "It's sunny!"], ['bear', 'The bear!']] },
    { lv: 2, q: 'How is the pizza?', call: 1, scene: [['pizza', 50, 50, 60]], a: [['face-savoring-food', "It's yummy!", 1], ['fire', "It's hot!", 1], ['crescent-moon', 'At night!']] },
    /* 3단계 */
    { lv: 3, q: 'When is Christmas?', call: 1, scene: [['christmas-tree', 50, 50, 72]], a: [['snowflake', 'In winter!', 1], ['beach-with-umbrella', 'In summer!'], ['santa-claus', "It's Santa!"]] },
    { lv: 3, q: 'Why are you happy?', open: 1, call: 1, scene: [['grinning-face-with-big-eyes', 50, 50, 58]], a: [['birthday-cake', "Because it's my birthday!"], ['star-struck', "Because it's fun!"]] },
    { lv: 3, q: 'Why is the boy wet?', scene: [['cloud-with-rain', 50, 26, 46], ['boy', 50, 70, 46]], a: [['umbrella-with-rain-drops', "Because it's rainy!", 1], ['boy', 'The boy!'], ['crescent-moon', 'At night!']] },
    { lv: 3, q: 'How do you feel?', open: 1, call: 1, scene: [['red-heart', 50, 50, 54]], a: [['grinning-face-with-big-eyes', 'I feel good!'], ['crying-face', 'I feel sad!'], ['sleeping-face', 'I feel sleepy!']] },
    { lv: 3, q: 'How many cats?', scene: [['cat-face', 16, 34, 32], ['cat-face', 50, 30, 32], ['cat-face', 84, 34, 32], ['cat-face', 32, 72, 32], ['cat-face', 68, 72, 32]], a: [['5', 'Five!', 1], ['3', 'Three!'], ['2', 'Two!']] },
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
];
const PRAISE = ['Great!', 'Awesome!', 'Good job!', 'Wow!'];
const TEACHER = [...PRAISE, 'Your turn!', 'Listen again.', "That's okay!", "Hello! Let's talk!", 'You can say,', 'Bye bye! See you!'];
const HERO_LINES = ['Transform!', 'Mission complete!', "Let's go!"];
const KID = ['Again, please!', "I don't know!", ...Object.values(AGE_WORDS).map(w => `I'm ${w}!`)];
const PRIZES = ['trophy', 'gem-stone', 'rocket', 'sports-medal', 'lollipop', 'teddy-bear', 'unicorn', 'lion', 'octopus', 'helicopter', 'locomotive', 'flying-saucer', 'dolphin', 'kite', 'doughnut', 'ringed-planet',
  'crown', 'guitar', 'butterfly', 'whale', 'sailboat', 'racing-car', 'police-car', 'fire-engine', 'motorcycle', 'crystal-ball', 'snowman', 'cupcake', 'strawberry', 'owl', 'shark', 'dragon-face', 'castle', 'drum', 'yo-yo', 'glowing-star'];
