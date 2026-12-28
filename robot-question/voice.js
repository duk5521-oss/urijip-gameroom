// voice.mp3 안에서 각 문장의 [시작 초, 길이 초]. t 선생님, s 천천히, h 로봇, k 답 문장
const VOICE = {
"t:Great!": [
0.0,
0.748
],
"t:Awesome!": [
0.998,
0.751
],
"t:Good job!": [
2.0,
0.918
],
"t:Wow!": [
3.167,
0.597
],
"t:Your turn!": [
4.014,
0.877
],
"t:Listen again.": [
5.142,
0.984
],
"t:That's okay!": [
6.376,
0.935
],
"t:Hello! Let's talk!": [
7.561,
1.33
],
"t:You can say,": [
9.141,
0.905
],
"t:Bye bye! See you!": [
10.295,
1.3
],
"t:How are you?": [
11.845,
0.872
],
"t:How old are you?": [
12.967,
1.137
],
"t:Do you like pizza?": [
14.354,
1.191
],
"t:Do you like poop pizza?": [
15.795,
1.427
],
"t:Do you have a dinosaur?": [
17.473,
1.39
],
"t:Do you want ice cream?": [
19.112,
1.38
],
"t:Do you see a tiger?": [
20.743,
1.162
],
"t:Do you see a robot?": [
22.154,
1.281
],
"t:Do you know this animal?": [
23.686,
1.28
],
"t:What is it?": [
25.216,
0.825
],
"t:Where is the dinosaur?": [
26.291,
1.434
],
"t:Where is the gorilla?": [
27.975,
1.195
],
"t:Who is eating pizza?": [
29.42,
1.364
],
"t:What is the tiger eating?": [
31.034,
1.454
],
"t:What color is the car?": [
32.737,
1.386
],
"t:What word starts with A?": [
34.374,
1.438
],
"t:What word starts with B?": [
36.061,
1.507
],
"t:Who is the king in your house?": [
37.818,
1.567
],
"t:When do you sleep?": [
39.635,
1.085
],
"t:When do you eat breakfast?": [
40.97,
1.395
],
"t:Why is the dinosaur happy?": [
42.615,
1.683
],
"t:Why do you like robots?": [
44.549,
1.469
],
"t:How do you go to school?": [
46.267,
1.316
],
"t:How many dinosaurs?": [
47.834,
1.411
],
"t:How is the weather?": [
49.495,
1.051
],
"t:Where did you see the gorilla?": [
50.796,
1.477
],
"t:Look! Yesterday, you saw a gorilla at the zoo!": [
52.523,
2.914
],
"t:When did you see the gorilla?": [
55.687,
1.504
],
"s:How are you?": [
57.44,
1.191
],
"s:How old are you?": [
58.881,
1.611
],
"s:Do you like pizza?": [
60.743,
1.692
],
"s:Do you like poop pizza?": [
62.684,
2.064
],
"s:Do you have a dinosaur?": [
64.999,
1.912
],
"s:Do you want ice cream?": [
67.16,
1.817
],
"s:Do you see a tiger?": [
69.228,
1.64
],
"s:Do you see a robot?": [
71.118,
1.754
],
"s:Do you know this animal?": [
73.123,
1.8
],
"s:What is it?": [
75.173,
1.161
],
"s:Where is the dinosaur?": [
76.584,
1.931
],
"s:Where is the gorilla?": [
78.765,
1.682
],
"s:Who is eating pizza?": [
80.697,
1.968
],
"s:What is the tiger eating?": [
82.915,
2.019
],
"s:What color is the car?": [
85.184,
1.918
],
"s:What word starts with A?": [
87.352,
2.038
],
"s:What word starts with B?": [
89.64,
2.144
],
"s:Who is the king in your house?": [
92.034,
2.119
],
"s:When do you sleep?": [
94.403,
1.413
],
"s:When do you eat breakfast?": [
96.066,
1.868
],
"s:Why is the dinosaur happy?": [
98.184,
2.367
],
"s:Why do you like robots?": [
100.801,
1.907
],
"s:How do you go to school?": [
102.958,
1.713
],
"s:How many dinosaurs?": [
104.921,
1.852
],
"s:How is the weather?": [
107.023,
1.543
],
"s:Where did you see the gorilla?": [
108.816,
1.908
],
"s:When did you see the gorilla?": [
110.974,
1.983
],
"h:Transform!": [
113.206,
0.804
],
"h:Mission complete!": [
114.26,
0.956
],
"h:Let's go!": [
115.466,
0.77
],
"k:Again, please!": [
116.486,
1.094
],
"k:I don't know!": [
117.83,
0.891
],
"k:I'm four!": [
118.971,
0.887
],
"k:I'm five!": [
120.108,
0.911
],
"k:I'm six!": [
121.269,
0.893
],
"k:I'm seven!": [
122.412,
0.92
],
"k:I'm eight!": [
123.582,
0.847
],
"k:I'm happy!": [
124.679,
0.952
],
"k:I'm sleepy!": [
125.881,
0.972
],
"k:I'm hungry!": [
127.103,
0.916
],
"k:It's pizza!": [
128.269,
0.993
],
"k:Yes, I do!": [
129.512,
1.023
],
"k:No, I don't!": [
130.785,
0.999
],
"k:It's a gorilla!": [
132.034,
0.988
],
"k:In the bath!": [
133.273,
0.914
],
"k:It's Mommy!": [
134.436,
0.888
],
"k:It's a robot!": [
135.575,
1.094
],
"k:It's Daddy!": [
136.918,
0.884
],
"k:In the tree!": [
138.053,
0.987
],
"k:It's red!": [
139.29,
0.821
],
"k:The dinosaur!": [
140.361,
1.093
],
"k:Ice cream!": [
141.704,
0.957
],
"k:The tiger!": [
142.91,
0.882
],
"k:It's blue!": [
144.043,
0.86
],
"k:Apple!": [
145.152,
0.708
],
"k:Banana!": [
146.111,
0.795
],
"k:Tiger!": [
147.155,
0.776
],
"k:Ball!": [
148.182,
0.678
],
"k:Cat!": [
149.109,
0.661
],
"k:Pizza!": [
150.02,
0.835
],
"k:Daddy is the king!": [
151.105,
1.185
],
"k:Mommy is the king!": [
152.54,
1.24
],
"k:I'm the king!": [
154.031,
0.963
],
"k:At night!": [
155.244,
0.877
],
"k:In my bed!": [
156.37,
0.923
],
"k:In the morning!": [
157.544,
0.957
],
"k:It's bread!": [
158.751,
0.876
],
"k:Because it's his birthday!": [
159.876,
1.553
],
"k:Because they're strong!": [
161.68,
1.274
],
"k:Because they're cool!": [
163.204,
1.211
],
"k:Because they're fun!": [
164.666,
1.205
],
"k:By bus!": [
166.12,
0.856
],
"k:By car!": [
167.226,
0.857
],
"k:I walk!": [
168.333,
0.819
],
"k:Three!": [
169.402,
0.702
],
"k:Two!": [
170.354,
0.646
],
"k:Five!": [
171.25,
0.737
],
"k:It's sunny!": [
172.237,
0.834
],
"k:It's rainy!": [
173.321,
0.871
],
"k:At the zoo!": [
174.442,
0.959
],
"k:Yesterday!": [
175.651,
0.914
]
};
