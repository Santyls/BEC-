import { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, RefreshControl, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, Calendar, CalendarCheck, XCircle, MapPin, ChevronLeft } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { voluntariadosApi } from '../../api/voluntariadosApi';
import { alberguesApi } from '../../api/alberguesApi';
import { catalogosApi } from '../../api/catalogosApi';
import { ApiError } from '../../api/httpClient';
import { confirmar, mostrarMensaje } from '../../utils/alerts';
import ScreenContainer from '../../components/common/ScreenContainer';
import Card from '../../components/common/Card';
import FilterTabs from '../../components/common/FilterTabs';
import EmptyState from '../../components/common/EmptyState';
import FloatingModal from '../../components/common/FloatingModal';
import Button from '../../components/common/Button';

const FILTERS = ['Todos', 'Próximos', 'Completados'];
const TODOS_LOS_ESTADOS = 'Todos';
const CERCA_DE_MI = 'Cerca de mí';

const ESTADO_PROXIMO = 1;
const ESTADO_COMPLETADO = 2;
const ESTADO_CANCELADO = 3;
const NOMBRE_ESTADO = { [ESTADO_PROXIMO]: 'Próximo', [ESTADO_COMPLETADO]: 'Completado', [ESTADO_CANCELADO]: 'Cancelado' };

function statusColor(estadoId, colors) {
  if (estadoId === ESTADO_COMPLETADO) return colors.success;
  if (estadoId === ESTADO_CANCELADO) return colors.danger;
  return colors.accent;
}

function DateRow({ fecha, hora, colors, typography }) {
  return (
    <View style={styles.dateRow}>
      <Calendar size={14} color={colors.textSecondary} />
      <Text style={[typography.small, { color: colors.textSecondary, marginLeft: 4 }]}>
        {fecha} · {hora}
      </Text>
    </View>
  );
}

