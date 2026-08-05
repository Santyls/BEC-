import { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Heart, Shirt, Box } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { donacionesApi } from '../../api/donacionesApi';
import ScreenContainer from '../../components/common/ScreenContainer';
import Card from '../../components/common/Card';
import FilterTabs from '../../components/common/FilterTabs';
import EmptyState from '../../components/common/EmptyState';
import FloatingModal from '../../components/common/FloatingModal';

const TODAS = 'Todas las donaciones';

const CATEGORY_ICONS = {
  Ropa: Shirt,
  Alimentos: Heart,
};

function CategoryTag({ categoria, color, typography }) {
  const Icon = CATEGORY_ICONS[categoria] ?? Box;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Icon size={14} color={color} />
      <Text style={[typography.button, { color, marginLeft: 4 }]}>{categoria}</Text>
    </View>
  );
}

export default function DonationsScreen() {
  const { colors, spacing, typography } = useAppTheme();
  const [filter, setFilter] = useState(TODAS);
  const [selected, setSelected] = useState(null);
  const [donaciones, setDonaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const datos = await donacionesApi.misDonaciones();
      setDonaciones(datos);
    } catch (e) {
      console.log('Error al cargar donaciones:', e);
      setError('No fue posible cargar tus donaciones. Desliza para reintentar.');
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const categorias = useMemo(
    () => [TODAS, ...new Set(donaciones.map((d) => d.categoria.nombre))],
    [donaciones]
  );

  const filtradas = useMemo(
    () => (filter === TODAS ? donaciones : donaciones.filter((d) => d.categoria.nombre === filter)),
    [filter, donaciones]
  );

  return (
    <ScreenContainer
      title="Mis donaciones"
      refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} tintColor={colors.primary} colors={[colors.primary]} />}
    >
      <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.md }]}>
        Historial de aportaciones que has realizado a la comunidad
      </Text>

      <FilterTabs options={categorias} value={filter} onChange={setFilter} />

      <View style={{ marginTop: spacing.md }}>
        {cargando && donaciones.length === 0 ? (
          <ActivityIndicator color={colors.primary} />
        ) : error ? (
          <Pressable onPress={cargar}>
            <Text style={[typography.small, { color: colors.danger }]}>{error}</Text>
          </Pressable>
        ) : filtradas.length === 0 ? (
          <EmptyState
            icon={Box}
            title="Aún no has realizado donaciones"
            subtitle="No hay donaciones para el filtro seleccionado."
          />
        ) : (
          filtradas.map((item) => (
            <Pressable key={item.id} onPress={() => setSelected(item)}>
              <Card style={{ marginBottom: spacing.md }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <CategoryTag categoria={item.categoria.nombre} color={colors.accent} typography={typography} />
                  <Text style={[typography.tiny, { color: colors.textSecondary }]}>{item.fecha_donacion}</Text>
                </View>
                <Text style={[typography.h3, { color: colors.text, marginTop: 4 }]}>
                  {item.marca || item.condicion.nombre}
                </Text>
                <Text style={[typography.small, { color: colors.textSecondary, marginTop: 2 }]}>
                  {item.albergue?.nombre || 'Albergue no especificado'} · Cantidad: {item.cantidad} {item.unidad.nombre}
                </Text>
              </Card>
            </Pressable>
          ))
        )}
      </View>

      <FloatingModal visible={!!selected} onClose={() => setSelected(null)} title={selected?.marca || selected?.condicion.nombre}>
        {selected ? (
          <View>
            <View style={{ marginBottom: spacing.sm }}>
              <CategoryTag categoria={selected.categoria.nombre} color={colors.accent} typography={typography} />
            </View>
            <Text style={[typography.body, { color: colors.text, marginBottom: spacing.sm }]}>
              Condición: {selected.condicion.nombre}
            </Text>
            <Text style={[typography.small, { color: colors.textSecondary }]}>
              Albergue: {selected.albergue?.nombre || 'No especificado'}
            </Text>
            <Text style={[typography.small, { color: colors.textSecondary }]}>
              Cantidad: {selected.cantidad} {selected.unidad.nombre}
            </Text>
            <Text style={[typography.small, { color: colors.textSecondary }]}>
              Fecha: {selected.fecha_donacion}
            </Text>
          </View>
        ) : null}
      </FloatingModal>
    </ScreenContainer>
  );
}
