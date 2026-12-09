export function scoreReaction(signalAt:number,tappedAt:number){const elapsed=Math.max(0,tappedAt-signalAt);return Math.max(0,1000-elapsed)}
export function isValidWordGuess(value:string){return /^[a-z]{5}$/i.test(value)}
export function isEligibleAge(age:number){return Number.isInteger(age)&&age>=16&&age<=25}
export function matchingPair(first:string,second:string){return first===second}
