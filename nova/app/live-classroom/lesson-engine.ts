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
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a);
const frac=(a:number,b:number)=>{const g=gcd(a,b);return b/g===1?String(a/g):a/g+'/'+b/g;};
function normalise(q:string){return q.replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).replace(/＋/g,'+').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'÷').toLowerCase();}
export type TutorReply={text:string;example?:string;covered:boolean};
export function answerQuestion(raw:string,lesson:Lesson,scene:Scene):TutorReply{
 const q=normalise(raw.trim()).replace(/\bone half\b/g,'1/2').replace(/\bone fourth\b|\bone quarter\b/g,'1/4').replace(/\bthree fourths\b/g,'3/4').replace(/\bone third\b/g,'1/3').replace(/\btwo thirds\b/g,'2/3').replace(/\bplus\b/g,'+').replace(/\bminus\b/g,'-').replace(/\btimes\b/g,'*').replace(/\bdivided by\b/g,'÷');const reply=(text:string,example?:string):TutorReply=>({text,example,covered:true});
 const parts=q.match(/(\d{1,4})\s*\/\s*(\d{1,4})\s*(\+|-|\*|÷)\s*(\d{1,4})\s*\/\s*(\d{1,4})/);
 if(parts){const a=Number(parts[1]),b=Number(parts[2]),c=Number(parts[4]),d=Number(parts[5]),op=parts[3];if(!b||!d||op==='÷'&&!c)return reply('Zero से division defined नहीं है। एक non-zero denominator चुनो।');
  let n=0,den=1,steps='';
  if(op==='+'||op==='-'){den=b*d/gcd(b,d);const x=a*(den/b),y=c*(den/d);n=op==='+'?x+y:x-y;steps='पहले common denominator '+den+' लेते हैं। फिर '+x+' '+op+' '+y+' करते हैं।';}
  else if(op==='*'){n=a*c;den=b*d;steps='Numerators और denominators को अलग अलग multiply करते हैं।';}
  else{n=a*d;den=b*c;steps='दूसरे fraction को उलटकर multiply करते हैं।';}
  return reply(steps+' Simplify करें तो answer '+frac(n,den)+' है।',a+'/'+b+' '+op+' '+c+'/'+d+' = '+frac(n,den));}
 const factor=q.match(/(?:factors?\s*(?:of|for)?\s*|गुणनखंड\s*)(\d{1,4})/)||q.match(/(\d{1,4})\s*(?:के|ka|ke)\s*(?:factors?|गुणनखंड)/);
 if(factor){const n=Number(factor[1]);if(n===0)return reply('Zero के positive factors अनंत हैं। कोई positive integer चुनो।');const f=Array.from({length:n},(_,i)=>i+1).filter(x=>n%x===0);return reply(n+' के factors हैं '+f.join(', ')+'. इनमें हर number '+n+' को exactly divide करता है।',f.join(' · '));}
 const prime=q.match(/(?:is\s*)?(\d{1,4})\s*(?:a\s*)?(?:prime|अभाज्य)/)||q.match(/(?:prime|अभाज्य)\s*(?:number)?\s*(\d{1,4})/);
 if(prime){const n=Number(prime[1]),is=n>1&&Array.from({length:Math.max(0,Math.floor(Math.sqrt(n))-1)},(_,i)=>i+2).every(x=>n%x!==0);return reply(n+(is?' prime है, क्योंकि इसके exactly दो positive factors हैं।':n<2?' prime नहीं है। Prime के exactly दो positive factors होते हैं।':' prime नहीं है, क्योंकि इसके दो से ज़्यादा factors हैं।'));}
 const angle=q.match(/(\d{1,3})\s*(?:°|degrees?|डिग्री)/);if(angle){const n=Number(angle[1]);const t=n===0?'zero':n<90?'acute':n===90?'right':n<180?'obtuse':n===180?'straight':n<360?'reflex':n===360?'full turn':'';if(t)return reply(n+' degrees का angle '+t+' है।',n+'° → '+t);}
 if(/numerator|denominator|अंश|हर/.test(q))return reply('Numerator ऊपर वाला number है, denominator नीचे वाला। 3/5 में 3 chosen parts हैं और 5 total equal parts हैं।','3/5 → numerator 3, denominator 5');
 if(/equivalent|समतुल्य|बराबर fraction/.test(q))return reply('Equivalent fractions की value same होती है। एक half को दो से ऊपर और नीचे multiply करो, तो 2/4 मिलता है।','1/2 = 2/4');
 if(/^(hi|hello|hey|नमस्ते)[!. ]*$/.test(q))return reply('Hi! आज हम '+lesson.name+' सीख रहे हैं। कोई भी doubt हो तो पूछो।');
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
 if(/another example|other example|अलग उदाहरण|दूसरा उदाहरण|dusra example|different example/.test(q)&&alternate[scene.title])return reply(...alternate[scene.title]);
 if(/samajh|समझ|again|repeat|दोबारा|simpl|easy|explain|example|उदाहरण|कैसे|kaise|kyu|why/.test(q)&&!/[0-9]/.test(q))return reply('कोई बात नहीं, एक आसान example देखते हैं। '+scene.teaching+' याद रखो: '+scene.takeaway,scene.example);
 if(/fraction|भिन्न|pizza/.test(q)&&!/[0-9]/.test(q))return reply(lessons[0].scenes[0].teaching,lessons[0].scenes[0].example);
 if(/angle|कोण/.test(q)&&!/[0-9]/.test(q))return reply(lessons[1].scenes[1].teaching,lessons[1].scenes[1].example);
 if(/pattern|पैटर्न/.test(q)&&!/[0-9]/.test(q))return reply(lessons[2].scenes[0].teaching,lessons[2].scenes[0].example);
 if(/prime|factors?|अभाज्य|गुणनखंड/.test(q)&&!/[0-9]/.test(q))return reply(lessons[3].scenes[0].teaching,lessons[3].scenes[0].example);
 return {covered:false,text:'इस specific सवाल का जवाब मेरे prepared lesson में नहीं है। सवाल को छोटा करके पूछो, जैसे 1/2 + 1/4, factors of 24, या 60 degrees। अगर available हो, optional on-device AI भी enable कर सकते हो।'};
}
export function notesFor(lesson:Lesson,seen:number[],correct:number,attempted:number){
 return ['NOVA Live Classroom · Class 6 Mathematics',lesson.name,'',...lesson.scenes.filter((_,i)=>seen.includes(i)).flatMap(s=>[s.title,s.takeaway,'Example: '+s.example,'Practice: '+s.question,'Answer: '+s.options[s.correct],'']), 'Practice results: '+correct+' / '+attempted,'Keep practising the topics you found difficult.'].join('\n');
}
