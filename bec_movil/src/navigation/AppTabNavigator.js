import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/Home/HomeScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import DonationsScreen from '../screens/Donations/DonationsScreen';
import VolunteeringScreen from '../screens/Volunteering/VolunteeringScreen';
import { useAppTheme } from '../theme/ThemeContext';

const Tab = createBottomTabNavigator();

const ICONS = {
  Inicio: 'home',
  Perfil: 'person',
  Donaciones: 'gift',
  Voluntariados: 'people',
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
  const { colors } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={`${ICONS[route.name]}${focused ? '' : '-outline'}`} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Inicio" component={HomeTab} />
      <Tab.Screen name="Perfil" component={ProfileTab} />
      <Tab.Screen name="Donaciones" component={DonationsTab} />
      <Tab.Screen name="Voluntariados" component={VolunteeringTab} />
    </Tab.Navigator>
  );
}
