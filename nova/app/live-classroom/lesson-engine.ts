export type BoardKind = 'fraction'|'fraction-add'|'angle'|'line'|'pattern'|'factors';
export type Scene = { title:string; teaching:string; example:string; takeaway:string; visual:BoardKind; values:number[]; question:string; options:string[]; correct:number; feedback:string };
export type Lesson = { id:string; name:string; scenes:Scene[] };
export const teachers=[
 {id:'aanya',name:'Miss Aanya',style:'Patient & friendly',gender:'female',rate:.93,pitch:1.05,position:'0% 0%'},
 {id:'arjun',name:'Sir Arjun',style:'Clear & logical',gender:'male',rate:.96,pitch:.91,position:'100% 0%'},
 {id:'kiara',name:'Miss Kiara',style:'Creative & encouraging',gender:'female',rate:1.01,pitch:1.1,position:'0% 100%'},
 {id:'kabir',name:'Sir Kabir',style:'Calm & practical',gender:'male',rate:.9,pitch:.86,position:'100% 100%'},
] as const;
export type Teacher=typeof teachers[number];
export const lessons:Lesson[]=[
 {id:'fractions',name:'Fractions',scenes:[
 {title:'Equal parts',teaching:'चलो एक pizza imagine करते हैं। हमने उसे चार बराबर slices में काटा। अगर तुम एक slice लेते हो, तो तुमने पूरे pizza का one fourth लिया। Fraction हमें whole के बराबर हिस्सों में से चुने हुए हिस्से बताता है।',example:'1 out of 4 equal parts = 1/4',takeaway:'A fraction describes equal parts of a whole.',visual:'fraction',values:[1,4],question:'अगर चार बराबर slices में से तीन खाए, तो कितना pizza खाया?',options:['1/4','3/4','4/3'],correct:1,feedback:'तीन slices चुने और कुल चार थे, इसलिए answer 3/4 है।'},
 {title:'Numerator & denominator',teaching:'Fraction में ऊपर वाला number numerator है, यानी कितने हिस्से चुने। नीचे denominator है, यानी पूरे को कितने बराबर हिस्सों में बाँटा। जैसे three fifths में numerator तीन और denominator पाँच है। Denominator कभी zero नहीं होता।',example:'3/5 → 3 chosen, 5 equal parts',takeaway:'Numerator = chosen parts; denominator = total equal parts.',visual:'fraction',values:[3,5],question:'7/8 में denominator क्या है?',options:['7','8','15'],correct:1,feedback:'बिल्कुल, नीचे वाला number 8 denominator है।'},
 {title:'Equivalent fractions',teaching:'अगर एक chocolate bar के दो हिस्से करो और एक हिस्सा लो, या चार हिस्से करके दो लो, amount बराबर है। One half और two fourths equivalent fractions हैं। Numerator और denominator को एक ही non-zero number से multiply करने पर value नहीं बदलती।',example:'1/2 = 2/4 = 3/6',takeaway:'Multiply or divide both parts by the same non-zero number.',visual:'fraction-add',values:[1,2,2,4],question:'1/3 के बराबर कौन सा fraction है?',options:['2/3','2/6','3/6'],correct:1,feedback:'एक और तीन दोनों को दो से multiply करो। 2/6 सही है।'},
 {title:'Adding fractions',teaching:'Same denominator हो तो बस numerators add करते हैं। One fourth plus two fourths equals three fourths। अलग denominator हो तो पहले common denominator बनाओ। याद रखो, denominators को सीधे add नहीं करते।',example:'1/4 + 2/4 = 3/4',takeaway:'Use a common denominator; then add numerators.',visual:'fraction-add',values:[1,4,2,4],question:'2/7 + 3/7 कितना है?',options:['5/14','6/7','5/7'],correct:2,feedback:'दो plus तीन पाँच हैं, denominator सात ही रहेगा।'},
 ]},
 {id:'angles',name:'Lines and Angles',scenes:[
 {title:'Points, lines & segments',teaching:'एक point सिर्फ position बताता है। एक line दोनों तरफ आगे बढ़ती रहती है। जब दो endpoints तय हों, उसे line segment कहते हैं। जैसे ruler पर A से B तक की दूरी। Ray का एक endpoint होता है और वह एक direction में आगे जाती है।',example:'A ————— B is a line segment',takeaway:'A line has no endpoints; a segment has two; a ray has one.',visual:'line',values:[],question:'Line segment के कितने endpoints हैं?',options:['0','1','2'],correct:2,feedback:'एक start और एक end, यानी दो endpoints।'},
 {title:'What is an angle?',teaching:'दो rays एक common endpoint से निकलें, तो उनके बीच का turn angle कहलाता है। उस common point को vertex कहते हैं। Angle को degrees में measure करते हैं। दरवाज़े को खोलते हुए angle बढ़ता है।',example:'A quarter turn = 90°',takeaway:'An angle measures the turn between two rays.',visual:'angle',values:[90],question:'Quarter turn कितने degrees है?',options:['45°','90°','180°'],correct:1,feedback:'Full turn 360 degrees है। उसका quarter 90 degrees है।'},
 {title:'Types of angles',teaching:'Ninety degrees से छोटा positive angle acute है। Exactly ninety right angle है। Ninety से बड़ा और one eighty से छोटा obtuse है। One eighty straight angle है। Protractor से सही measure कर सकते हैं।',example:'120° is obtuse',takeaway:'Acute < 90°, right = 90°, obtuse between 90° and 180°.',visual:'angle',values:[120],question:'60 degrees किस तरह का angle है?',options:['Acute','Right','Obtuse'],correct:0,feedback:'60 degrees, 90 से कम है, इसलिए acute angle।'},
 ]},
 {id:'patterns',name:'Patterns in Mathematics',scenes:[
 {title:'Find the rule',teaching:'ध्यान से numbers देखो: two, four, six, eight। हर बार two add हो रहा है। Pattern का मतलब है कोई ऐसी rule जो बार बार follow हो। अगला number ten होगा।',example:'2 → 4 → 6 → 8 → 10',takeaway:'Look at the difference between successive numbers.',visual:'pattern',values:[2,4,6,8,10],question:'3, 6, 9, 12 के बाद क्या आएगा?',options:['13','15','18'],correct:1,feedback:'हर बार तीन add हो रहा है, इसलिए 15।'},
 {title:'Growing patterns',teaching:'कुछ patterns में gap बदलता है। One, four, nine, sixteen square numbers हैं। ये one times one, two times two, three times three और four times four हैं। अगला five times five, यानी twenty-five।',example:'1, 4, 9, 16, 25',takeaway:'Square numbers are n × n.',visual:'pattern',values:[1,4,9,16,25],question:'16 के बाद अगला square number?',options:['20','24','25'],correct:2,feedback:'Five times five equals twenty-five।'},
 {title:'Check your prediction',teaching:'Pattern का rule guess करने के बाद उसे हर known step पर check करो। सिर्फ एक pair देखकर conclusion मत निकालो। जैसे five, ten, twenty, forty में हर बार double हो रहा है। अगला eighty होगा।',example:'5 → 10 → 20 → 40 → 80',takeaway:'Test a proposed rule on every given term.',visual:'pattern',values:[5,10,20,40,80],question:'2, 6, 18, 54 के बाद अगर rule ×3 है तो?',options:['57','108','162'],correct:2,feedback:'54 times 3 equals 162।'},
 ]},
 {id:'prime',name:'Prime Time',scenes:[
 {title:'Factors',teaching:'कोई number दूसरे number को बिना remainder के divide करे, तो वह उसका factor है। Twelve dots को तीन rows of four में arrange कर सकते हैं। Twelve के factors one, two, three, four, six, twelve हैं।',example:'12 = 1 × 12 = 2 × 6 = 3 × 4',takeaway:'Factors divide a number exactly.',visual:'factors',values:[3,4],question:'12 का factor कौन सा है?',options:['5','4','7'],correct:1,feedback:'12 divide by 4 equals 3, remainder zero।'},
 {title:'Prime and composite numbers',teaching:'Prime number के exactly दो positive factors होते हैं: one और वह खुद। जैसे seven। Composite number के दो से ज़्यादा factors होते हैं। जैसे twelve। One न prime है न composite।',example:'7: 1 and 7 · 12: six factors',takeaway:'Primes have exactly two positive factors; 1 is neither.',visual:'factors',values:[1,7],question:'इनमें से prime कौन है?',options:['1','9','11'],correct:2,feedback:'11 के सिर्फ दो factors हैं: 1 और 11।'},
 {title:'Multiples and common factors',teaching:'Multiples किसी number को whole numbers से multiply करके मिलते हैं। Three के multiples three, six, nine, twelve हैं। Two और three दोनों का six एक common multiple है। Factors और multiples को mix मत करना।',example:'3, 6, 9, 12, 15',takeaway:'Multiples come from multiplication; factors from exact division.',visual:'pattern',values:[3,6,9,12,15],question:'2 और 3 का common positive multiple?',options:['5','6','7'],correct:1,feedback:'6 दोनों से exactly divide होता है।'},
 ]},
];
/** Each section has a hook, a concept explanation, and a worked example.
 * Keep the Hinglish conversational; technical terms are shown on the board. */
