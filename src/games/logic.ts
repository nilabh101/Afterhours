export type LetterMark='correct'|'present'|'absent';
export function scoreReaction(signalAt:number,tappedAt:number){const elapsed=Math.max(0,tappedAt-signalAt);return Math.max(0,1000-elapsed)}
export function normalizeGuess(value:string){return value.normalize('NFKD').replace(/[^a-z]/gi,'').toUpperCase()}
export function isValidWordGuess(value:string,allowedWords?:ReadonlySet<string>){const guess=normalizeGuess(value);return /^[A-Z]{5}$/.test(guess)&&(!allowedWords||allowedWords.has(guess))}
export function getWordFeedback(guess:string,target:string):LetterMark[]{const g=normalizeGuess(guess),t=normalizeGuess(target),marks:LetterMark[]=Array(5).fill('absent');const remaining=new Map<string,number>();for(let i=0;i<5;i++){if(g[i]===t[i])marks[i]='correct';else remaining.set(t[i],(remaining.get(t[i])??0)+1)}for(let i=0;i<5;i++)if(marks[i]!=='correct'&&(remaining.get(g[i])??0)>0){marks[i]='present';remaining.set(g[i],remaining.get(g[i])!-1)}return marks}
export function matchesAnswer(guess:string,accepted:readonly string[]){const normalized=normalizeGuess(guess);return accepted.some(a=>normalizeGuess(a)===normalized)}
export function isEligibleAge(age:number){return Number.isInteger(age)&&age>=16&&age<=25}
export function matchingPair(firstId:string,secondId:string){return firstId!==secondId&&firstId.split(':')[0]===secondId.split(':')[0]}
export function clampTriviaChoice(index:number,optionCount:number){return Number.isInteger(index)&&index>=0&&index<optionCount}
