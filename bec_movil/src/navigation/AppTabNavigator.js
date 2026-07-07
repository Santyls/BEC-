import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useIsFocused } from '@react-navigation/native';
import { Home, User, Box, CalendarCheck } from 'lucide-react-native';
import HomeScreen from '../screens/Home/HomeScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import DonationsScreen from '../screens/Donations/DonationsScreen';
import VolunteeringScreen from '../screens/Volunteering/VolunteeringScreen';
import { useAppTheme } from '../theme/ThemeContext';

const Tab = createBottomTabNavigator();

const ICONS = {
  Inicio: Home,
  Perfil: User,
  Donaciones: Box,
  Voluntariados: CalendarCheck,
};

// Unmounts the screen (and any floating modal it owns) whenever the tab loses
// focus, so a modal opened in one tab can't stay visible after switching tabs.
function unmountOnBlur(Component) {
  return function UnmountOnBlurScreen(props) {
    const isFocused = useIsFocused();
    return isFocused ? <Component {...props} /> : null;
  };
}

const HomeTab = unmountOnBlur(HomeScreen);
const ProfileTab = unmountOnBlur(ProfileScreen);
const DonationsTab = unmountOnBlur(DonationsScreen);
const VolunteeringTab = unmountOnBlur(VolunteeringScreen);

export default function AppTabNavigator() {
  const { colors, typography } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: typography.button.fontFamily, fontSize: 11 },
        tabBarIcon: ({ color, size, focused }) => {
          const Icon = ICONS[route.name];
          return <Icon size={size} color={color} strokeWidth={focused ? 2.4 : 2} />;
        },
      })}
    >
      <Tab.Screen name="Inicio" component={HomeTab} />
      <Tab.Screen name="Perfil" component={ProfileTab} />
      <Tab.Screen name="Donaciones" component={DonationsTab} />
      <Tab.Screen name="Voluntariados" component={VolunteeringTab} />
    </Tab.Navigator>
  );
}
