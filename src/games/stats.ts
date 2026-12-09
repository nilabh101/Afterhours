import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { applyRoundResult, emptyRoundStat } from './statsLogic';

export type GameStat=import('./statsLogic').RoundStat;
export type GameStatsState={byGame:Record<string,GameStat>;recordResult:(gameId:string,score:number,won:boolean,durationSeconds:number)=>void;resetStats:()=>void};
export const emptyGameStat=emptyRoundStat;

export const useGameStats=create<GameStatsState>()(persist((set)=>({
  byGame:{},
  recordResult:(gameId,score,won,durationSeconds)=>set(state=>{
    const previous=state.byGame[gameId]??emptyGameStat();
    return {byGame:{...state.byGame,[gameId]:applyRoundResult(previous,score,won,durationSeconds)}};
  }),
  resetStats:()=>set({byGame:{}}),
}),{name:'afterhours-solo-stats-v1',storage:createJSONStorage(()=>AsyncStorage),version:1}));
