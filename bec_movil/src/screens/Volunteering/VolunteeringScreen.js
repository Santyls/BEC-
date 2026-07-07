import { useMemo, useState } from 'react';
import { View, Text, Pressable, Alert, StyleSheet } from 'react-native';
import { Plus, Calendar, CalendarCheck, XCircle } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { myVolunteering, availableVolunteering, STATUS } from '../../data/volunteering';
import ScreenContainer from '../../components/common/ScreenContainer';
import Card from '../../components/common/Card';
import FilterTabs from '../../components/common/FilterTabs';
import EmptyState from '../../components/common/EmptyState';
import FloatingModal from '../../components/common/FloatingModal';
import Button from '../../components/common/Button';

const FILTERS = ['Todos', 'Próximos', 'Completados'];

function statusColor(estado, colors) {
  if (estado === STATUS.COMPLETADO) return colors.success;
  if (estado === STATUS.CANCELADO) return colors.danger;
  return colors.accent;
}

function DateRow({ item, colors, typography }) {
  return (
    <View style={styles.dateRow}>
      <Calendar size={14} color={colors.textSecondary} />
      <Text style={[typography.small, { color: colors.textSecondary, marginLeft: 4 }]}>
        {item.fecha} · {item.hora}
      </Text>
    </View>
  );
}

function VolunteeringDetails({ item, colors, spacing, typography, onCancel }) {
  return (
    <View>
      <View style={[styles.badge, { backgroundColor: statusColor(item.estado, colors), alignSelf: 'flex-start' }]}>
        <Text style={[typography.small, { color: colors.textOnPrimary }]}>{item.estado}</Text>
      </View>
      <Text style={[typography.small, { color: colors.textSecondary, marginTop: spacing.sm }]}>
        Ubicación
      </Text>
      <Text style={[typography.body, { color: colors.text, marginBottom: spacing.sm }]}>{item.ubicacion}</Text>
      <Text style={[typography.small, { color: colors.textSecondary }]}>Fecha y hora</Text>
      <View style={{ marginBottom: spacing.sm }}>
        <DateRow item={item} colors={colors} typography={typography} />
      </View>
      <Text style={[typography.small, { color: colors.textSecondary }]}>Descripción</Text>
      <Text style={[typography.body, { color: colors.text }]}>{item.descripcion}</Text>

      {onCancel && item.estado === STATUS.PROXIMO ? (
        <View style={{ marginTop: spacing.lg }}>
          <Button title="Cancelar participación" variant="danger" icon={XCircle} onPress={() => onCancel(item)} />
        </View>
      ) : null}
    </View>
  );
}

export default function VolunteeringScreen() {
  const { colors, spacing, typography } = useAppTheme();
  const [filter, setFilter] = useState(FILTERS[0]);
  const [myList, setMyList] = useState(myVolunteering);
  const [selectedMine, setSelectedMine] = useState(null);
  const [signUpVisible, setSignUpVisible] = useState(false);
  const [selectedAvailable, setSelectedAvailable] = useState(null);

  const filtered = useMemo(() => {
    if (filter === 'Próximos') return myList.filter((v) => v.estado === STATUS.PROXIMO);
    if (filter === 'Completados') return myList.filter((v) => v.estado === STATUS.COMPLETADO);
    return myList;
  }, [filter, myList]);

  const handleConfirmSignUp = (item) => {
    Alert.alert('Confirmar inscripción', `¿Deseas inscribirte a "${item.titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Inscribirme',
        onPress: () => {
          setMyList((prev) => [{ ...item, estado: STATUS.PROXIMO }, ...prev]);
          setSelectedAvailable(null);
          setSignUpVisible(false);
          Alert.alert('¡Listo!', `Te inscribiste a "${item.titulo}".`);
        },
      },
    ]);
  };

  const handleCancelParticipation = (item) => {
    Alert.alert('Cancelar participación', `¿Deseas cancelar tu participación en "${item.titulo}"?`, [
      { text: 'No', style: 'cancel' },
      {
        text: 'Sí, cancelar',
        style: 'destructive',
        onPress: () => {
          setMyList((prev) =>
            prev.map((v) => (v.id === item.id ? { ...v, estado: STATUS.CANCELADO } : v))
          );
          setSelectedMine(null);
        },
      },
    ]);
  };

  return (
    <ScreenContainer title="Mis voluntariados">
      <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.md }]}>
        Gestiona tus participaciones
      </Text>

      <View style={[styles.filterRow, { marginBottom: spacing.md }]}>
        <FilterTabs options={FILTERS} value={filter} onChange={setFilter} />
      </View>

      <Button title="Inscribirme" variant="outline" icon={Plus} onPress={() => setSignUpVisible(true)} />

      <View style={{ marginTop: spacing.lg }}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="Aún no tienes voluntariados"
            subtitle="No hay voluntariados para el filtro seleccionado."
          />
        ) : (
          filtered.map((item) => (
            <Pressable key={item.id} onPress={() => setSelectedMine(item)}>
              <Card style={{ marginBottom: spacing.md }}>
                <View style={styles.cardTop}>
                  <Text style={[typography.h3, { color: colors.text, flex: 1 }]}>{item.titulo}</Text>
                  <View style={[styles.badge, { backgroundColor: statusColor(item.estado, colors) }]}>
                    <Text style={[typography.small, { color: colors.textOnPrimary }]}>{item.estado}</Text>
                  </View>
                </View>
                <Text style={[typography.small, { color: colors.textSecondary, marginTop: 4 }]}>
                  {item.ubicacion}
                </Text>
                <DateRow item={item} colors={colors} typography={typography} />
              </Card>
            </Pressable>
          ))
        )}
      </View>

      <FloatingModal visible={!!selectedMine} onClose={() => setSelectedMine(null)} title={selectedMine?.titulo}>
        {selectedMine ? (
          <VolunteeringDetails
            item={selectedMine}
            colors={colors}
            spacing={spacing}
            typography={typography}
            onCancel={handleCancelParticipation}
          />
        ) : null}
      </FloatingModal>

      <FloatingModal visible={signUpVisible} onClose={() => setSignUpVisible(false)} title="Voluntariados disponibles">
        <View>
          {availableVolunteering.map((item) => (
            <Pressable key={item.id} onPress={() => setSelectedAvailable(item)}>
              <Card style={{ marginBottom: spacing.md }}>
                <Text style={[typography.h3, { color: colors.text }]}>{item.titulo}</Text>
                <Text style={[typography.small, { color: colors.textSecondary, marginTop: 4 }]}>
                  {item.ubicacion}
                </Text>
                <DateRow item={item} colors={colors} typography={typography} />
                <Text style={[typography.button, { color: colors.accent, marginTop: 4 }]}>
                  Cupo disponible: {item.cupo}
                </Text>
              </Card>
            </Pressable>
          ))}
        </View>
      </FloatingModal>

      <FloatingModal
        visible={!!selectedAvailable}
        onClose={() => setSelectedAvailable(null)}
        title={selectedAvailable?.titulo}
      >
        {selectedAvailable ? (
          <View>
            <VolunteeringDetails
              item={selectedAvailable}
              colors={colors}
              spacing={spacing}
              typography={typography}
            />
            <View style={{ marginTop: spacing.lg }}>
              <Button title="Inscribirme" icon={Plus} onPress={() => handleConfirmSignUp(selectedAvailable)} />
            </View>
          </View>
        ) : null}
      </FloatingModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
});
