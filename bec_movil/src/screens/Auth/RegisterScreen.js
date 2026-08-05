import { useState } from 'react';
import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail, isEmpty } from '../../utils/validators';
import { mostrarMensaje } from '../../utils/alerts';
import TextField from '../../components/common/TextField';
import Button from '../../components/common/Button';
import Checkbox from '../../components/common/Checkbox';
import TermsModal from '../../components/auth/TermsModal';

const initialForm = {
  nombre: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  correo: '',
  password: '',
  confirmPassword: '',
};

export default function RegisterScreen({ navigation }) {
  const { colors, spacing, typography } = useAppTheme();
  const { register } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [termsVisible, setTermsVisible] = useState(false);
  const [cargando, setCargando] = useState(false);

  const setField = (field) => (text) => setForm((prev) => ({ ...prev, [field]: text }));

  const handleSubmit = async () => {
    const nextErrors = {};
    if (isEmpty(form.nombre)) nextErrors.nombre = 'El nombre es obligatorio.';
    if (isEmpty(form.apellidoPaterno)) nextErrors.apellidoPaterno = 'Campo obligatorio.';
    if (isEmpty(form.apellidoMaterno)) nextErrors.apellidoMaterno = 'Campo obligatorio.';
    if (isEmpty(form.correo)) nextErrors.correo = 'El correo es obligatorio.';
    else if (!isValidEmail(form.correo)) nextErrors.correo = 'Ingresa un correo electrónico válido.';
    if (isEmpty(form.password)) nextErrors.password = 'La contraseña es obligatoria.';
    else if (form.password.length < 6) nextErrors.password = 'Mínimo 6 caracteres.';
    if (isEmpty(form.confirmPassword)) nextErrors.confirmPassword = 'Confirma tu contraseña.';
    else if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Las contraseñas no coinciden.';
    if (!aceptaTerminos) nextErrors.terminos = 'Debes aceptar los términos y condiciones.';

    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    setCargando(true);
    const result = await register({ ...form, aceptaTerminos });
    setCargando(false);
    if (!result.success) {
      setFormError(result.error);
      return;
    }

    mostrarMensaje('Cuenta creada', 'Tu cuenta se registró correctamente. Ahora inicia sesión.', () =>
      navigation.navigate('Login')
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg }} keyboardShouldPersistTaps="handled">
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={8}
            style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}
          >
            <ChevronLeft size={18} color={colors.accent} />
            <Text style={[typography.button, { color: colors.accent }]}>Volver al inicio de sesión</Text>
          </Pressable>

          <Text style={[typography.h1, { color: colors.text, marginBottom: spacing.xs }]}>Crear cuenta</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
            Completa tus datos para unirte a la comunidad BEC.
          </Text>

          <TextField label="Nombre" value={form.nombre} onChangeText={setField('nombre')} error={errors.nombre} />
          <View style={styles.row}>
            <View style={styles.half}>
              <TextField
                label="Apellido paterno"
                value={form.apellidoPaterno}
                onChangeText={setField('apellidoPaterno')}
                error={errors.apellidoPaterno}
              />
            </View>
            <View style={styles.half}>
              <TextField
                label="Apellido materno"
                value={form.apellidoMaterno}
                onChangeText={setField('apellidoMaterno')}
                error={errors.apellidoMaterno}
              />
            </View>
          </View>
          <TextField
            label="Correo electrónico"
            placeholder="correo@gmail.com"
            value={form.correo}
            onChangeText={setField('correo')}
            error={errors.correo}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextField
            label="Contraseña"
            value={form.password}
            onChangeText={setField('password')}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
          />
          <TextField
            label="Confirmar contraseña"
            value={form.confirmPassword}
            onChangeText={setField('confirmPassword')}
            error={errors.confirmPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          <Checkbox checked={aceptaTerminos} onToggle={() => setAceptaTerminos((prev) => !prev)}>
            Acepto los términos y condiciones
          </Checkbox>
          {errors.terminos ? (
            <Text style={[typography.tiny, { color: colors.danger, marginTop: spacing.xs }]}>
              {errors.terminos}
            </Text>
          ) : null}
          <Pressable onPress={() => setTermsVisible(true)} style={{ marginTop: spacing.xs, marginBottom: spacing.md }}>
            <Text style={[typography.button, { color: colors.accent, textDecorationLine: 'underline' }]}>
              Ver términos y condiciones
            </Text>
          </Pressable>

          {formError ? (
            <Text style={[typography.small, { color: colors.danger, marginBottom: spacing.md }]}>
              {formError}
            </Text>
          ) : null}

          <Button title="Registrarse" onPress={handleSubmit} loading={cargando} disabled={cargando} />

          <View style={styles.footerRow}>
            <Text style={[typography.small, { color: colors.textSecondary }]}>¿Ya tienes cuenta? </Text>
            <Pressable onPress={() => navigation.navigate('Login')}>
              <Text style={[typography.button, { color: colors.accent }]}>
                Inicia sesión
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <TermsModal
        visible={termsVisible}
        onClose={() => setTermsVisible(false)}
        onAccept={() => setAceptaTerminos(true)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
});
