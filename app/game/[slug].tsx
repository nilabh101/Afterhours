import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, RotateCcw, Share2, Zap } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Action, Card, Eyebrow, Page, Title } from '../../src/components/ui';
import { dailyWordFor, emojiClues, games, trivia, allowedWordGuesses } from '../../src/games/registry';
import { getWordFeedback, isValidWordGuess, matchesAnswer, matchingPair, scoreReaction, type LetterMark } from '../../src/games/logic';
import { useGameStats } from '../../src/games/stats';
import { colors } from '../../src/theme';

type Phase='ready'|'playing'|'result';
type MemoryCard={id:string;face:string};
const faces=[['moon','🌙'],['city','🌃'],['headphones','🎧'],['gamepad','🎮']];

export default function GameScreen(){
  useKeepAwake();
  const {slug}=useLocalSearchParams<{slug:string}>();
  const game=games.find(item=>item.id===slug);
  const recordResult=useGameStats(state=>state.recordResult);
  const [phase,setPhase]=useState<Phase>('ready');
  const [score,setScore]=useState(0);
  const [resultTitle,setResultTitle]=useState('Round complete.');
  const [resultDetail,setResultDetail]=useState('');
  const [reaction,setReaction]=useState<'wait'|'go'>('wait');
  const [word,setWord]=useState('');
  const [targetWord,setTargetWord]=useState(()=>dailyWordFor());
  const [guesses,setGuesses]=useState<string[]>([]);
  const [wordMessage,setWordMessage]=useState('');
  const [questionIndex,setQuestionIndex]=useState(0);
  const [quizLocked,setQuizLocked]=useState(false);
  const [quizFeedback,setQuizFeedback]=useState<'correct'|'miss'|null>(null);
  const [emojiIndex,setEmojiIndex]=useState(0);
  const [answer,setAnswer]=useState('');
  const [puzzleFeedback,setPuzzleFeedback]=useState('');
  const [deck,setDeck]=useState<MemoryCard[]>(()=>shuffleDeck());
  const [selectedCards,setSelectedCards]=useState<string[]>([]);
  const [matchedCards,setMatchedCards]=useState<string[]>([]);
  const [moves,setMoves]=useState(0);
  const [elapsed,setElapsed]=useState(0);
  const runId=useRef(0);
  const recordedRun=useRef(-1);
  const startedAt=useRef(0);
  const signalAt=useRef(0);
  const memoryLock=useRef(false);
  const quizLock=useRef(false);
  const puzzleLock=useRef(false);
  const timerRef=useRef<ReturnType<typeof setTimeout>|null>(null);

  useEffect(()=>{
    if(phase!=='playing')return;
    const interval=setInterval(()=>setElapsed(Math.floor((Date.now()-startedAt.current)/1000)),250);
    return()=>clearInterval(interval);
  },[phase]);

  useEffect(()=>{
    if(phase!=='playing'||game?.mode!=='reaction')return;
    const delay=1000+Math.random()*2500;
    const timer=setTimeout(()=>{signalAt.current=Date.now();setReaction('go');Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)},delay);
    return()=>clearTimeout(timer);
  },[phase,game?.mode]);

  useEffect(()=>()=>{if(timerRef.current)clearTimeout(timerRef.current)},[]);

  const finish=useCallback((points:number,won:boolean,title:string,detail='')=>{
    if(recordedRun.current===runId.current)return;
    recordedRun.current=runId.current;
    const duration=Math.floor((Date.now()-startedAt.current)/1000);
    const safePoints=Math.max(0,Math.floor(points));
    setScore(safePoints);setResultTitle(title);setResultDetail(detail);setPhase('result');
    recordResult(game?.id??'unknown',safePoints,won,duration);
    if(won)Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },[game?.id,recordResult]);

  function start(){
    if(timerRef.current)clearTimeout(timerRef.current);
    runId.current+=1;setPhase('playing');setScore(0);setElapsed(0);startedAt.current=Date.now();
    setResultDetail('');setWord('');setWordMessage('');setGuesses([]);setTargetWord(dailyWordFor());
    setQuestionIndex(0);setQuizLocked(false);quizLock.current=false;setQuizFeedback(null);setEmojiIndex(0);setAnswer('');setPuzzleFeedback('');puzzleLock.current=false;
    setDeck(shuffleDeck());setSelectedCards([]);setMatchedCards([]);setMoves(0);memoryLock.current=false;setReaction('wait');
  }

  function tapReaction(){
    if(reaction==='wait'){
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      finish(0,false,'Too soon!','Wait for the purple signal next round.');return;
    }
    const ms=Math.max(0,Date.now()-signalAt.current);
    finish(scoreReaction(signalAt.current,Date.now()),true,'Nice reflexes.',`${ms} ms reaction time.`);
  }

  function submitWord(){
    const guess=word.trim().toUpperCase();
    if(!/^[A-Z]{5}$/.test(guess)){setWordMessage('Enter five letters to submit.');return}
    if(!isValidWordGuess(guess,allowedWordGuesses)){setWordMessage('That word is not in this round’s word list. Try a common five-letter word.');return}
    const next=[...guesses,guess];setGuesses(next);setWord('');setWordMessage('');
    const won=guess===targetWord;
    if(won)finish(7-next.length,true,'You found it!',`Solved in ${next.length} ${next.length===1?'guess':'guesses'}.`);
    else if(next.length>=6)finish(0,false,'Round complete.',`Today’s word was ${targetWord}.`);
  }

  function selectTrivia(index:number){
    if(quizLock.current||phase!=='playing')return;
    const current=trivia[questionIndex];if(!current)return;
    const correct=index===current.correct;const nextScore=score+(correct?1:0);
    quizLock.current=true;setQuizLocked(true);setQuizFeedback(correct?'correct':'miss');setScore(nextScore);
    timerRef.current=setTimeout(()=>{
      const nextIndex=questionIndex+1;
      if(nextIndex>=trivia.length)finish(nextScore,nextScore===trivia.length,nextScore===trivia.length?'Perfect round!':'Trivia complete.',`${nextScore} of ${trivia.length} correct.`);
      else{setQuestionIndex(nextIndex);setQuizFeedback(null);setQuizLocked(false);quizLock.current=false}
    },650);
  }

  function checkEmoji(){
    const clue=emojiClues[emojiIndex];if(!clue||puzzleLock.current)return;
    if(!matchesAnswer(answer,clue.accepted)){setPuzzleFeedback('Not quite. Check the clue and try again.');Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);return}
    puzzleLock.current=true;const nextScore=score+1;setScore(nextScore);setAnswer('');setPuzzleFeedback('Correct. Next clue…');
    if(emojiIndex===emojiClues.length-1)finish(nextScore,true,'Mystery solved!',`${nextScore} movie clues decoded.`);
    else timerRef.current=setTimeout(()=>{setEmojiIndex(index=>index+1);setPuzzleFeedback('');puzzleLock.current=false},450);
  }

  function flipCard(card:MemoryCard){
    if(memoryLock.current||phase!=='playing'||selectedCards.includes(card.id)||matchedCards.includes(card.id))return;
    const next=[...selectedCards,card.id];setSelectedCards(next);
    if(next.length<2)return;
    memoryLock.current=true;const nextMoves=moves+1;setMoves(nextMoves);
    if(matchingPair(next[0],next[1])){
      const allMatched=[...matchedCards,...next];setMatchedCards(allMatched);setSelectedCards([]);memoryLock.current=false;
      if(allMatched.length===deck.length)finish(4,true,'All pairs found!',`${nextMoves} moves · ${formatTime(elapsed)}.`);
    }else{
      timerRef.current=setTimeout(()=>{setSelectedCards([]);memoryLock.current=false},700);
    }
  }

  async function shareResult(){
    try{await Share.share({message:`I played ${game?.title??'AFTERHOURS'} and scored ${score}. Your turn?`})}
    catch{Alert.alert('Share unavailable','Your result is saved in your local game stats.')}
  }

  if(!game)return <Page><Eyebrow>GAME NOT FOUND</Eyebrow><Title>That game is not here.</Title><Action onPress={()=>router.replace('/(tabs)/play')}>BACK TO GAMES</Action></Page>;
  const wordRows=Array.from({length:6},(_,i)=>guesses[i]);
  const visibleFace=(card:MemoryCard)=>matchedCards.includes(card.id)||selectedCards.includes(card.id);

  return <Page><ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
    <Pressable accessibilityRole="button" accessibilityLabel="Back to games" onPress={()=>router.back()} style={s.back}><ArrowLeft color={colors.white}/><Text style={s.backText}>BACK TO PLAY</Text></Pressable>
    <Eyebrow>{game.genre} · SOLO MODE</Eyebrow><Title>{game.title}</Title><Text style={s.sub}>{game.description}</Text>

    {phase==='ready'&&<Card style={s.panel}><Text style={s.large}>{game.mode==='reaction'?'⚡':game.mode==='word'?'🔤':game.mode==='memory'?'🃏':'✨'}</Text><Text style={s.cardTitle}>Ready when you are.</Text><Text style={s.body}>{instructions(game.mode)}</Text><Action onPress={start}>START ROUND</Action></Card>}

    {phase==='playing'&&<Card style={s.panel}>
      {game.mode==='reaction'&&<Pressable accessibilityRole="button" accessibilityLabel={reaction==='go'?'Tap now':'Wait for the signal'} onPress={tapReaction} style={[s.reaction,{backgroundColor:reaction==='go'?'#8D43D5':'#241C2D'}]}><Zap color={reaction==='go'?colors.white:colors.yellow} size={42}/><Text style={s.reactText}>{reaction==='go'?'TAP NOW':'WAIT FOR IT…'}</Text></Pressable>}

      {game.mode==='word'&&<><Eyebrow>DAILY WORD · GUESS {guesses.length+1} OF 6</Eyebrow><View style={s.wordGrid}>{wordRows.map((guess,row)=>{const marks=guess?getWordFeedback(guess,targetWord):[];return <View key={row} style={s.wordRow}>{Array.from({length:5},(_,col)=><View key={col} style={[s.letterTile,guess?letterStyle(marks[col]):null]}><Text style={s.letterText}>{guess?.[col]??''}</Text></View>)}</View>})}</View><TextInput accessibilityLabel="Five letter word guess" value={word} onChangeText={v=>{setWord(v.replace(/[^a-z]/gi,'').slice(0,5));setWordMessage('')}} autoCapitalize="characters" autoCorrect={false} maxLength={5} returnKeyType="done" onSubmitEditing={submitWord} style={s.input} placeholder="TYPE A WORD" placeholderTextColor={colors.muted}/>{wordMessage? <Text accessibilityLiveRegion="polite" style={s.error}>{wordMessage}</Text>:null}<Action onPress={submitWord}>SUBMIT GUESS</Action></>}

      {game.mode==='trivia'&&<><Eyebrow>QUESTION {questionIndex+1} OF {trivia.length} · {score} CORRECT</Eyebrow><Text style={s.question}>{trivia[questionIndex]?.q}</Text>{trivia[questionIndex]?.a.map((option,index)=><Action key={option} secondary style={[s.option,quizFeedback&&index===trivia[questionIndex]?.correct?s.correctOption:quizFeedback&&quizFeedback==='miss'&&index!==trivia[questionIndex]?.correct&&quizLocked?s.mutedOption:null]} disabled={quizLocked} onPress={()=>selectTrivia(index)}>{option}</Action>)}{quizFeedback&&<Text accessibilityLiveRegion="polite" style={[s.feedback,quizFeedback==='correct'?s.good:s.error]}>{quizFeedback==='correct'?'Correct!':'Not that one — the answer is highlighted.'}</Text>}</>}

      {game.mode==='emoji'&&<><Eyebrow>MOVIE {emojiIndex+1} OF {emojiClues.length}</Eyebrow><Text style={s.emoji}>{emojiClues[emojiIndex]?.hint}</Text><TextInput accessibilityLabel="Movie guess" value={answer} onChangeText={v=>{setAnswer(v);setPuzzleFeedback('')}} autoCapitalize="words" autoCorrect={false} returnKeyType="done" onSubmitEditing={checkEmoji} style={s.input} placeholder="NAME THE MOVIE" placeholderTextColor={colors.muted}/>{puzzleFeedback? <Text accessibilityLiveRegion="polite" style={[s.feedback,puzzleFeedback.startsWith('Correct')?s.good:s.error]}>{puzzleFeedback}</Text>:null}<Action onPress={checkEmoji}>CHECK ANSWER</Action></>}

      {game.mode==='memory'&&<><View style={s.memoryHead}><Eyebrow>PAIRS {matchedCards.length/2} / {deck.length/2}</Eyebrow><Text style={s.timer}>{formatTime(elapsed)}  ·  {moves} MOVES</Text></View><View style={s.grid}>{deck.map(card=><Pressable key={card.id} accessibilityRole="button" accessibilityLabel={visibleFace(card)?`Card ${card.face}`:'Hidden card'} accessibilityState={{selected:visibleFace(card)}} onPress={()=>flipCard(card)} style={[s.tile,visibleFace(card)&&s.tileFace]}><Text style={s.tileText}>{visibleFace(card)?card.face:'✦'}</Text></Pressable>)}</View></>}
    </Card>}

    {phase==='result'&&<Card style={s.panel}><Text style={s.large}>{resultTitle.includes('Too soon')?'⚡':'🌙'}</Text><Text style={s.cardTitle}>{resultTitle}</Text><Text style={s.result}>{resultDetail||`Your score · ${score}`}</Text>{game.mode!=='memory'&&<Text style={s.score}>SCORE  {score}</Text>}<View style={s.row}><Action onPress={start}><View style={s.actionContent}><RotateCcw size={16} color="#180C21"/><Text style={s.actionText}>PLAY AGAIN</Text></View></Action><Action secondary onPress={()=>router.back()}>DONE</Action></View><Action secondary onPress={shareResult}><View style={s.actionContent}><Share2 size={16} color={colors.white}/><Text style={s.shareText}>SHARE RESULT</Text></View></Action><Text style={s.disclaimer}>LOCAL SOLO SCORE · NOT SUBMITTED TO A LEADERBOARD</Text></Card>}
  </ScrollView></Page>;
}

