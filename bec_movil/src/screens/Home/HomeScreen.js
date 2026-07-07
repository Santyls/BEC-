import { View, Text, ScrollView, Pressable, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { donations } from '../../data/donations';
import { myVolunteering, STATUS } from '../../data/volunteering';
import { news } from '../../data/news';
import Card from '../../components/common/Card';
import StatBox from '../../components/common/StatBox';

export default function HomeScreen({ navigation }) {
  const { colors, spacing, typography, isDark, toggleScheme } = useAppTheme();
  const { user, logout } = useAuth();

  const donationsCount = donations.length;
  const volunteeringAttended = myVolunteering.filter((v) => v.estado === STATUS.COMPLETADO).length;

  const confirmLogout = () => {
    Alert.alert('Cerrar sesión', '¿Deseas cerrar tu sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <View style={[styles.header, { paddingHorizontal: spacing.lg, paddingTop: spacing.sm }]}>
        <View>
          <Text style={[typography.small, { color: colors.textSecondary }]}>Bienvenido de nuevo</Text>
          <Text style={[typography.h1, { color: colors.text }]}>{user?.nombre ? `Hola, ${user.nombre}` : 'Hola'}</Text>
        </View>
        <View style={styles.headerIcons}>
          <Pressable onPress={toggleScheme} hitSlop={8} style={{ marginRight: spacing.md }}>
            <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={22} color={colors.text} />
          </Pressable>
          <Pressable onPress={confirmLogout} hitSlop={8}>
            <Ionicons name="log-out-outline" size={22} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xl }}>
        <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.md }]}>
          ¿Qué puedes hacer aquí?
        </Text>

        <View style={[styles.optionsRow, { gap: spacing.md, marginBottom: spacing.lg }]}>
          <Pressable style={styles.flex1} onPress={() => navigation.navigate('Donaciones')}>
            <Card>
              <Ionicons name="gift-outline" size={26} color={colors.primary} />
              <Text style={[typography.h3, { color: colors.text, marginTop: spacing.sm }]}>
                Mis Donaciones
              </Text>
              <Text style={[typography.small, { color: colors.textSecondary }]}>Ver historial</Text>
            </Card>
          </Pressable>
          <Pressable style={styles.flex1} onPress={() => navigation.navigate('Voluntariados')}>
            <Card>
              <Ionicons name="people-outline" size={26} color={colors.primary} />
              <Text style={[typography.h3, { color: colors.text, marginTop: spacing.sm }]}>
                Mis Voluntariados
              </Text>
              <Text style={[typography.small, { color: colors.textSecondary }]}>Ver participaciones</Text>
            </Card>
          </Pressable>
        </View>

        <View style={[styles.optionsRow, { gap: spacing.md, marginBottom: spacing.lg }]}>
          <StatBox icon="cube-outline" value={donationsCount} label="Donaciones realizadas" />
          <StatBox icon="ribbon-outline" value={volunteeringAttended} label="Voluntariados acudidos" />
        </View>

        <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.md }]}>Noticias BEC</Text>
        {news.map((item) => (
          <Card key={item.id} style={{ marginBottom: spacing.md }}>
            <Text style={[typography.small, { color: colors.primary, fontWeight: '600' }]}>
              {item.fecha}
            </Text>
            <Text style={[typography.h3, { color: colors.text, marginTop: 2 }]}>{item.titulo}</Text>
            <Text style={[typography.small, { color: colors.textSecondary, marginTop: 4 }]}>
              {item.resumen}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  optionsRow: {
    flexDirection: 'row',
  },
  flex1: {
    flex: 1,
  },
});
