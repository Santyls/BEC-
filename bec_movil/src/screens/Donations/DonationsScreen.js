import { useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Heart, Shirt, Box } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { donations, CATEGORIES } from '../../data/donations';
import ScreenContainer from '../../components/common/ScreenContainer';
import Card from '../../components/common/Card';
import FilterTabs from '../../components/common/FilterTabs';
import EmptyState from '../../components/common/EmptyState';
import FloatingModal from '../../components/common/FloatingModal';

const FILTERS = ['Todas las donaciones', ...CATEGORIES];

const CATEGORY_ICONS = {
  Comida: Heart,
  Ropa: Shirt,
  Otro: Box,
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
  const [filter, setFilter] = useState(FILTERS[0]);
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(
    () => (filter === FILTERS[0] ? donations : donations.filter((d) => d.categoria === filter)),
    [filter]
  );

  return (
    <ScreenContainer title="Mis donaciones">
      <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.md }]}>
        Historial de aportaciones que has realizado a la comunidad
      </Text>

      <FilterTabs options={FILTERS} value={filter} onChange={setFilter} />

      <View style={{ marginTop: spacing.md }}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={Box}
            title="Aún no has realizado donaciones"
            subtitle="No hay donaciones para el filtro seleccionado."
          />
        ) : (
          filtered.map((item) => (
            <Pressable key={item.id} onPress={() => setSelected(item)}>
              <Card style={{ marginBottom: spacing.md }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <CategoryTag categoria={item.categoria} color={colors.accent} typography={typography} />
                  <Text style={[typography.tiny, { color: colors.textSecondary }]}>{item.fecha}</Text>
                </View>
                <Text style={[typography.h3, { color: colors.text, marginTop: 4 }]}>{item.objeto}</Text>
                <Text style={[typography.small, { color: colors.textSecondary, marginTop: 2 }]}>
                  {item.albergue} · Cantidad: {item.cantidad}
                </Text>
              </Card>
            </Pressable>
          ))
        )}
      </View>

      <FloatingModal visible={!!selected} onClose={() => setSelected(null)} title={selected?.objeto}>
        {selected ? (
          <View>
            <View style={{ marginBottom: spacing.sm }}>
              <CategoryTag categoria={selected.categoria} color={colors.accent} typography={typography} />
            </View>
            <Text style={[typography.body, { color: colors.text, marginBottom: spacing.sm }]}>
              {selected.descripcion}
            </Text>
            <Text style={[typography.small, { color: colors.textSecondary }]}>
              Albergue: {selected.albergue}
            </Text>
            <Text style={[typography.small, { color: colors.textSecondary }]}>
              Cantidad: {selected.cantidad}
            </Text>
            <Text style={[typography.small, { color: colors.textSecondary }]}>
              Fecha: {selected.fecha}
            </Text>
          </View>
        ) : null}
      </FloatingModal>
    </ScreenContainer>
  );
}
