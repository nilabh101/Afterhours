import 'react-native-url-polyfill/auto';
import { createClient, processLock, SupportedStorage } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
const url=process.env.EXPO_PUBLIC_SUPABASE_URL;
const key=process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const secureStorage:SupportedStorage={getItem:async k=>SecureStore.getItemAsync(k),setItem:async(k,v)=>SecureStore.setItemAsync(k,v),removeItem:async k=>SecureStore.deleteItemAsync(k)};
export const supabaseConfigured=Boolean(url&&key);
export const supabase=supabaseConfigured?createClient(url!,key!,{auth:{storage:Platform.OS==='web'?undefined:secureStorage,flowType:'pkce',autoRefreshToken:true,persistSession:true,detectSessionInUrl:Platform.OS==='web',lock:processLock}}):null;