export default function VolunteeringScreen() {
  const { colors, spacing, typography } = useAppTheme();
  const { user } = useAuth();
  const [filter, setFilter] = useState(FILTERS[0]);

  const [inscripciones, setInscripciones] = useState([]);
  const [cargandoMias, setCargandoMias] = useState(true);
  const [errorMias, setErrorMias] = useState('');

  const [disponibles, setDisponibles] = useState([]);
  const [albergues, setAlbergues] = useState([]);
  const [nombresEstados, setNombresEstados] = useState({});
  const [cargandoDisponibles, setCargandoDisponibles] = useState(false);
  const [zonaFiltro, setZonaFiltro] = useState(TODOS_LOS_ESTADOS);

  const [selectedMine, setSelectedMine] = useState(null);
  const [signUpVisible, setSignUpVisible] = useState(false);
  // Vive DENTRO del mismo modal que la lista (no es un FloatingModal aparte): dos <Modal>
  // nativos abiertos a la vez no funcionan de forma confiable en Android/iOS — solo
  // parecía funcionar en el preview web, que sí soporta modales apilados.
  const [selectedAvailable, setSelectedAvailable] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const cargarMias = useCallback(async () => {
    setCargandoMias(true);
    setErrorMias('');
    try {
      setInscripciones(await voluntariadosApi.misInscripciones());
    } catch (e) {
      console.log('Error al cargar voluntariados:', e);
      setErrorMias('No fue posible cargar tus voluntariados. Desliza para reintentar.');
    } finally {
      setCargandoMias(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarMias();
    }, [cargarMias])
  );

  const abrirDisponibles = async () => {
    setSignUpVisible(true);
    setSelectedAvailable(null);
    setZonaFiltro(TODOS_LOS_ESTADOS);
    setCargandoDisponibles(true);
    try {
      const [listaVoluntariados, listaAlbergues, listaEstados] = await Promise.all([
        voluntariadosApi.disponibles(),
        alberguesApi.listar(),
        catalogosApi.estados(),
      ]);
      setDisponibles(listaVoluntariados);
      setAlbergues(listaAlbergues);
      setNombresEstados(Object.fromEntries(listaEstados.map((e) => [e.id, e.nombre])));
    } catch (e) {
      console.log('Error al cargar disponibles:', e);
      mostrarMensaje('Error', 'No fue posible cargar los voluntariados disponibles.');
    } finally {
      setCargandoDisponibles(false);
    }
  };

  const cerrarDisponibles = () => {
    setSignUpVisible(false);
    setSelectedAvailable(null);
  };

  const filtered = useMemo(() => {
    if (filter === 'Próximos') return inscripciones.filter((i) => i.estado_id === ESTADO_PROXIMO);
    if (filter === 'Completados') return inscripciones.filter((i) => i.estado_id === ESTADO_COMPLETADO);
    return inscripciones;
  }, [filter, inscripciones]);

  const albergueDe = useCallback((albergueId) => albergues.find((a) => a.id === albergueId) || null, [albergues]);

  const estadoIdUsuario = user.direccion?.estado_id ?? null;

  const disponiblesFiltrados = useMemo(() => {
    if (zonaFiltro !== CERCA_DE_MI) return disponibles;
    return disponibles.filter((v) => albergueDe(v.albergue_id)?.direccion?.estado_id === estadoIdUsuario);
  }, [disponibles, zonaFiltro, estadoIdUsuario, albergueDe]);

  const handleConfirmSignUp = (voluntariado) => {
    confirmar(
      'Confirmar inscripción',
      `¿Deseas inscribirte a "${voluntariado.nombre_programa}"?`,
      async () => {
        setProcesando(true);
        try {
          await voluntariadosApi.inscribirse(voluntariado.id);
          cerrarDisponibles();
          await cargarMias();
          mostrarMensaje('¡Listo!', `Te inscribiste a "${voluntariado.nombre_programa}".`);
        } catch (e) {
          mostrarMensaje('No se pudo inscribir', e instanceof ApiError ? e.message : 'Intenta de nuevo más tarde.');
        } finally {
          setProcesando(false);
        }
      },
      'Inscribirme'
    );
  };

  const handleCancelParticipation = (inscripcion) => {
    confirmar(
      'Cancelar participación',
      `¿Deseas cancelar tu participación en "${inscripcion.voluntariado.nombre_programa}"?`,
      async () => {
        setProcesando(true);
        try {
          await voluntariadosApi.cancelar(inscripcion.id);
          setSelectedMine(null);
          await cargarMias();
        } catch (e) {
          mostrarMensaje('No se pudo cancelar', e instanceof ApiError ? e.message : 'Intenta de nuevo más tarde.');
        } finally {
          setProcesando(false);
        }
      },
      'Sí, cancelar',
      true // destructivo: sí quita la participación
    );
  };

  return (
    <ScreenContainer
      title="Mis voluntariados"
      refreshControl={<RefreshControl refreshing={cargandoMias} onRefresh={cargarMias} tintColor={colors.primary} colors={[colors.primary]} />}
    >
      <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.md }]}>
        Gestiona tus participaciones
      </Text>

      <View style={[styles.filterRow, { marginBottom: spacing.md }]}>
        <FilterTabs options={FILTERS} value={filter} onChange={setFilter} />
      </View>

      <Button title="Inscribirme" variant="outline" icon={Plus} onPress={abrirDisponibles} />

      <View style={{ marginTop: spacing.lg }}>
        {cargandoMias && inscripciones.length === 0 ? (
          <ActivityIndicator color={colors.primary} />
        ) : errorMias ? (
          <Pressable onPress={cargarMias}>
            <Text style={[typography.small, { color: colors.danger }]}>{errorMias}</Text>
          </Pressable>
        ) : filtered.length === 0 ? (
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
                  <Text style={[typography.h3, { color: colors.text, flex: 1 }]}>{item.voluntariado.nombre_programa}</Text>
                  <View style={[styles.badge, { backgroundColor: statusColor(item.estado_id, colors) }]}>
                    <Text style={[typography.small, { color: colors.textOnPrimary }]}>{NOMBRE_ESTADO[item.estado_id]}</Text>
                  </View>
                </View>
                {item.voluntariado.ubicacion ? (
                  <Text style={[typography.small, { color: colors.textSecondary, marginTop: 4 }]}>
                    {item.voluntariado.ubicacion}
                  </Text>
                ) : null}
                <DateRow
                  fecha={item.voluntariado.fecha_programada}
                  hora={`${item.voluntariado.hora_inicio.slice(0, 5)} - ${item.voluntariado.hora_fin.slice(0, 5)}`}
                  colors={colors}
                  typography={typography}
                />
              </Card>
            </Pressable>
          ))
        )}
      </View>

      <FloatingModal visible={!!selectedMine} onClose={() => setSelectedMine(null)} title={selectedMine?.voluntariado.nombre_programa}>
        {selectedMine ? (
          <View>
            <View style={[styles.badge, { backgroundColor: statusColor(selectedMine.estado_id, colors), alignSelf: 'flex-start' }]}>
              <Text style={[typography.small, { color: colors.textOnPrimary }]}>{NOMBRE_ESTADO[selectedMine.estado_id]}</Text>
            </View>
            {selectedMine.voluntariado.ubicacion ? (
              <>
                <Text style={[typography.small, { color: colors.textSecondary, marginTop: spacing.sm }]}>Ubicación</Text>
                <Text style={[typography.body, { color: colors.text, marginBottom: spacing.sm }]}>
                  {selectedMine.voluntariado.ubicacion}
                </Text>
              </>
            ) : null}
            <Text style={[typography.small, { color: colors.textSecondary }]}>Fecha y hora</Text>
            <View style={{ marginBottom: spacing.sm }}>
              <DateRow
                fecha={selectedMine.voluntariado.fecha_programada}
                hora={`${selectedMine.voluntariado.hora_inicio.slice(0, 5)} - ${selectedMine.voluntariado.hora_fin.slice(0, 5)}`}
                colors={colors}
                typography={typography}
              />
            </View>
            <Text style={[typography.small, { color: colors.textSecondary }]}>Descripción</Text>
            <Text style={[typography.body, { color: colors.text }]}>{selectedMine.voluntariado.descripcion_requisitos}</Text>

            {selectedMine.estado_id === ESTADO_PROXIMO ? (
              <View style={{ marginTop: spacing.lg }}>
                <Button
                  title="Cancelar participación"
                  variant="danger"
                  icon={XCircle}
                  onPress={() => handleCancelParticipation(selectedMine)}
                  loading={procesando}
                  disabled={procesando}
                />
              </View>
            ) : null}
          </View>
        ) : null}
      </FloatingModal>

      {/* Un solo modal para "Voluntariados disponibles": la lista y el detalle son dos
          vistas dentro del mismo <Modal>, nunca dos <Modal> nativos abiertos a la vez. */}
      <FloatingModal
        visible={signUpVisible}
        onClose={cerrarDisponibles}
        title={selectedAvailable ? selectedAvailable.nombre_programa : 'Voluntariados disponibles'}
      >
        {cargandoDisponibles ? (
          <ActivityIndicator color={colors.primary} />
        ) : selectedAvailable ? (
          <View>
            <Pressable
              onPress={() => setSelectedAvailable(null)}
              style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}
            >
              <ChevronLeft size={18} color={colors.accent} />
              <Text style={[typography.button, { color: colors.accent }]}>Volver a la lista</Text>
            </Pressable>

            {selectedAvailable.ubicacion ? (
              <>
                <Text style={[typography.small, { color: colors.textSecondary }]}>Ubicación</Text>
                <Text style={[typography.body, { color: colors.text, marginBottom: spacing.sm }]}>
                  {selectedAvailable.ubicacion}
                </Text>
              </>
            ) : null}
            {albergueDe(selectedAvailable.albergue_id) ? (
              <>
                <Text style={[typography.small, { color: colors.textSecondary }]}>Albergue</Text>
                <Text style={[typography.body, { color: colors.text, marginBottom: spacing.sm }]}>
                  {albergueDe(selectedAvailable.albergue_id).nombre}
                  {nombresEstados[albergueDe(selectedAvailable.albergue_id)?.direccion?.estado_id]
                    ? ` · ${nombresEstados[albergueDe(selectedAvailable.albergue_id).direccion.estado_id]}`
                    : ''}
                </Text>
              </>
            ) : null}
            <Text style={[typography.small, { color: colors.textSecondary }]}>Fecha y hora</Text>
            <View style={{ marginBottom: spacing.sm }}>
              <DateRow
                fecha={selectedAvailable.fecha_programada}
                hora={`${selectedAvailable.hora_inicio.slice(0, 5)} - ${selectedAvailable.hora_fin.slice(0, 5)}`}
                colors={colors}
                typography={typography}
              />
            </View>
            <Text style={[typography.small, { color: colors.textSecondary }]}>Descripción</Text>
            <Text style={[typography.body, { color: colors.text }]}>{selectedAvailable.descripcion_requisitos}</Text>
            <View style={{ marginTop: spacing.lg }}>
              <Button
                title="Inscribirme"
                icon={Plus}
                onPress={() => handleConfirmSignUp(selectedAvailable)}
                loading={procesando}
                disabled={procesando}
              />
            </View>
          </View>
        ) : (
          <View>
            <View style={{ marginBottom: spacing.md }}>
              <FilterTabs options={[TODOS_LOS_ESTADOS, CERCA_DE_MI]} value={zonaFiltro} onChange={setZonaFiltro} />
              {!estadoIdUsuario ? (
                <Text style={[typography.tiny, { color: colors.textSecondary, marginTop: spacing.xs }]}>
                  Agrega tu dirección en Mi Perfil para poder filtrar por cercanía.
                </Text>
              ) : null}
            </View>

            {zonaFiltro === CERCA_DE_MI && !estadoIdUsuario ? (
              <EmptyState
                icon={MapPin}
                title="No tienes una dirección guardada"
                subtitle="Ve a Mi Perfil y captura tu dirección para ver voluntariados cerca de ti."
              />
            ) : disponiblesFiltrados.length === 0 ? (
              <Text style={[typography.small, { color: colors.textSecondary }]}>
                {zonaFiltro === CERCA_DE_MI
                  ? 'No hay voluntariados con cupo disponible en tu estado por el momento.'
                  : 'No hay voluntariados con cupo disponible por el momento.'}
              </Text>
            ) : (
              disponiblesFiltrados.map((item) => {
                const albergue = albergueDe(item.albergue_id);
                return (
                  <Pressable key={item.id} onPress={() => setSelectedAvailable(item)}>
                    <Card style={{ marginBottom: spacing.md }}>
                      <Text style={[typography.h3, { color: colors.text }]}>{item.nombre_programa}</Text>
                      {albergue ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                          <MapPin size={13} color={colors.textSecondary} />
                          <Text style={[typography.small, { color: colors.textSecondary, marginLeft: 4 }]}>
                            {albergue.nombre}
                            {nombresEstados[albergue.direccion?.estado_id] ? ` · ${nombresEstados[albergue.direccion.estado_id]}` : ''}
                          </Text>
                        </View>
                      ) : item.ubicacion ? (
                        <Text style={[typography.small, { color: colors.textSecondary, marginTop: 4 }]}>{item.ubicacion}</Text>
                      ) : null}
                      <DateRow
                        fecha={item.fecha_programada}
                        hora={`${item.hora_inicio.slice(0, 5)} - ${item.hora_fin.slice(0, 5)}`}
                        colors={colors}
                        typography={typography}
                      />
                      <Text style={[typography.button, { color: colors.accent, marginTop: 4 }]}>
                        {item.cupo_maximo ? `Cupo disponible: ${item.cupo_maximo - item.inscritos}` : 'Cupo sin límite'}
                      </Text>
                    </Card>
                  </Pressable>
                );
              })
            )}
          </View>
        )}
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
