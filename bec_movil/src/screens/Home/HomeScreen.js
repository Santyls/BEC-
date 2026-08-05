import { useCallback, useState } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, RefreshControl, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sun, Moon, LogOut, Box, CalendarCheck, CalendarClock } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { donacionesApi } from '../../api/donacionesApi';
import { voluntariadosApi } from '../../api/voluntariadosApi';
import { noticiasApi } from '../../api/noticiasApi';
import { confirmar } from '../../utils/alerts';
import Card from '../../components/common/Card';
import StatBox from '../../components/common/StatBox';
import FloatingModal from '../../components/common/FloatingModal';

const ESTADO_COMPLETADO_ID = 2; // ver /catalogos/estados-inscripcion

export default function HomeScreen({ navigation }) {
  const { colors, spacing, typography, isDark, toggleScheme } = useAppTheme();
  const { user, logout } = useAuth();

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [donationsCount, setDonationsCount] = useState(0);
  const [volunteeringAttended, setVolunteeringAttended] = useState(0);
  const [noticias, setNoticias] = useState([]);
  const [noticiaSeleccionada, setNoticiaSeleccionada] = useState(null);

  const cargarResumen = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const [donaciones, inscripciones, listaNoticias] = await Promise.all([
        donacionesApi.misDonaciones(),
        voluntariadosApi.misInscripciones(),
        noticiasApi.listar(),
      ]);
      setDonationsCount(donaciones.length);
      setVolunteeringAttended(inscripciones.filter((i) => i.estado_id === ESTADO_COMPLETADO_ID).length);
      setNoticias(listaNoticias);
    } catch (e) {
      console.log('Error al cargar resumen:', e);
      setError('No fue posible cargar tu resumen. Desliza para reintentar.');
    } finally {
      setCargando(false);
    }
  }, []);

  // Home vive dentro del tab navigator: cambiar de pestaña no la desmonta, así que un
  // useEffect(() => {...}, []) normal no volvería a disparar si algo cambió en otra pestaña
  // (ej. cancelar un voluntariado) y el usuario regresa aquí.
  useFocusEffect(
    useCallback(() => {
      cargarResumen();
    }, [cargarResumen])
  );

  const confirmLogout = () => {
    confirmar('Cerrar sesión', '¿Deseas cerrar tu sesión?', logout, 'Cerrar sesión', true);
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
            {isDark ? <Sun size={22} color={colors.text} /> : <Moon size={22} color={colors.text} />}
          </Pressable>
          <Pressable onPress={confirmLogout} hitSlop={8}>
            <LogOut size={22} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xl }}
        refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargarResumen} tintColor={colors.primary} colors={[colors.primary]} />}
      >
        <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.md }]}>
          ¿Qué puedes hacer aquí?
        </Text>

        <View style={[styles.optionsRow, { gap: spacing.md, marginBottom: spacing.lg }]}>
          <Pressable style={styles.flex1} onPress={() => navigation.navigate('Donaciones')}>
            <Card>
              <Box size={26} color={colors.primary} />
              <Text style={[typography.h3, { color: colors.text, marginTop: spacing.sm }]}>
                Mis Donaciones
              </Text>
              <Text style={[typography.small, { color: colors.textSecondary }]}>Ver historial</Text>
            </Card>
          </Pressable>
          <Pressable style={styles.flex1} onPress={() => navigation.navigate('Voluntariados')}>
            <Card>
              <CalendarCheck size={26} color={colors.primary} />
              <Text style={[typography.h3, { color: colors.text, marginTop: spacing.sm }]}>
                Mis Voluntariados
              </Text>
              <Text style={[typography.small, { color: colors.textSecondary }]}>Ver participaciones</Text>
            </Card>
          </Pressable>
        </View>

        {cargando ? (
          <ActivityIndicator color={colors.primary} style={{ marginBottom: spacing.lg }} />
        ) : error ? (
          <Pressable onPress={cargarResumen}>
            <Text style={[typography.small, { color: colors.danger, marginBottom: spacing.lg }]}>{error}</Text>
          </Pressable>
        ) : (
          <View style={[styles.optionsRow, { gap: spacing.md, marginBottom: spacing.lg }]}>
            <StatBox icon={Box} value={donationsCount} label="Donaciones realizadas" />
            <StatBox icon={CalendarClock} value={volunteeringAttended} label="Voluntariados acudidos" />
          </View>
        )}

        <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.md }]}>Noticias BEC</Text>
        {noticias.map((item) => (
          <Pressable key={item.id} onPress={() => setNoticiaSeleccionada(item)}>
            <Card style={{ marginBottom: spacing.md }}>
              <Text style={[typography.button, { color: colors.accent }]}>
                {item.fecha}
              </Text>
              <Text style={[typography.h3, { color: colors.text, marginTop: 2 }]}>{item.titulo}</Text>
              <Text style={[typography.small, { color: colors.textSecondary, marginTop: 4 }]}>
                {item.resumen}
              </Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>

      <FloatingModal
        visible={!!noticiaSeleccionada}
        onClose={() => setNoticiaSeleccionada(null)}
        title={noticiaSeleccionada?.titulo}
      >
        {noticiaSeleccionada ? (
          <View>
            <Text style={[typography.tiny, { color: colors.accent, marginBottom: spacing.sm }]}>
              {noticiaSeleccionada.fecha}
            </Text>
            <Text style={[typography.body, { color: colors.text, lineHeight: 22 }]}>
              {noticiaSeleccionada.contenido}
            </Text>
          </View>
        ) : null}
      </FloatingModal>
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
