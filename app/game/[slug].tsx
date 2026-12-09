import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, RotateCcw, Zap } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Action, Card, Eyebrow, Page, Title } from '../../src/components/ui';
import { emojiClues, games, trivia } from '../../src/games/registry';
import { colors } from '../../src/theme';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { isValidWordGuess, matchingPair, scoreReaction } from '../../src/games/logic';

export default function GameScreen(){
 useKeepAwake(); const {slug}=useLocalSearchParams<{slug:string}>(); const game=games.find(g=>g.id===slug)??games[0];
 const [phase,setPhase]=useState<'ready'|'playing'|'result'>('ready'); const [score,setScore]=useState(0); const [reaction,setReaction]=useState<'wait'|'go'|'done'>('wait'); const [started,setStarted]=useState(0); const [word,setWord]=useState(''); const [guesses,setGuesses]=useState<string[]>([]); const [qi,setQi]=useState(0); const [pairs,setPairs]=useState<string[]>([]); const [matched,setMatched]=useState<string[]>([]); const [answer,setAnswer]=useState(''); const [emojiIndex,setEmojiIndex]=useState(0);
 const [deck,setDeck]=useState(()=>shuffleDeck());
 useEffect(()=>{if(phase==='playing'&&game.mode==='reaction'){const delay=1200+Math.random()*2600;const t=setTimeout(()=>{setStarted(Date.now());setReaction('go')},delay);return()=>clearTimeout(t)}},[phase,game.mode,score]);
 function finish(points:number){setScore(points);setPhase('result')}
 function start(){setPhase('playing');setScore(0);setGuesses([]);setQi(0);setPairs([]);setMatched([]);setAnswer('');setEmojiIndex(0);setDeck(shuffleDeck());if(game.mode==='reaction')setReaction('wait')}
 function tapReaction(){if(reaction==='wait'){setPhase('result');setScore(-1);Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);return}if(reaction==='go'){finish(scoreReaction(started,Date.now()));setReaction('done');Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}}
 function typeAnswer(v:string){setAnswer(v)}
 function submitWord(){if(!isValidWordGuess(word.trim()))return;const next=[...guesses,word.trim().toUpperCase()];setGuesses(next);if(word.trim().toUpperCase()==='NIGHT')finish(7-next.length);else if(next.length>=6)finish(0);setWord('')}
 function selectTrivia(i:number){const next=score+(trivia[qi].correct===i?1:0);if(qi===trivia.length-1)finish(next);else{setScore(next);setQi(qi+1)}}
 function selectEmoji(){if(answer.trim().toUpperCase()===emojiClues[emojiIndex].answer){if(emojiIndex===emojiClues.length-1)finish(emojiClues.length);else{setScore(score+1);setEmojiIndex(emojiIndex+1);setAnswer('')}}}
 function flip(i:number){if(pairs.length===2||matched.includes(deck[i]))return;const next=[...pairs,deck[i]];setPairs(next);if(next.length===2){if(matchingPair(next[0],next[1])){const nextMatched=[...matched,next[0]];setMatched(nextMatched);if(nextMatched.length===4)finish(4)}setTimeout(()=>setPairs([]),700)}}
 const revealed=(i:number)=>matched.includes(deck[i])||pairs.filter(x=>x===deck[i]).length>0;
 return <Page><ScrollView contentContainerStyle={s.wrap}>
 <Pressable onPress={()=>router.back()} style={s.back}><ArrowLeft color={colors.white}/><Text style={s.backText}>BACK TO PLAY</Text></Pressable>
 <Eyebrow>{game.genre} · SOLO MODE</Eyebrow><Title>{game.title}</Title><Text style={s.sub}>{game.description}</Text>
 {phase==='ready'&&<Card style={s.panel}><Text style={s.large}>{game.mode==='reaction'?'⚡':game.mode==='word'?'🔤':game.mode==='memory'?'🃏':'✨'}</Text><Text style={s.cardTitle}>Ready when you are.</Text><Text style={s.body}>{game.mode==='reaction'?'Tap the moment the screen turns neon. Tap early and the round ends.':game.mode==='word'?'Guess NIGHT in six tries. A keyboard hint arrives in a future round.':'Play through this original, offline-ready round. Your result stays on this device.'}</Text><Action onPress={start}>START ROUND</Action></Card>}
 {phase==='playing'&&<Card style={s.panel}>
 {game.mode==='reaction'&&<Pressable accessibilityRole="button" onPress={tapReaction} style={[s.reaction,{backgroundColor:reaction==='go'?'#8D43D5':'#241C2D'}]}><Zap color={reaction==='go'?colors.white:colors.yellow} size={42}/><Text style={s.reactText}>{reaction==='go'?'TAP NOW':'WAIT FOR IT…'}</Text></Pressable>}
 {game.mode==='word'&&<><Text style={s.cardTitle}>Guess the five-letter word</Text>{Array.from({length:6},(_,i)=><Text key={i} style={s.guess}>{guesses[i]??'＿ ＿ ＿ ＿ ＿'}</Text>)}<TextInput value={word} onChangeText={v=>setWord(v.replace(/[^a-z]/gi,'').slice(0,5))} autoCapitalize="characters" maxLength={5} style={s.input} placeholder="TYPE A WORD" placeholderTextColor={colors.muted}/><Action onPress={submitWord}>SUBMIT GUESS</Action></>}
 {game.mode==='trivia'&&<><Eyebrow>QUESTION {qi+1} OF {trivia.length}</Eyebrow><Text style={s.question}>{trivia[qi].q}</Text>{trivia[qi].a.map((a,i)=><Action key={a} secondary style={s.option} onPress={()=>selectTrivia(i)}>{a}</Action>)}</>}
 {game.mode==='emoji'&&<><Eyebrow>MOVIE {emojiIndex+1} OF {emojiClues.length}</Eyebrow><Text style={s.emoji}>{emojiClues[emojiIndex].hint}</Text><TextInput value={answer} onChangeText={typeAnswer} autoCapitalize="characters" style={s.input} placeholder="YOUR GUESS" placeholderTextColor={colors.muted}/><Action onPress={selectEmoji}>CHECK ANSWER</Action></>}
 {game.mode==='memory'&&<><Eyebrow>PAIRS FOUND · {matched.length} / 4</Eyebrow><View style={s.grid}>{deck.map((v,i)=><Pressable key={i} onPress={()=>flip(i)} style={s.tile}><Text style={s.tileText}>{revealed(i)?v:'✦'}</Text></Pressable>)}</View></>}
 </Card>}
 {phase==='result'&&<Card style={s.panel}><Text style={s.large}>{score<0?'⚡':'🌙'}</Text><Text style={s.cardTitle}>{score<0?'Too soon!':'Round complete.'}</Text><Text style={s.result}>{score<0?'Wait for the signal next time.':`Your score  ·  ${score}`}</Text><View style={s.row}><Action onPress={start}><RotateCcw size={16} color="#180C21"/> PLAY AGAIN</Action><Action secondary onPress={()=>router.back()}>DONE</Action></View><Text style={s.disclaimer}>LOCAL SOLO SCORE · NOT SUBMITTED TO A LEADERBOARD</Text></Card>}
 </ScrollView></Page>
}
const s=StyleSheet.create({wrap:{gap:13,paddingBottom:32},back:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:14},backText:{color:colors.muted,fontSize:10,fontWeight:'800',letterSpacing:1},sub:{color:colors.muted,fontSize:14,marginBottom:10},panel:{gap:14,marginTop:8},large:{fontSize:56,textAlign:'center',marginVertical:10},cardTitle:{fontSize:20,fontWeight:'800',color:colors.white,textAlign:'center'},body:{color:colors.muted,lineHeight:21,textAlign:'center',marginBottom:8},reaction:{height:260,borderRadius:20,alignItems:'center',justifyContent:'center',gap:20},reactText:{color:colors.white,fontSize:22,fontWeight:'900',letterSpacing:1.5},guess:{fontSize:18,color:colors.white,textAlign:'center',letterSpacing:5,marginVertical:1},input:{color:colors.white,borderWidth:1,borderColor:colors.line,borderRadius:14,padding:14,fontSize:16,textAlign:'center',letterSpacing:2,marginVertical:6},question:{fontSize:22,fontWeight:'800',color:colors.white,lineHeight:29},option:{marginTop:3},emoji:{fontSize:56,textAlign:'center',marginVertical:20},grid:{flexDirection:'row',flexWrap:'wrap',gap:10,justifyContent:'center'},tile:{width:'21%',aspectRatio:1,backgroundColor:colors.raised,borderRadius:14,alignItems:'center',justifyContent:'center',borderColor:colors.line,borderWidth:1},tileText:{fontSize:26,color:colors.purple},result:{color:colors.purple,fontSize:22,fontWeight:'900',textAlign:'center',marginBottom:8},row:{flexDirection:'row',justifyContent:'center',gap:10},disclaimer:{color:colors.muted,fontSize:9,textAlign:'center',letterSpacing:1,marginTop:8}});
function shuffleDeck(){const cards=['🌙','🌙','🌃','🌃','🎧','🎧','🎮','🎮'];for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}return cards}