export type TeachingBeat={title:string;text:string;equation:string;visual?:BoardKind;values?:number[];symbol?:string};
const beat=(title:string,text:string,equation:string,visual?:BoardKind,values?:number[],symbol?:string):TeachingBeat=>({title,text,equation,visual,values,symbol});
const detailed:Record<string,TeachingBeat[]>={
 'Equal parts':[
  beat('Imagine a pizza party','चलो सोचो, घर पर तुम और तीन दोस्त हैं। एक बड़ा पिज्जा आया है, और सबको बराबर हिस्सा देना है। अगर किसी को बड़ा और किसी को छोटा टुकड़ा मिले, तो क्या वह बराबर है? नहीं। इसलिए पहले पूरे पिज्जा को चार बराबर टुकड़ों में बाँटेंगे।','1 whole = 4 equal parts','fraction',[0,4]),
  beat('What does 1/4 mean?','अब बोर्ड देखो। चार टुकड़ों में से एक हरा है। कुल टुकड़े चार हैं, इसलिए नीचे चार लिखते हैं। हमने एक चुना, इसलिए ऊपर एक लिखते हैं। इसे one fourth कहते हैं। फ्रैक्शन हमेशा हमें बताता है कि चुना हुआ हिस्सा पूरे का कितना भाग है।','1 chosen / 4 equal parts = 1/4','fraction',[1,4]),
  beat('Try a real example','मान लो तुमने एक टुकड़ा खाया और तुम्हारे दोस्त ने एक और। अब दो टुकड़े खाए गए। कुल टुकड़े अभी भी चार ही हैं, इसलिए दो बटे चार लिखेंगे। यह आधा पिज्जा है। बस याद रखो, नीचे कुल बराबर टुकड़े, ऊपर लिए गए टुकड़े। अब बताओ अगर तीन टुकड़े खाए जाएँ तो क्या होगा?','2/4 = 1/2','fraction',[2,4]),
 ],
 'Numerator & denominator':[
  beat('The two numbers','तुम्हारे पास पाँच बराबर चॉकलेट के टुकड़े हैं। तीन अपने लिए रखे और दो दोस्त को दिए। फ्रैक्शन में दो अलग बातें बतानी हैं। हमने कितने टुकड़े लिए, और पूरी चॉकलेट में कुल कितने बराबर टुकड़े थे। चलो इन्हें लिखते हैं।','5 equal pieces · 3 chosen','fraction',[3,5]),
  beat('Decode a fraction','ऊपर का नंबर तीन numerator है। यह बताता है कितने टुकड़े चुने। नीचे का नंबर पाँच denominator है। यह बताता है कि पूरा कितने बराबर टुकड़ों में बँटा। अगर नीचे शून्य हो, तो पूरे को शून्य हिस्सों में बाँटने का कोई मतलब नहीं होगा।','3/5 → numerator 3, denominator 5','fraction',[3,5]),
  beat('Spot the mistake','मान लो आठ बराबर हिस्सों में से सात रंगे हैं। कोई कहता है नीचे सात आएगा। रुको, नीचे चुने हुए नहीं बल्कि कुल हिस्से आते हैं। सही फ्रैक्शन सात बटे आठ है। इससे तुम्हें कभी ऊपर और नीचे का नंबर याद करने में परेशानी नहीं होगी।','7/8 → 7 selected, 8 total','fraction',[7,8]),
 ],
 'Equivalent fractions':[
  beat('Same pizza, more slices','दो एक जैसे पिज्जा सोचो। पहले को दो बराबर हिस्सों में काटो और एक लो। दूसरे को चार बराबर हिस्सों में काटो और दो लो। देखने में संख्या अलग है, लेकिन दोनों में तुमने बिल्कुल आधा पिज्जा लिया है।','1/2 = 2/4','fraction-add',[1,2,2,4],'='),
  beat('Why the value stays the same','अब सोचो, हर पुराने हिस्से को दो छोटे बराबर हिस्सों में काट दिया। कुल हिस्से दो से चार हुए। चुना हुआ हिस्सा एक से दो हुआ। दोनों नंबर एक ही संख्या से गुणा हुए। मात्रा नहीं बदली, बस उसे लिखने का तरीका बदला। इसी को equivalent fractions कहते हैं।','1/2 × (2/2) = 2/4','fraction-add',[1,2,2,4],'='),
  beat('Find another equivalent fraction','एक बटे दो के ऊपर और नीचे तीन से गुणा करो। ऊपर तीन, नीचे छह। अब तीन बटे छह भी आधा है। लेकिन अगर सिर्फ ऊपर गुणा करोगे तो मात्रा बदल जाएगी। दोनों को एक ही शून्य से अलग संख्या से गुणा करना ज़रूरी है।','1/2 = 3/6','fraction-add',[1,2,3,6],'='),
 ],
 'Adding fractions':[
  beat('Add equal-size pieces','सोचो तुमने सुबह पिज्जा का एक चौथाई खाया और शाम को दो चौथाई। दोनों बार हिस्सों का आकार बिल्कुल एक जैसा था। इसलिए उन्हें गिनकर जोड़ सकते हैं। एक और दो मिलकर तीन हिस्से बनते हैं।','1/4 + 2/4 = 3/4','fraction-add',[1,4,2,4],'+'),
  beat('Different sizes? Make them equal','अब एक आधा और एक चौथाई जोड़ना है। आधा टुकड़ा चौथाई से बड़ा है, इसलिए सीधे गिनना ठीक नहीं। आधे को दो चौथाई में बदल लो। अब दोनों एक जैसे आकार के हिस्से हैं। दो चौथाई और एक चौथाई मिलाकर तीन चौथाई हुआ।','1/2 + 1/4 = 2/4 + 1/4','fraction-add',[2,4,1,4],'+'),
  beat('Why not add denominators?','सोचो एक चौथाई और दो चौथाई जोड़कर तीन बटे आठ लिख दिया। इससे टुकड़ों का आकार बदल गया, जबकि हमने पिज्जा को फिर से काटा ही नहीं। इसलिए नीचे चार रहेगा, ऊपर एक और दो जुड़कर तीन होंगे। अलग नीचे वाले नंबर हों तो पहले उनका एक जैसा denominator बनाओ।','2/4 + 1/4 = 3/4','fraction',[3,4]),
 ],
 'Points, lines & segments':[
  beat('Draw two dots','अपनी कॉपी में दो छोटे बिंदु बनाओ और उनके नाम ए और बी रखो। एक बिंदु हमें सिर्फ जगह बताता है, उसकी कोई लंबाई नहीं होती। अब स्केल से ए और बी को जोड़ो। तुम्हारे पास एक निश्चित लंबाई की सीधी रेखा बन गई।','A ————— B','line',[]),
  beat('Line, ray or segment?','बोर्ड पर ए और बी के बीच की रेखा के दो छोर हैं, इसलिए वह line segment है। अगर हम दोनों ओर बढ़ते जाएँ, तो वह line है। अगर ए से शुरू होकर सिर्फ एक ओर बढ़ते जाएँ, तो उसे ray कहते हैं। फर्क लंबाई से नहीं, छोरों से है।','Segment: 2 endpoints · Ray: 1 · Line: 0'),
  beat('Find them around you','पेंसिल के दो छोरों के बीच का सीधा भाग एक segment जैसा है। टॉर्च से निकलती रोशनी एक ray का अच्छा उदाहरण है, क्योंकि वह एक जगह से शुरू होकर आगे जाती है। गणित में line दोनों ओर बिना अंत के बढ़ती है। अब अपनी कॉपी की रेखा को देखो और छोर गिनो।','A line segment has exactly 2 endpoints'),
 ],
 'What is an angle?':[
  beat('Open a door','एक बंद दरवाज़ा सोचो। उसे थोड़ा खोलो, फिर और खोलो। दरवाज़े की लंबाई वही है, लेकिन खुलने का घुमाव बदलता है। इसी घुमाव को angle कहते हैं। दोनों दिशाएँ एक ही जगह से शुरू होती हैं।','Two rays share a vertex','angle',[45]),
  beat('Measure the turn','जहाँ दोनों दिशाएँ मिलती हैं उसे vertex कहते हैं। एंगल को डिग्री में मापते हैं। पूरा गोल घूमना तीन सौ साठ डिग्री है। उसका चौथा हिस्सा नब्बे डिग्री है। बोर्ड पर दिख रहे दो हाथ एक चौथाई घुमाव बनाते हैं।','360° ÷ 4 = 90°','angle',[90]),
  beat('Clock challenge','घड़ी में तीन बजे एक हाथ बारह पर और दूसरा तीन पर है। सेकंड वाला हाथ भूल जाओ। दोनों हाथों के बीच छोटा घुमाव एक चौथाई पूरा चक्कर है। इसलिए वह नब्बे डिग्री है। अब घड़ी में छह बजे की कल्पना करो, वहाँ आधा चक्कर होगा।','Quarter turn = 90°; half turn = 180°','angle',[90]),
 ],
 'Types of angles':[
  beat('Smaller than a right angle','दरवाज़ा सिर्फ थोड़ा खोलो। वह नब्बे डिग्री से कम खुलता है। एक डिग्री से लेकर नब्बे से छोटे सकारात्मक एंगल को acute कहते हैं। आसान पहचान, यह कॉपी के कोने से छोटा दिखेगा।','60° < 90° → acute','angle',[60]),
  beat('Right and obtuse','कॉपी का बिल्कुल सीधा कोना नब्बे डिग्री है, इसे right angle कहते हैं। दरवाज़ा उस कोने से ज़्यादा लेकिन पूरी सीधी रेखा से कम खुले, तो वह obtuse angle है। जैसे बोर्ड पर एक सौ बीस डिग्री।','90° is right; 120° is obtuse','angle',[120]),
  beat('Check the boundary','एक सौ अस्सी डिग्री पर दोनों दिशाएँ एक सीधी रेखा बनाती हैं। इसे straight angle कहते हैं। यह obtuse नहीं है क्योंकि obtuse नब्बे से बड़ा और एक सौ अस्सी से छोटा होना चाहिए। हमेशा पहले नब्बे और एक सौ अस्सी से तुलना करो।','180° → straight','angle',[180]),
 ],
 'Find the rule':[
  beat('A staircase of numbers','सोचो हर मंजिल पर दो और सीढ़ियाँ जुड़ती हैं। पहले दो, फिर चार, फिर छह, फिर आठ। हमें सिर्फ नंबर याद नहीं करने हैं। यह समझना है कि एक नंबर अगले में कैसे बदलता है।','2 → 4 → 6 → 8','pattern',[2,4,6,8]),
  beat('Compare neighbours','चार में से दो घटाओ, दो बचते हैं। छह में से चार घटाओ, फिर दो। आठ में से छह घटाओ, फिर दो। हर बार बढ़त एक जैसी है। इसलिए इस पैटर्न का नियम है हर बार दो जोड़ना।','4 − 2 = 2; 6 − 4 = 2; 8 − 6 = 2','pattern',[2,4,6,8]),
  beat('Predict the next term','आखिरी नंबर आठ में वही दो जोड़ो। दस मिलेगा। अगले में फिर दो जोड़ो, बारह मिलेगा। अगर तुम्हारे पास कोई नया पैटर्न आए, पहले पड़ोसी नंबरों का अंतर देखो और हर जगह अपने नियम की जाँच करो।','8 + 2 = 10; 10 + 2 = 12','pattern',[2,4,6,8,10,12]),
 ],
 'Growing patterns':[
  beat('Tiles on a floor','मान लो छोटे बराबर चौकोर टाइल्स से बड़े चौकोर बनाने हैं। एक कतार में एक टाइल रखो तो एक। दो कतारों में दो दो टाइल रखो तो चार। तीन कतारों में तीन तीन टाइल रखो तो नौ।','1 × 1 = 1; 2 × 2 = 4; 3 × 3 = 9','pattern',[1,4,9]),
  beat('Square numbers','हर बार कतारों और हर कतार में टाइलों की संख्या बराबर है। इसलिए चौथा चौकोर चार गुणा चार, यानी सोलह। इसे square number कहते हैं। ध्यान दो, यहाँ हर बार एक जैसा अंतर नहीं बढ़ रहा है।','4 × 4 = 16','factors',[4,4]),
  beat('The next square','अगला चौकोर पाँच कतारों का होगा और हर कतार में पाँच टाइल। पाँच गुणा पाँच पच्चीस है। इसलिए सोलह के बाद पच्चीस आता है। याद करने के बजाय टाइल्स की कल्पना करना आसान है।','5 × 5 = 25','factors',[5,5]),
 ],
 'Check your prediction':[
  beat('A doubling story','सोचो तुम्हारे पास पाँच स्टिकर हैं। हर दिन उनकी संख्या दोगुनी हो जाती है। अगले दिन दस, फिर बीस, फिर चालीस। यहाँ जोड़ने वाला अंतर बदलता है। कोई दूसरा नियम ढूँढना पड़ेगा।','5 → 10 → 20 → 40','pattern',[5,10,20,40]),
  beat('Check the multiplier','दस को पाँच से भाग दो, दो मिलता है। बीस को दस से भाग दो, फिर दो। चालीस को बीस से भाग दो, फिर दो। हर बार गुणा करने वाला नंबर दो है। अब हमारा नियम सभी पुराने नंबरों पर सही बैठता है।','×2 each time','pattern',[5,10,20,40]),
  beat('Make a prediction','चालीस को दो से गुणा करो तो अस्सी। फिर अस्सी को दो से गुणा करो तो एक सौ साठ। लेकिन ध्यान रहे, छोटे पैटर्न के एक से ज़्यादा नियम हो सकते हैं। इस सवाल में हमने सबसे सरल दोगुना वाला नियम चुना है।','40 × 2 = 80; 80 × 2 = 160','pattern',[5,10,20,40,80]),
 ],
 'Factors':[
  beat('Share 12 chocolates','बारह चॉकलेट हैं। उन्हें चार दोस्तों में बराबर बाँटो। हर दोस्त को तीन मिलेंगी और कुछ नहीं बचेगा। अगर पाँच दोस्तों में बाँटो तो बराबर पूर्ण चॉकलेट देने के बाद दो बच जाएँगी। इसलिए चार बारह को पूरी तरह भाग देता है, पाँच नहीं।','12 ÷ 4 = 3, remainder 0','factors',[3,4]),
  beat('Find factor pairs','बोर्ड पर बारह बिंदु देखो। इन्हें एक कतार में बारह, दो कतारों में छह, या तीन कतारों में चार रख सकते हैं। हर जोड़ी का गुणनफल बारह है। इन जोड़ियों के दोनों नंबर बारह के factors हैं।','12 = 1×12 = 2×6 = 3×4','factors',[3,4]),
  beat('List and check','इन जोड़ियों को छोटे से बड़े क्रम में लिखो। एक, दो, तीन, चार, छह और बारह। कोई नंबर छूटे तो भाग देकर जाँचो। पाँच से भाग करने पर शेष बचता है, इसलिए पाँच को सूची में मत लिखो।','Factors of 12: 1, 2, 3, 4, 6, 12','factors',[3,4]),
 ],
 'Prime and composite numbers':[
  beat('Can you split 7 equally?','सात चॉकलेट लो। क्या उन्हें दो बराबर पूरे समूहों में बाँट सकते हो? नहीं, एक बचेगी। तीन समूहों में भी एक बचेगी। सिर्फ एक समूह में सात या सात समूहों में एक चॉकलेट रख सकते हो।','7 = 1 × 7','factors',[1,7]),
  beat('Prime vs composite','सात के ठीक दो सकारात्मक factors हैं, एक और सात। ऐसे नंबर prime कहलाते हैं। बारह के एक और बारह के अलावा दो, तीन, चार, छह भी हैं। इसलिए बारह composite है। एक के सिर्फ एक ही factor है, इसलिए वह दोनों में से कोई नहीं है।','7 is prime; 12 is composite','factors',[3,4]),
  beat('Check a new number','ग्यारह को देखो। क्या वह दो से पूरा भाग जाता है? नहीं। तीन से? नहीं। इसके सिर्फ एक और ग्यारह factor हैं। इसलिए ग्यारह prime है। नौ के तीन factor हैं, एक, तीन और नौ, इसलिए नौ composite है।','11: 1, 11 · 9: 1, 3, 9','factors',[1,11]),
 ],
 'Multiples and common factors':[
  beat('Jump in equal steps','मान लो तुम नंबर लाइन पर तीन के बराबर कदम रखते हो। पहले तीन, फिर छह, फिर नौ, फिर बारह। ये तीन के multiples हैं। हर नंबर तीन और किसी पूर्ण संख्या को गुणा करके मिलता है।','3 → 6 → 9 → 12 → 15','pattern',[3,6,9,12,15]),
  beat('Two friends meet','एक दोस्त दो दो कदम लेता है और दूसरा तीन तीन। पहला दो, चार, छह तक पहुँचता है। दूसरा तीन, छह तक। दोनों पहली बार छह पर मिलते हैं। इसलिए छह उनका सबसे छोटा सकारात्मक common multiple है।','2×3 = 3×2 = 6','pattern',[2,3,4,6]),
  beat('Factor or multiple?','बारह को तीन से भाग देने पर चार मिलता है, इसलिए तीन बारह का factor है। लेकिन तीन को चार से गुणा करने पर बारह मिलता है, इसलिए बारह तीन का multiple है। एक ही संबंध को हम दो नज़रियों से देख रहे हैं।','3 is a factor of 12; 12 is a multiple of 3','factors',[3,4]),
 ],
};
export function teachingBeats(scene:Scene):TeachingBeat[]{return detailed[scene.title]||[beat('Understand the idea',scene.teaching,scene.example)];}
export function practiceFeedback(scene:Scene,selected:number):string{
 if(selected===scene.correct)return 'बिल्कुल सही! '+scene.feedback+' अब सोचो, तुमने कौन सा नियम इस्तेमाल किया?';
 const correction:Record<string,string>={
  'Equal parts':'कुल टुकड़े चार हैं। खाए गए टुकड़े तीन हैं। ऊपर तीन और नीचे चार होगा।',
  'Numerator & denominator':'सात चुने हुए हिस्से हैं, आठ कुल हिस्से हैं। नीचे वाला नंबर आठ है।',
  'Equivalent fractions':'एक और तीन दोनों को दो से गुणा करो। ऊपर दो, नीचे छह। सिर्फ एक नंबर बदलने से मात्रा बदल जाएगी।',
  'Adding fractions':'सात बराबर हिस्सों का आकार नहीं बदला। सिर्फ चुने हुए हिस्से दो और तीन जोड़ने हैं। इसलिए पाँच बटे सात।',
  'Points, lines & segments':'रेखा खंड की शुरुआत और अंत दोनों तय होते हैं। इसलिए दो छोर हैं।',
  'What is an angle?':'पूरा चक्कर तीन सौ साठ डिग्री है। उसे चार से भाग दो तो नब्बे डिग्री मिलेगा।',
  'Types of angles':'साठ डिग्री नब्बे डिग्री से कम और शून्य से बड़ा है। इसलिए यह acute angle है।',
  'Find the rule':'पहले छह में से तीन घटाओ। फिर नौ में से छह घटाओ। हर बार तीन बढ़ रहा है। बारह और तीन मिलकर पंद्रह होते हैं।',
  'Growing patterns':'सोलह चार गुणा चार है। अगला पाँच गुणा पाँच, यानी पच्चीस है।',
  'Check your prediction':'चारों नंबरों में हर बार तीन से गुणा हो रहा है। चौवन को भी तीन से गुणा करो, एक सौ बासठ मिलेगा।',
  'Factors':'चार से बारह को भाग दो, तीन मिलेगा और कुछ नहीं बचेगा। पाँच और सात से शेष बचेगा।',
  'Prime and composite numbers':'एक के सिर्फ एक factor है। नौ के एक, तीन, नौ हैं। ग्यारह के सिर्फ एक और ग्यारह हैं, इसलिए वही prime है।',
  'Multiples and common factors':'छह दो से और तीन से, दोनों से बिना शेष भाग जाता है। पाँच और सात दोनों की तालिका में साथ नहीं आते।',
 };
 return 'अच्छी कोशिश! चलो इस गलती को समझें। '+(correction[scene.title]||scene.feedback)+' फिर से कोशिश करो।';
}
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a);
function normalise(q:string){return q.replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).replace(/＋/g,'+').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'÷').toLowerCase();}
export type TutorReply={text:string;example?:string;covered:boolean;steps?:string[];visual?:{kind:BoardKind;values:number[];symbol?:string};followUp?:string};
const ok=(text:string,example?:string,steps?:string[],visual?:TutorReply['visual'],followUp?:string):TutorReply=>({text,example,steps,visual,followUp,covered:true});
type Rational={n:bigint;d:bigint};
const bgcd=(a:bigint,b:bigint):bigint=>b!==BigInt(0)?bgcd(b,a%b):a<BigInt(0)?-a:a;
const rat=(n:bigint,d:bigint=BigInt(1)):Rational=>{if(!d)throw Error('Zero से भाग देना संभव नहीं है। Denominator शून्य नहीं हो सकता।');if(d<BigInt(0)){n=-n;d=-d;}const g=bgcd(n,d);return {n:n/g,d:d/g};};
const show=(r:Rational)=>r.d===BigInt(1)?String(r.n):r.n+'/'+r.d;
const diagram=(r:Rational):TutorReply['visual']=>r.n>=BigInt(0)&&r.n<=r.d&&r.d<=BigInt(12)&&r.d>BigInt(1)?{kind:'fraction',values:[Number(r.n),Number(r.d)]}:undefined;
function expressionReply(expr:string):TutorReply|undefined{
 // A restricted exact rational parser, not eval. Reject partial/ambiguous inputs.
 const clean=expr.trim().replace(/^(?:what is|calculate|solve|evaluate|find(?: the value of)?|answer|how much is|how to solve|how to calculate|add|subtract|multiply|kitna hai|बताओ|हल करो|कितना है)\s*/i,'').replace(/\s*(?:=\s*\?|=|\?|kitna(?: hai| hoga)?|kya hai|कितना(?: है| होगा)?|क्या है)\s*$/i,'').trim();
 const pure=clean.replace(/\bof\b|\bka\b|का/g,'*').replace(/\s+/g,'');
 if(!/^[\d.+*/÷()\-]+$/.test(pure)||pure.length>90||!/[+*/÷\-]/.test(pure))return;
 const tokens=pure.match(/\d+(?:\.\d+)?|[+*/÷()\-]/g)||[];
 if(tokens.join('')!==pure||tokens.length>40)return;
 let i=0;const steps:string[]=[];let mathSteps=0;
 const bounded=(r:Rational)=>{if((r.n<BigInt(0)?-r.n:r.n)>BigInt(1000000000000000)||r.d>BigInt(1000000000000000))throw Error('इतनी बड़ी गणना इस छोटे अभ्यास की सीमा से बाहर है। थोड़ा छोटा सवाल पूछो।');return r;};
 const apply=(a:Rational,b:Rational,op:string):Rational=>{
  let result:Rational;
  const x=show(a),y=show(b);
  if(op==='+'||op==='-'){
   const d=a.d*b.d/bgcd(a.d,b.d),an=a.n*(d/a.d),bn=b.n*(d/b.d);result=bounded(rat(op==='+'?an+bn:an-bn,d));
   steps.push('दोनों के लिए common denominator '+d+' है। '+x+' = '+an+'/'+d+' और '+y+' = '+bn+'/'+d+'।');
   steps.push('अब ऊपर वाले नंबर '+(op==='+'?'जोड़ो':'घटाओ')+'। '+an+' '+op+' '+bn+' = '+(op==='+'?an+bn:an-bn)+'। नीचे '+d+' ही रहेगा।');
  }else if(op==='*'){
   result=bounded(rat(a.n*b.n,a.d*b.d));steps.push('ऊपर के नंबर आपस में गुणा करो और नीचे के नंबर आपस में। '+a.n+' × '+b.n+' = '+a.n*b.n+' और '+a.d+' × '+b.d+' = '+a.d*b.d+'।');
  }else{
   if(!b.n)throw Error('Zero से division नहीं होता।');
   result=bounded(rat(a.n*b.d,a.d*b.n));steps.push(x+' को '+y+' से भाग देने के लिए दूसरे नंबर को उलटकर गुणा करते हैं। '+x+' × '+b.d+'/'+b.n+' = '+show(result)+'।');
  }
  steps.push('सरल रूप: '+x+' '+op+' '+y+' = '+show(result)+'।');mathSteps++;return result;
 };
 function atom():Rational{
  const t=tokens[i++];if(t==='('){const r=sum();if(tokens[i++]!==')')throw Error('कोष्ठक पूरा करो।');return r;}
  if(t==='-'){const r=atom();return {n:-r.n,d:r.d};}
  if(t==='+'||!t||!/^\d+(?:\.\d+)?$/.test(t))throw Error('कृपया पूरा सवाल लिखो।');
  if(t.length>10)throw Error('कृपया छोटे नंबर इस्तेमाल करो।');
  const [whole,dec]=t.split('.');let r=rat(BigInt((whole+ (dec||''))),BigInt('1'+'0'.repeat(dec?.length||0)));
  // Slash immediately after a numeral is a fraction literal. Parenthesised
  // division uses ÷; ordinary a/b is still an exact fraction.
  if(tokens[i]==='/'&&/^\d+$/.test(tokens[i+1]||'')){
    i++;const denom=tokens[i++];if(!Number(denom))throw Error('Zero से division नहीं होता। Denominator शून्य नहीं हो सकता।');if(denom.length>10)throw Error('कृपया छोटे नंबर इस्तेमाल करो।');r=bounded(rat(r.n,r.d*BigInt(denom)));
  }
  return r;
 }
 function product(){let a=atom();while(['*','/','÷'].includes(tokens[i])){const op=tokens[i++];a=apply(a,atom(),op);}return a;}
 function sum(){let a=product();while(['+','-'].includes(tokens[i])){const op=tokens[i++];a=apply(a,product(),op);}return a;}
 try{const r=sum();if(i!==tokens.length)return;const result=show(r);
  if(!mathSteps)steps.push('ऊपर '+r.n+' और नीचे '+r.d+' है। दोनों को उनके सबसे बड़े common factor से भाग देकर सरल रूप मिलता है।');
  const intro='चलो इसे धीरे धीरे हल करते हैं। ';
  return ok(intro+steps.join('\n\n')+'\n\nFinal answer '+result+' है।',pure.replace(/\*/g,'*')+' = '+result,steps,diagram(r),'अब इसी तरीके से एक और सवाल हल करके देखो।');
 }catch(e){return ok(e instanceof Error?e.message:'यह गणना पूरी नहीं हुई। सवाल दोबारा लिखो।');}
}
const factorsOf=(n:number)=>Array.from({length:n},(_,i)=>i+1).filter(x=>n%x===0);
const primeOf=(n:number)=>n>1&&!Array.from({length:Math.max(0,Math.floor(Math.sqrt(n))-1)},(_,i)=>i+2).some(x=>n%x===0);
function subjectQuestion(q:string,lesson:Lesson,scene:Scene):TutorReply|undefined{
 const fracs=[...q.matchAll(/(?<!\d)(\d{1,5})\s*\/\s*(\d{1,5})(?!\d)/g)].map(m=>[Number(m[1]),Number(m[2])]);
 if(fracs.length===2&&/add|subtract|multiply|divide|जोड़|घट|गुणा|भाग/.test(q)&&!/compar|which|bada|छोटा|बड़ा/.test(q)){
  const [[a,b],[c,d]]=fracs;const op=/subtract|घट/.test(q)?'-':/multiply|गुणा/.test(q)?'*':/divide|भाग/.test(q)?'÷':'+';
  return expressionReply(a+'/'+b+op+c+'/'+d);
 }
 if(/compar|which.*(big|larg|small|greater|less)|bada|badi|chota|छोटा|बड़ा|बड़ी|[<>]/.test(q)&&fracs.length===2){
  const [[a,b],[c,d]]=fracs;if(!b||!d)return ok('Denominator शून्य नहीं हो सकता।');
  const common=b*d/gcd(b,d),u=a*(common/b),v=c*(common/d),symbol=u===v?'=':u>v?'>':'<';
  return ok('दोनों फ्रैक्शन की तुलना करनी है। पहले नीचे के नंबर एक जैसे करते हैं। '+a+'/'+b+' = '+u+'/'+common+' और '+c+'/'+d+' = '+v+'/'+common+'। अब हिस्सों का आकार एक जैसा है, इसलिए ऊपर '+u+' और '+v+' की तुलना करो। सही संबंध '+a+'/'+b+' '+symbol+' '+c+'/'+d+' है।',a+'/'+b+' '+symbol+' '+c+'/'+d,['Common denominator = '+common,a+'/'+b+' = '+u+'/'+common,c+'/'+d+' = '+v+'/'+common,'Compare '+u+' and '+v],b<=12&&d<=12&&a<=b&&c<=d?{kind:'fraction-add',values:[a,b,c,d],symbol}:undefined);
 }
 if(/equivalent|simplif|reduce|lowest terms|सरल|समतुल्य/.test(q)&&fracs.length===1){
  const [[a,b]]=fracs;if(!b)return ok('Denominator शून्य नहीं हो सकता।');const g=gcd(a,b),r=rat(BigInt(a),BigInt(b));
  if(/equivalent|समतुल्य/.test(q))return ok('ऊपर और नीचे दोनों को दो से गुणा करो। '+a+' × 2 = '+a*2+' और '+b+' × 2 = '+b*2+'। इसलिए '+a+'/'+b+' और '+a*2+'/'+b*2+' बराबर हैं। मात्रा वही है, सिर्फ हिस्सों की गिनती बदली है।',a+'/'+b+' = '+a*2+'/'+b*2,undefined,diagram(r));
  return ok('फ्रैक्शन को सरल करने के लिए ऊपर और नीचे का सबसे बड़ा common factor ढूँढते हैं। यहाँ वह '+g+' है। दोनों को '+g+' से भाग दो। इसलिए सरल रूप '+show(r)+' है।',a+'/'+b+' = '+show(r),[a+' ÷ '+g+' = '+a/g,b+' ÷ '+g+' = '+b/g],diagram(r));
 }
 if(/mixed|improper|mixed number|मिश्र|अनुचित/.test(q)&&fracs.length===1){
  const [[a,b]]=fracs;if(!b)return ok('Denominator शून्य नहीं हो सकता।');const whole=Math.floor(a/b),left=a%b;
  const result=left?whole+' '+left+'/'+b:String(whole);
  return ok('ऊपर के नंबर '+a+' को नीचे के नंबर '+b+' से भाग दो। पूरे हिस्से '+whole+' हैं और शेष '+left+' है। बचा हुआ शेष उसी denominator के ऊपर लिखेंगे। इसलिए मिश्र रूप '+result+' है।',a+'/'+b+' = '+result,[a+' ÷ '+b+' = '+whole+' remainder '+left]);
 }
 const nums=(q.match(/\d{1,5}/g)||[]).map(Number);
 if(/\blcm\b|\bhcf\b|\bgcd\b|least common multiple|greatest common factor|महत्तम|लघुत्तम/.test(q)&&nums.length===2){
  const[a,b]=nums;if(!a||!b)return ok('इस अभ्यास में दो सकारात्मक पूर्ण संख्याएँ चुनो।');
  const g=gcd(a,b),h=/\bhcf\b|\bgcd\b|greatest|महत्तम/.test(q),value=h?g:a*b/g;
  return ok('पहले '+a+' और '+b+' का सबसे बड़ा common factor '+g+' है। '+(h?'दोनों को पूरा भाग देने वाला इससे बड़ा कोई नंबर नहीं है। इसलिए HCF '+g+' है।':'LCM निकालने के लिए दोनों का गुणनफल लेकर HCF से भाग देते हैं। '+a+' × '+b+' ÷ '+g+' = '+value+'। इसलिए LCM '+value+' है।'),(h?'HCF':'LCM')+'('+a+', '+b+') = '+value,[a+' × '+b+' = '+a*b,'HCF = '+g,...(h?[]:[a*b+' ÷ '+g+' = '+value])]);
 }
 if(/prime factor|अभाज्य गुणनखंड|prime factorization/.test(q)&&nums.length===1&&nums[0]>1){
  const n=nums[0];let x=n;const fs:number[]=[];for(let d=2;d*d<=x;d++){while(x%d===0){fs.push(d);x/=d;}}if(x>1)fs.push(x);
  return ok('सबसे छोटे prime नंबर से भाग देना शुरू करो। जब तक पूरा भाग जाए, उसी से भाग दो। फिर अगले prime नंबर पर जाओ। अंत में सभी prime factors को गुणा करके मूल नंबर वापस मिलना चाहिए। '+n+' = '+fs.join(' × '),n+' = '+fs.join(' × '),fs.map((f,i)=>'Step '+(i+1)+': divide by '+f));
 }
 if(/factors?|गुणनखंड|factorization/.test(q)&&nums.length===1){
  const n=nums[0];if(n===0)return ok('Zero के positive factors अनंत हैं। कोई सकारात्मक पूर्ण संख्या चुनो।');
  const f=factorsOf(n),pairs=f.filter(k=>k<=n/k).map(k=>k+' × '+n/k+' = '+n);
  return ok(n+' के factors हैं '+f.join(', ')+'. इन्हें ढूँढने के लिए एक से शुरू करके ऐसे नंबर खोजो जिनसे पूरा भाग जाए। हर factor pair का गुणनफल '+n+' है। जैसे '+pairs.slice(0,4).join('। ')+'। पाँच या कोई भी दूसरा नंबर तभी factor होगा जब remainder शून्य हो।',f.join(' · '),pairs.slice(0,10));
 }
 if(/prime|composite|अभाज्य|भाज्य/.test(q)&&nums.length===1){
  const n=nums[0],is=primeOf(n);if(n<=1)return ok(n+' न prime है न composite। Prime के ठीक दो positive factors होने चाहिए।');
  const f=factorsOf(n);return ok(n+(is?' prime है, क्योंकि इसके exactly दो positive factors हैं।':' prime नहीं है, क्योंकि इसके दो से ज़्यादा factors हैं।')+' Factors हैं '+f.join(', ')+'। '+(is?'एक और खुद के अलावा कोई सकारात्मक संख्या इसे पूरा भाग नहीं देती।':'इसे '+f[1]+' से भी पूरा भाग दिया जा सकता है।'),n+(is?' is prime':' is composite'),f.slice(0,10).map(k=>n+' ÷ '+k+' = '+n/k));
 }
 if(/multiple|गुणज/.test(q)&&nums.length===1&&nums[0]>0){
  const n=nums[0],v=Array.from({length:5},(_,i)=>n*(i+1));return ok(n+' के multiples बनाने के लिए '+n+' को एक, दो, तीन, चार, पाँच से गुणा करो। पहले पाँच सकारात्मक multiples हैं '+v.join(', ')+'। इसके बाद भी यह क्रम चलता रहेगा।',v.join(', '),v.map((x,i)=>n+' × '+(i+1)+' = '+x),{kind:'pattern',values:v});
 }
 const angle=q.match(/(\d{1,3})\s*(?:°|degrees?|डिग्री)/);
 if(angle&&nums.length===1){const n=Number(angle[1]);const t=n===0?'zero':n<90?'acute':n===90?'right':n<180?'obtuse':n===180?'straight':n<360?'reflex':n===360?'full turn':'';if(t)return ok(n+' degrees का angle '+t+' है। '+(n===0?'कोई घुमाव नहीं हुआ।':n<90?'यह नब्बे से छोटा है।':n===90?'यह एक चौथाई पूरा घुमाव है।':n<180?'यह नब्बे से बड़ा लेकिन एक सौ अस्सी से छोटा है।':n===180?'यह आधा पूरा घुमाव है।':n<360?'यह आधे से ज़्यादा लेकिन पूरे घुमाव से कम है।':'यह पूरा एक चक्कर है।'),n+'° → '+t,undefined,n>0&&n<=180?{kind:'angle',values:[n]}:undefined);}
 const list=q.match(/\d+(?:\s*[,;]\s*\d+){2,7}/);
 if(list&&(/next|pattern|अगला|आगे|sequence|series|baad|bad|after/.test(q)||q.trim()===list[0])){
  const a=list[0].split(/[,;]/).map(Number);if(a.some(x=>x>1000000))return;
  const diff=a[1]-a[0],ratio=a[0]?a[1]/a[0]:NaN;let result:number|undefined,why='';
  if(a.slice(1).every((x,i)=>x-a[i]===diff)){result=a.at(-1)!+diff;why='हर बार का अंतर '+diff+' है। आखिरी नंबर में वही अंतर जोड़ो।';}
  else if(Number.isInteger(ratio)&&a.slice(1).every((x,i)=>a[i]*ratio===x)){result=a.at(-1)!*ratio;why='हर बार '+ratio+' से गुणा हो रहा है। आखिरी नंबर को भी '+ratio+' से गुणा करो।';}
  else if(a.every((x,i)=>Number.isInteger(Math.sqrt(x))&&(i===0||Math.sqrt(x)===Math.sqrt(a[i-1])+1))){result=(Math.sqrt(a.at(-1)!)+1)**2;why='ये लगातार square numbers हैं। अगली पूर्ण संख्या का वर्ग निकालो।';}
  if(result!==undefined)return ok('दिए गए नंबरों को ध्यान से देखो। '+why+' इसलिए सबसे सरल इस नियम के अनुसार अगला नंबर '+result+' है। दूसरे नियम भी संभव हो सकते हैं।',[...a,result].join(' → '),undefined,{kind:'pattern',values:[...a,result]});
  return {covered:false,text:'इस क्रम में एक सरल समान अंतर, समान गुणक या लगातार वर्ग नहीं मिला। नियम बताओ या एक और नंबर दो, ताकि गलत अनुमान न लगाऊँ।'};
 }
 if(/numerator|denominator|अंश|हर क्या/.test(q)){
  if(fracs.length===1){const [[a,b]]=fracs;if(!b)return ok('Denominator शून्य नहीं हो सकता।');return ok(a+'/'+b+' में ऊपर '+a+' numerator है और नीचे '+b+' denominator है। नीचे वाला नंबर कुल बराबर हिस्से बताता है। ऊपर वाला नंबर चुने हुए हिस्से बताता है।',a+'/'+b+' → numerator '+a+', denominator '+b,undefined,a<=b&&b<=12?{kind:'fraction',values:[a,b]}:undefined);}
  return ok('ऊपर numerator, नीचे denominator। जैसे पाँच बराबर चॉकलेट के हिस्सों में से तीन लो तो कुल पाँच नीचे और चुने हुए तीन ऊपर आते हैं। नीचे वाला नंबर कभी शून्य नहीं होगा।','3/5 → numerator 3, denominator 5',undefined,{kind:'fraction',values:[3,5]});
 }
 if(/equivalent|समतुल्य|बराबर fraction/.test(q))return ok('दो अलग फ्रैक्शन एक ही मात्रा बता सकते हैं। आधे पिज्जा को दो और छोटे टुकड़ों में काटें तो दो चौथाई होंगे, लेकिन मात्रा अब भी आधी है। ऊपर और नीचे दोनों को दो से गुणा करने पर फ्रैक्शन की मात्रा नहीं बदलती।','1/2 = 2/4',undefined,{kind:'fraction-add',values:[1,2,2,4],symbol:'='});
 if(/improper|proper fraction|mixed number/.test(q))return ok('Proper fraction में ऊपर का नंबर नीचे से छोटा होता है, जैसे तीन बटे चार। Improper fraction में ऊपर का नंबर नीचे के बराबर या बड़ा होता है, जैसे सात बटे चार। सात बटे चार में एक पूरा और तीन चौथाई बचते हैं।','7/4 = 1 3/4');
 if(/add|subtract|addition|subtraction|जोड़|घट|minus|plus/.test(q)&&/fraction|denominator|भिन्न/.test(q)&&!nums.length){
  const s=/subtract|subtraction|घट|minus/.test(q);return expressionReply(s?'3/4-1/2':'1/2+1/4');
 }
 if(/fraction|भिन्न|pizza|pizz[a-z]*/.test(q)&&fracs.length===0&&!nums.length){const b=teachingBeats(lessons[0].scenes[0]);return ok(b.map(x=>x.text).join('\n\n'),b[1].equation,b.map(x=>x.equation),{kind:'fraction',values:[1,4]});}
 if(/angle|कोण/.test(q)&&!nums.length){let s=lessons[1].scenes[/types|acute|obtuse|right|straight/.test(q)?2:1];const b=teachingBeats(s);return ok(b.map(x=>x.text).join('\n\n'),s.example,b.map(x=>x.equation));}
 if(/pattern|पैटर्न/.test(q)&&!nums.length){const b=teachingBeats(lessons[2].scenes[0]);return ok(b.map(x=>x.text).join('\n\n'),b[2].equation,b.map(x=>x.equation),{kind:'pattern',values:[2,4,6,8,10]});}
 if(/prime|factors?|अभाज्य|गुणनखंड/.test(q)&&!nums.length){const s=lessons[3].scenes[/prime|अभाज्य/.test(q)?1:0];const b=teachingBeats(s);return ok(b.map(x=>x.text).join('\n\n'),s.example,b.map(x=>x.equation));}
 return;
}
export function answerQuestion(raw:string,lesson:Lesson,scene:Scene,previous?:TutorReply):TutorReply{
 const q=normalise(raw.trim()).replace(/\bone half\b/g,'1/2').replace(/\bone fourth\b|\bone quarter\b/g,'1/4').replace(/\bthree fourths\b/g,'3/4').replace(/\bone third\b/g,'1/3').replace(/\btwo thirds\b/g,'2/3').replace(/\bplus\b/g,'+').replace(/\bminus\b/g,'-').replace(/\btimes\b/g,'*').replace(/\bdivided by\b/g,'÷');
 const reply=ok;
 if(/^(hi|hello|hey|नमस्ते)[!. ]*$/.test(q))return reply('हाय! आज हम '+lesson.name+' सीख रहे हैं। कोई भी doubt हो तो पूछो।');
 const calculation=expressionReply(q);if(calculation)return calculation;
 const specific=subjectQuestion(q,lesson,scene);if(specific)return specific;
 const alternate:Record<string,[string,string]>={
 'Equal parts':['एक chocolate bar को आठ बराबर pieces में बाँटो। अगर तीन pieces लिए, तो fraction three eighths है।','3/8 of a chocolate bar'],
 'Numerator & denominator':['सोचो एक tray में छह बराबर portions हैं और तुमने दो लिए। ऊपर 2 चुने हुए हिस्से हैं, नीचे 6 total हिस्से हैं।','2/6 → numerator 2, denominator 6'],
 'Equivalent fractions':['आधे glass का पानी और दो चौथाई glass का पानी बराबर है। 1/2 को ऊपर और नीचे 3 से multiply करो।','1/2 = 3/6'],
 'Adding fractions':['अगर एक ribbon का 2/8 और फिर 3/8 हिस्सा इस्तेमाल किया, तो total 5/8 ribbon इस्तेमाल हुई।','2/8 + 3/8 = 5/8'],
 'Points, lines & segments':['कागज़ पर दो dots P और Q बनाओ। उन्हें जोड़ने वाली सीधी लकीर segment PQ है। दोनों dots endpoints हैं।','P ————— Q'],
 'What is an angle?':['घड़ी में तीन बजे minute hand और hour hand के बीच right angle बनता है।','3:00 → 90°'],
 'Types of angles':['दरवाज़ा थोड़ा खुला हो तो 45 degrees जैसा acute angle बन सकता है। ठीक 90 degrees right angle है।','45° < 90° → acute'],
 'Find the rule':['Five, ten, fifteen, twenty: हर बार five add हो रहा है, अगला twenty-five है।','5, 10, 15, 20, 25'],
 'Growing patterns':['चार rows में चार dots हों तो 16 dots हैं। छह rows में छह dots हों तो 36 dots हैं।','4 × 4 = 16; 6 × 6 = 36'],
 'Check your prediction':['Three, six, twelve, twenty-four: हर step में number double हो रहा है। अगला 48 है।','3, 6, 12, 24, 48'],
 'Factors':['18 chocolates को छह groups of three में बाँटो। कोई chocolate नहीं बचेगी, इसलिए छह और तीन दोनों factors हैं।','18 = 6 × 3'],
 'Prime and composite numbers':['13 chocolates को बराबर groups में बाँटने के लिए केवल 1 और 13 काम करते हैं। इसलिए 13 prime है।','13: factors 1 and 13'],
 'Multiples and common factors':['Four और six दोनों की tables में twelve आता है। इसलिए 12 एक common multiple है।','4 × 3 = 6 × 2 = 12'],
 };
 if(/another example|other example|अलग उदाहरण|दूसरा उदाहरण|dusra example|different example/.test(q)&&alternate[scene.title]){
  const a=alternate[scene.title];return reply(a[0],a[1],['Read the example','Identify the rule: '+scene.takeaway,a[1]],undefined,'अब अपने शब्दों में नियम बताओ।');
 }
 if(/^(?:hint|give me a hint|clue|इशारा|संकेत)[.!? ]*$/.test(q))return reply('अभी सीधा जवाब नहीं, पहले यह सोचो। '+scene.takeaway+'। बोर्ड पर दिखाया नियम अपने सवाल पर लगाओ।');
 if(/^(?:what is the answer|answer|solve this question|quiz answer|answer kya hai|जवाब क्या है)[.!? ]*$/.test(q))return reply(practiceFeedback(scene,scene.correct),scene.options[scene.correct]);
 if(/^(?:why|kyu|kyun|कैसे|क्यों|how|why\?|how\?|explain this|how did you get that|ye kaise|yeh kaise|ye kyu|yeh kyu|samajh nahi aaya|samajh nhi aaya|not clear|i don.t understand)[.!? ]*$/.test(q)&&previous?.covered){
  return reply('कोई बात नहीं। चलो पिछले जवाब की वजह फिर से देखें। '+(previous.steps?.length?previous.steps.join('। '):previous.text)+'। पहले तरीका समझो, फिर अंतिम जवाब की जाँच करो।',previous.example,previous.steps,previous.visual);
 }
 if(/^(?:explain again|repeat|again|explain|i don.t understand|samajh nahi aaya|samajh nhi aaya|समझ नहीं आया|दोबारा|simple explanation|explain simply|easy explain|not clear|why|how)[.!? ]*$/.test(q)){
   const b=teachingBeats(scene);return reply('कोई बात नहीं, चलो इस तरह सोचते हैं। '+b.map(x=>x.text).join('\n\n'),b.at(-1)!.equation,b.map(x=>x.equation));
 }
 return {covered:false,text:'इस सवाल के लिए मुझे थोड़ी और जानकारी चाहिए। पूरा मैथ्स सवाल या नंबर लिखो। जैसे 3/4 + 2/5, compare 2/3 and 3/5, factors of 24, HCF of 12 and 18, या 2, 4, 8, 16 next number। अगर प्रश्न इस पाठ से बाहर है, तो उपलब्ध होने पर on-device AI मदद कर सकता है।'};
}
export function notesFor(lesson:Lesson,seen:number[],correct:number,attempted:number){
 return ['NOVA Live Classroom · Class 6 Mathematics',lesson.name,'',...lesson.scenes.filter((_,i)=>seen.includes(i)).flatMap(s=>[s.title,s.takeaway,...teachingBeats(s).flatMap(b=>[b.title,b.text,b.equation]),'Practice: '+s.question,'Answer: '+s.options[s.correct],s.feedback,'']), 'Practice results: '+correct+' / '+attempted,'Keep practising the topics you found difficult.'].join('\n');
}
