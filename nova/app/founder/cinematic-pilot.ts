import type { Row, Story } from './bulk-engine';

export const cinematicPilotRow:Row={
 id:'nova-cinematic-demo-6-beyond-earth-native',grade:6,subject:'Science',book:'NOVA Cinematic Preview',chapter:'Beyond Earth',topic:'Beyond Earth — cinematic preview (Hindi voice v2)',board:'NOVA supplementary',order:1000,
 source:'Original short sample of a documentary-style lesson, not the complete NCERT chapter.',
};
export const cinematicPilotStory:Story={
 title:'Beyond Earth — A Journey into Space',
 scenes:[
  {title:'A mystery above us',points:['What are those lights in the night sky?'],narration:'सोचो, रात में तुम छत पर बैठे हो। आसमान में चमकते बिंदु देखकर मन में सवाल उठता है, हमारी पृथ्वी के परे क्या है? चलो, आज अंतरिक्ष में उड़ते हैं।',visual:'cinema:rooftop'},
  {title:'Our tiny home',points:['Earth orbits the Sun.','The Sun is a star.'],narration:'यह है हमारा घर, पृथ्वी। अंतरिक्ष से यह एक नीला गोला दिखता है। पृथ्वी सूर्य के चारों ओर घूमती है। सूर्य एक तारा है, जो हमें रोशनी और गर्मी देता है।',visual:'cinema:earth'},
 ],
 study:{summary:'A short original Class 6 science documentary preview about Earth and the Sun; not the complete Beyond Earth chapter.',
 sections:[
  {title:'Sun and stars',body:'The Sun is a star that gives light and heat. सूर्य एक तारा है, जो हमें रोशनी और गर्मी देता है।'},
  {title:'Earth',body:'Earth is a planet. It orbits the Sun. अंतरिक्ष से पृथ्वी एक नीला गोला दिखाई देती है।'},
 ],
 practice:[{question:'Which object is a star: Earth or the Sun?',answer:'The Sun.'},{question:'What does Earth orbit?',answer:'The Sun.'},{question:'What does sunlight give us?',answer:'Light and heat.'}]},
};
export const cinematicPilotUrl='/cinema/beyond-earth-preview-native.mp4';
export const cinematicOriginalUrl='/cinema/beyond-earth-preview.mp4';
export const cinematicVoiceSamples={female:'/cinema/voice-female-hi.mp3',male:'/cinema/voice-male-hi.mp3'};
export const cinematicPilotPoster='/cinema/beyond-earth-poster.webp';
