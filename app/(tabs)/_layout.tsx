import { Tabs } from 'expo-router';
import { Compass, Gamepad2, House, UserRound, UsersRound } from 'lucide-react-native';
import { colors } from '../../src/theme';

export default function TabLayout() {
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.purple, tabBarInactiveTintColor: colors.muted, tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line, height: 72, paddingTop: 10, paddingBottom: 12 }, tabBarLabelStyle: { fontSize: 10, fontWeight: '600' } }}>
    <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
    <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: ({ color, size }) => <Compass color={color} size={size} /> }} />
    <Tabs.Screen name="play" options={{ title: 'Play', tabBarIcon: ({ color, size }) => <Gamepad2 color={color} size={size} /> }} />
    <Tabs.Screen name="friends" options={{ title: 'Friends', tabBarIcon: ({ color, size }) => <UsersRound color={color} size={size} /> }} />
    <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }} />
  </Tabs>;
}
