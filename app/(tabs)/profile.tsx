import { router } from 'expo-router';
import { LockKeyhole, Settings2, UserRound } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Action, Card, Eyebrow, Page, Title } from '../../src/components/ui';
import { emptyGameStat, useGameStats } from '../../src/games/stats';
import { rollupStats } from '../../src/games/statsLogic';
import { games } from '../../src/games/registry';
import { colors } from '../../src/theme';

export default function Profile(){
  const byGame=useGameStats(state=>state.byGame);
  const totals=rollupStats(byGame);
  return <Page><ScrollView contentContainerStyle={s.wrap}>
    <Eyebrow>YOUR SPACE</Eyebrow><Title>Profile.</Title>
    <Card style={s.center}><View style={s.avatar}><UserRound color={colors.purple} size={32}/></View><Text style={s.name}>Your story starts here.</Text><Text style={s.body}>Sign in to create a profile and choose what you share. Your solo game stats stay on this device.</Text><Action onPress={()=>router.push('/auth')} style={{marginTop:18}}><Text style={s.cta}>SIGN IN OR JOIN</Text></Action></Card>
    <View style={s.heading}><Eyebrow>YOUR PLAY STATS</Eyebrow><Text style={s.local}>LOCAL</Text></View>
    <View style={s.summary}><Stat value={String(totals.played)} label="ROUNDS"/><Stat value={String(totals.wins)} label="WINS"/><Stat value={`${totals.winRate}%`} label="WIN RATE"/><Stat value={formatMinutes(totals.totalSeconds)} label="PLAY TIME"/></View>
    {totals.played===0&&<Card><Text style={s.name}>Your stats start with your first round.</Text><Text style={s.body}>Play a game and your rounds, wins, best scores and time will be saved here, even after you close the app.</Text></Card>}
    {games.map(game=>{const stat=byGame[game.id]??emptyGameStat();return <Card key={game.id} style={s.gameCard}><View style={s.gameHeader}><Text style={s.gameName}>{game.title}</Text><Text style={s.played}>{stat.played} {stat.played===1?'ROUND':'ROUNDS'}</Text></View><View style={s.metrics}><Metric value={String(stat.wins)} label="WINS"/><Metric value={stat.played?`${Math.round(stat.wins/stat.played*100)}%`:'—'} label="WIN RATE"/><Metric value={stat.played?String(stat.bestScore):'—'} label="BEST SCORE"/><Metric value={stat.played?String(stat.lastScore):'—'} label="LAST SCORE"/></View>{stat.played>0&&<Text style={s.lastPlayed}>LAST PLAYED · {new Date(stat.lastPlayedAt??'').toLocaleDateString()}</Text>}</Card>})}
    <Card><View style={s.row}><LockKeyhole size={19} color={colors.green}/><View style={{flex:1}}><Text style={s.name}>Privacy first</Text><Text style={s.body}>These scores are private and stored locally. They are not leaderboard submissions.</Text></View></View></Card>
    <Card><View style={s.row}><Settings2 size={19} color={colors.purple}/><Text style={s.name}>Settings & accessibility</Text></View></Card>
  </ScrollView></Page>;
}
function Stat({value,label}:{value:string;label:string}){return <View style={s.stat}><Text style={s.statValue}>{value}</Text><Text style={s.statLabel}>{label}</Text></View>}
function Metric({value,label}:{value:string;label:string}){return <View style={s.metric}><Text style={s.metricValue}>{value}</Text><Text style={s.metricLabel}>{label}</Text></View>}
function formatMinutes(seconds:number){if(seconds<60)return`${seconds}s`;const mins=Math.floor(seconds/60);return mins<60?`${mins}m`:`${Math.floor(mins/60)}h ${mins%60}m`}
const s=StyleSheet.create({wrap:{gap:14,paddingBottom:30},center:{alignItems:'center',paddingVertical:28},avatar:{width:78,height:78,borderRadius:28,backgroundColor:'#282135',alignItems:'center',justifyContent:'center',marginBottom:15},name:{fontSize:16,color:colors.white,fontWeight:'800'},body:{fontSize:13,color:colors.muted,lineHeight:20,textAlign:'center',marginTop:7},cta:{color:'#180C21',fontWeight:'900',fontSize:12},row:{flexDirection:'row',gap:12,alignItems:'center'},heading:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:4},local:{fontSize:9,color:colors.green,letterSpacing:1.5,fontWeight:'900'},summary:{flexDirection:'row',gap:6},stat:{flex:1,paddingVertical:14,paddingHorizontal:5,borderWidth:1,borderColor:colors.line,borderRadius:17,backgroundColor:colors.surface,alignItems:'center'},statValue:{color:colors.white,fontSize:20,fontWeight:'900'},statLabel:{fontSize:7,color:colors.muted,fontWeight:'800',letterSpacing:.6,marginTop:5},gameCard:{gap:13},gameHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},gameName:{fontSize:15,color:colors.white,fontWeight:'800'},played:{fontSize:9,color:colors.muted,fontWeight:'800'},metrics:{flexDirection:'row',justifyContent:'space-between'},metric:{gap:4},metricValue:{fontSize:17,color:colors.purple,fontWeight:'900'},metricLabel:{fontSize:8,color:colors.muted,letterSpacing:.7,fontWeight:'700'},lastPlayed:{fontSize:9,color:colors.muted,letterSpacing:.7}});
