export type Clock={remainingMs:number;deadline:number|null};
export const newClock=(minutes:number):Clock=>({remainingMs:Math.max(1,Math.min(180,Math.floor(minutes)||25))*60000,deadline:null});
export const remaining=(clock:Clock,now:number)=>Math.max(0,clock.deadline===null?clock.remainingMs:clock.deadline-now);
export const resume=(clock:Clock,now:number):Clock=>({remainingMs:remaining(clock,now),deadline:now+remaining(clock,now)});
export const pause=(clock:Clock,now:number):Clock=>({remainingMs:remaining(clock,now),deadline:null});
export function displayTime(ms:number){const sec=Math.ceil(Math.max(0,ms)/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');}
