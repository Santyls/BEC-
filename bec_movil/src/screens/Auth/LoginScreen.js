import { useState } from 'react';
import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail, isEmpty } from '../../utils/validators';
import TextField from '../../components/common/TextField';
import Button from '../../components/common/Button';

export default function LoginScreen({ navigation }) {
  const { colors, spacing, typography } = useAppTheme();
  const { login } = useAuth();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const handleSubmit = () => {
    const nextErrors = {};
    if (isEmpty(correo)) nextErrors.correo = 'El correo es obligatorio.';
    else if (!isValidEmail(correo)) nextErrors.correo = 'Ingresa un correo electrónico válido.';
    if (isEmpty(password)) nextErrors.password = 'La contraseña es obligatoria.';

    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    const result = login(correo, password);
    if (!result.success) {
      setFormError(result.error);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoWrap}>
            <View style={[styles.logoBadge, { backgroundColor: colors.primary }]}>
              <Ionicons name="earth" size={30} color={colors.textOnPrimary} />
            </View>
            <Text style={[typography.h2, { color: colors.primary, marginTop: spacing.xs }]}>BEC</Text>
          </View>

          <Text style={[typography.h1, { color: colors.text, textAlign: 'center', marginTop: spacing.lg }]}>
            Bienvenido
          </Text>
          <Text
            style={[
              typography.body,
              { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs, marginBottom: spacing.lg },
            ]}
          >
            Ingresa tus credenciales para acceder
          </Text>

          <TextField
            label="Correo electrónico"
            placeholder="tucorreo@ejemplo.com"
            value={correo}
            onChangeText={setCorreo}
            error={errors.correo}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextField
            label="Contraseña"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
          />

          <Pressable
            style={{ alignSelf: 'flex-end', marginBottom: spacing.md }}
            onPress={() =>
              Alert.alert('Recuperar contraseña', 'Esta función estará disponible próximamente.')
            }
          >
            <Text style={[typography.small, { color: colors.primary, fontWeight: '600' }]}>
              ¿Olvidaste tu contraseña?
            </Text>
          </Pressable>

          {formError ? (
            <Text style={[typography.small, { color: colors.danger, marginBottom: spacing.md }]}>
              {formError}
            </Text>
          ) : null}

          <Button title="Iniciar sesión" onPress={handleSubmit} />

          <View style={[styles.footerRow, { marginTop: spacing.lg }]}>
            <Text style={[typography.small, { color: colors.textSecondary, textAlign: 'center' }]}>
              ¿Aún no tienes cuenta?{' '}
            </Text>
            <Pressable onPress={() => navigation.navigate('Register')}>
              <Text style={[typography.small, { color: colors.primary, fontWeight: '700' }]}>
                Sé parte de esta comunidad y regístrate
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  logoWrap: {
    alignItems: 'center',
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    alignItems: 'center',
  },
});
