export type RoundStat={played:number;wins:number;bestScore:number;lastScore:number;totalScore:number;totalSeconds:number;lastPlayedAt:string|null};
export type StatsOverview={played:number;wins:number;totalSeconds:number;totalScore:number;winRate:number};
export const emptyRoundStat=():RoundStat=>({played:0,wins:0,bestScore:0,lastScore:0,totalScore:0,totalSeconds:0,lastPlayedAt:null});
export function applyRoundResult(previous:RoundStat,score:number,won:boolean,durationSeconds:number,at=new Date().toISOString()):RoundStat{
  const points=Math.max(0,Math.floor(Number.isFinite(score)?score:0));
  const seconds=Math.max(0,Math.floor(Number.isFinite(durationSeconds)?durationSeconds:0));
  return{played:previous.played+1,wins:previous.wins+(won?1:0),bestScore:Math.max(previous.bestScore,points),lastScore:points,totalScore:previous.totalScore+points,totalSeconds:previous.totalSeconds+seconds,lastPlayedAt:at};
}
export function rollupStats(byGame:Record<string,RoundStat>):StatsOverview{
  const stats=Object.values(byGame);const played=stats.reduce((sum,stat)=>sum+stat.played,0);const wins=stats.reduce((sum,stat)=>sum+stat.wins,0);
  return{played,wins,totalSeconds:stats.reduce((sum,stat)=>sum+stat.totalSeconds,0),totalScore:stats.reduce((sum,stat)=>sum+stat.totalScore,0),winRate:played?Math.round(wins/played*100):0};
}