function instructions(mode:string){switch(mode){case'reaction':return'Tap only after the screen turns purple. An early tap ends the round. Your score rewards faster reactions.';case'word':return'Guess the daily five-letter word in six tries. Green letters are correct, gold letters are in the word but in the wrong place.';case'trivia':return'Three questions. Tap one answer each round. See the correct answer before the next question.';case'memory':return'Flip two cards at a time. Find all four pairs in as few moves as you can.';case'emoji':return'Decode three movie titles from original emoji clues. Answers ignore spaces and punctuation.';default:return'Play a quick round and beat your best.'}}
function shuffleDeck():MemoryCard[]{const cards=faces.flatMap(([key,face])=>[{id:`${key}:1`,face},{id:`${key}:2`,face}]);for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}return cards}
function formatTime(seconds:number){return`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`}
function letterStyle(mark:LetterMark){if(mark==='correct')return s.correctTile;if(mark==='present')return s.presentTile;return s.absentTile}

const s=StyleSheet.create({wrap:{gap:13,paddingBottom:32},back:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:14},backText:{color:colors.muted,fontSize:10,fontWeight:'800',letterSpacing:1},sub:{color:colors.muted,fontSize:14,marginBottom:10},panel:{gap:14,marginTop:8},large:{fontSize:56,textAlign:'center',marginVertical:10},cardTitle:{fontSize:20,fontWeight:'800',color:colors.white,textAlign:'center'},body:{color:colors.muted,lineHeight:21,textAlign:'center',marginBottom:8},reaction:{height:260,borderRadius:20,alignItems:'center',justifyContent:'center',gap:20},reactText:{color:colors.white,fontSize:22,fontWeight:'900',letterSpacing:1.5},wordGrid:{gap:7,alignItems:'center'},wordRow:{flexDirection:'row',gap:7},letterTile:{width:47,height:47,borderRadius:10,borderWidth:1,borderColor:colors.line,alignItems:'center',justifyContent:'center',backgroundColor:colors.raised},letterText:{fontSize:19,fontWeight:'900',color:colors.white},correctTile:{backgroundColor:'#27785B',borderColor:'#27785B'},presentTile:{backgroundColor:'#A36C16',borderColor:'#A36C16'},absentTile:{backgroundColor:'#34303A',borderColor:'#34303A'},input:{color:colors.white,borderWidth:1,borderColor:colors.line,borderRadius:14,padding:14,fontSize:16,textAlign:'center',letterSpacing:2,marginVertical:6},error:{color:colors.pink,fontSize:12,textAlign:'center',lineHeight:18},good:{color:colors.green},question:{fontSize:22,fontWeight:'800',color:colors.white,lineHeight:29},option:{marginTop:3},correctOption:{backgroundColor:'#1C4939',borderColor:colors.green},mutedOption:{opacity:.6},feedback:{fontSize:12,fontWeight:'700',textAlign:'center'},emoji:{fontSize:56,textAlign:'center',marginVertical:20},memoryHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},timer:{fontSize:11,color:colors.muted,fontVariant:['tabular-nums'],fontWeight:'700'},grid:{flexDirection:'row',flexWrap:'wrap',gap:10,justifyContent:'center'},tile:{width:'21%',aspectRatio:1,backgroundColor:colors.raised,borderRadius:14,alignItems:'center',justifyContent:'center',borderColor:colors.line,borderWidth:1},tileFace:{backgroundColor:'#30203E',borderColor:colors.purple},tileText:{fontSize:26,color:colors.purple},result:{color:colors.purple,fontSize:19,fontWeight:'900',textAlign:'center',marginBottom:4},score:{color:colors.white,fontSize:12,fontWeight:'800',textAlign:'center',letterSpacing:1},row:{flexDirection:'row',justifyContent:'center',gap:10},actionContent:{flexDirection:'row',alignItems:'center',gap:7},actionText:{color:'#180C21',fontWeight:'900',fontSize:11},shareText:{color:colors.white,fontWeight:'800',fontSize:11},disclaimer:{color:colors.muted,fontSize:9,textAlign:'center',letterSpacing:1,marginTop:5}});
