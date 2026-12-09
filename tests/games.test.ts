import { describe, expect, it } from 'vitest';
import { allowedWordGuesses, dailyWordFor, dailyWords, emojiClues, games, trivia } from '../src/games/registry';
import { clampTriviaChoice, getWordFeedback, isEligibleAge, isValidWordGuess, matchesAnswer, matchingPair, normalizeGuess, scoreReaction } from '../src/games/logic';
import { applyRoundResult, emptyRoundStat, rollupStats } from '../src/games/statsLogic';

describe('game catalogue data',()=>{
  it('registers five distinct, implemented solo game modes',()=>{
    expect(games).toHaveLength(5);
    expect(new Set(games.map(game=>game.mode)).size).toBe(5);
    expect(games.every(game=>game.id&&game.title&&game.description)).toBe(true);
  });
  it('provides valid daily answers and playable trivia and emoji rounds',()=>{
    for(const day of ['2026-12-09T00:00:00Z','2026-12-09T23:59:59Z'])expect(dailyWords).toContain(dailyWordFor(new Date(day)));
    expect(trivia.length).toBeGreaterThanOrEqual(3);
    expect(trivia.every(q=>q.a.length>=2&&q.correct>=0&&q.correct<q.a.length)).toBe(true);
    expect(emojiClues.length).toBeGreaterThanOrEqual(3);
    expect(emojiClues.every(clue=>clue.hint&&clue.accepted.length>0)).toBe(true);
  });
});

describe('reaction rush',()=>{
  it('scores faster reactions higher and never returns negative points',()=>{
    expect(scoreReaction(1000,1120)).toBe(880);
    expect(scoreReaction(1000,2100)).toBe(0);
    expect(scoreReaction(1000,900)).toBe(1000);
  });
});

describe('daily word',()=>{
  it('uses an allowed five-letter word and keeps the same UTC day stable',()=>{
    const today=new Date('2026-12-09T04:10:00Z');
    expect(dailyWordFor(today)).toBe(dailyWordFor(new Date('2026-12-09T23:59:59Z')));
    expect(isValidWordGuess(dailyWordFor(today),allowedWordGuesses)).toBe(true);
  });
  it('checks length, letters, and dictionary membership',()=>{
    expect(isValidWordGuess('NIGHT',allowedWordGuesses)).toBe(true);
    expect(isValidWordGuess('N1GHT',allowedWordGuesses)).toBe(false);
    expect(isValidWordGuess('ZZZZZ',allowedWordGuesses)).toBe(false);
    expect(isValidWordGuess('STAR',allowedWordGuesses)).toBe(false);
  });
  it('marks exact and misplaced letters with duplicate-letter accounting',()=>{
    expect(getWordFeedback('THING','NIGHT')).toEqual(['present','present','present','present','present']);
    expect(getWordFeedback('NINNY','NIGHT')).toEqual(['correct','correct','absent','absent','absent']);
  });
});

describe('trivia and emoji decode',()=>{
  it('rejects invalid trivia option indexes',()=>{
    expect(clampTriviaChoice(0,3)).toBe(true);expect(clampTriviaChoice(2,3)).toBe(true);
    expect(clampTriviaChoice(3,3)).toBe(false);expect(clampTriviaChoice(-1,3)).toBe(false);expect(clampTriviaChoice(1.5,3)).toBe(false);
  });
  it('normalizes punctuation, spacing and case for movie answers',()=>{
    expect(normalizeGuess('Spider-Man!')).toBe('SPIDERMAN');
    expect(matchesAnswer('spider man',emojiClues[2].accepted)).toBe(true);
    expect(matchesAnswer('The    Lion King',emojiClues[0].accepted)).toBe(true);
    expect(matchesAnswer('Frozen',emojiClues[1].accepted)).toBe(false);
  });
});

describe('memory match',()=>{
  it('requires two distinct card IDs with the same pair key',()=>{
    expect(matchingPair('moon:1','moon:2')).toBe(true);
    expect(matchingPair('moon:1','moon:1')).toBe(false);
    expect(matchingPair('moon:1','city:1')).toBe(false);
  });
});

describe('age eligibility rule',()=>{
  it('includes ages 16 and 25 but excludes outside and fractional ages',()=>{
    expect(isEligibleAge(16)).toBe(true);expect(isEligibleAge(25)).toBe(true);
    expect(isEligibleAge(15)).toBe(false);expect(isEligibleAge(26)).toBe(false);expect(isEligibleAge(16.5)).toBe(false);
  });
});

describe('local development statistics',()=>{
  it('counts rounds, wins, score, best score, time and last-played timestamp',()=>{
    const first=applyRoundResult(emptyRoundStat(),5,true,41,'2026-12-09T12:00:00Z');
    const second=applyRoundResult(first,0,false,-3,'2026-12-10T12:00:00Z');
    expect(second).toEqual({played:2,wins:1,bestScore:5,lastScore:0,totalScore:5,totalSeconds:41,lastPlayedAt:'2026-12-10T12:00:00Z'});
  });
  it('keeps the highest points score even when a round is not a win',()=>{
    const result=applyRoundResult(emptyRoundStat(),2,false,25,'2026-12-09T12:00:00Z');
    expect(result.wins).toBe(0);expect(result.bestScore).toBe(2);expect(result.lastScore).toBe(2);
  });
  it('rolls up stats and avoids a divide-by-zero win rate',()=>{
    expect(rollupStats({})).toEqual({played:0,wins:0,totalSeconds:0,totalScore:0,winRate:0});
    const stat=applyRoundResult(emptyRoundStat(),4,true,30,'2026-12-09T12:00:00Z');
    expect(rollupStats({memory:stat})).toEqual({played:1,wins:1,totalSeconds:30,totalScore:4,winRate:100});
  });
});
