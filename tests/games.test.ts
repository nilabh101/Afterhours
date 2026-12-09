import { describe, expect, it } from 'vitest';
import { isEligibleAge, isValidWordGuess, matchingPair, scoreReaction } from '../src/games/logic';
describe('Afterhours game rules',()=>{
 it('scores reaction time without negative scores',()=>{expect(scoreReaction(1000,1120)).toBe(880);expect(scoreReaction(1000,2000)).toBe(0)});
 it('accepts exactly five alphabetic letters for the word game',()=>{expect(isValidWordGuess('NIGHT')).toBe(true);expect(isValidWordGuess('star')).toBe(false);expect(isValidWordGuess('n1ght')).toBe(false)});
 it('matches only identical memory cards',()=>{expect(matchingPair('🌙','🌙')).toBe(true);expect(matchingPair('🌙','🎧')).toBe(false)});
 it('defines the inclusive eligible age range',()=>{expect(isEligibleAge(16)).toBe(true);expect(isEligibleAge(25)).toBe(true);expect(isEligibleAge(15)).toBe(false);expect(isEligibleAge(26)).toBe(false);expect(isEligibleAge(16.5)).toBe(false)});
});
