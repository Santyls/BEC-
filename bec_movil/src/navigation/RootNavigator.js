import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../theme/ThemeContext';
import AuthNavigator from './AuthNavigator';
import AppTabNavigator from './AppTabNavigator';

export default function RootNavigator() {
  const { isAuthenticated, initializing } = useAuth();
  const { colors } = useAppTheme();

  // Mientras se intenta restaurar la sesión guardada (token en secure-store), no se debe
  // mostrar Login por un instante y luego saltar a Home — eso se ve como un parpadeo.
  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return isAuthenticated ? <AppTabNavigator /> : <AuthNavigator />;
}
