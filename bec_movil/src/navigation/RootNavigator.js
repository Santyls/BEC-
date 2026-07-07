import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import AppTabNavigator from './AppTabNavigator';

export default function RootNavigator() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <AppTabNavigator /> : <AuthNavigator />;
}
