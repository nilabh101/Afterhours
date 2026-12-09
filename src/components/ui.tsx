import { PropsWithChildren } from 'react';
import { Pressable, PressableProps, StyleSheet, Text, View, ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';
export function Page({ children, ...props }: PropsWithChildren<ViewProps>) { return <View {...props} style={[s.page, props.style]}>{children}</View>; }
export function Title({ children }: PropsWithChildren) { return <Text style={s.title}>{children}</Text>; }
export function Eyebrow({ children }: PropsWithChildren) { return <Text style={s.eyebrow}>{children}</Text>; }
export function Card({ children, style }: PropsWithChildren<{style?:object}>) { return <View style={[s.card, style]}>{children}</View>; }
export function Action({ children, onPress, secondary=false, ...props }: PropsWithChildren<PressableProps & {secondary?:boolean}>) { const {style,...rest}=props; return <Pressable accessibilityRole="button" onPress={onPress} {...rest} style={state=>[s.action,secondary&&s.secondary,state.pressed&&{opacity:.78},typeof style==='function'?style(state):style]}>{typeof children==='string'?<Text style={[s.actionText,secondary&&{color:colors.white}]}>{children}</Text>:children}</Pressable>; }
export function Glow({ children }: PropsWithChildren) { return <LinearGradient colors={['#332044','#1B1622','#17131D']} style={s.glow}>{children}</LinearGradient>; }
export const textStyles = StyleSheet.create({ heading:{fontSize:22,fontWeight:'800',color:colors.white}, body:{fontSize:14,lineHeight:21,color:colors.muted} });
const s=StyleSheet.create({page:{flex:1,backgroundColor:colors.bg,paddingHorizontal:20,paddingTop:18},title:{fontSize:31,fontWeight:'900',letterSpacing:-.8,color:colors.white},eyebrow:{fontSize:11,letterSpacing:1.8,fontWeight:'800',color:colors.purple,textTransform:'uppercase',marginBottom:8},card:{backgroundColor:colors.surface,borderColor:colors.line,borderWidth:1,borderRadius:20,padding:16},action:{backgroundColor:colors.purple,borderRadius:15,minHeight:50,alignItems:'center',justifyContent:'center',paddingHorizontal:18},secondary:{backgroundColor:colors.raised,borderColor:colors.line,borderWidth:1},actionText:{color:'#160C20',fontWeight:'800',fontSize:15},glow:{borderRadius:24,padding:20,borderWidth:1,borderColor:'#523267'}});
