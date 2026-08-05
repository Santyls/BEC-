import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, KeyRound, Building2, UserCog } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

/**
 * Pantalla informativa: el restablecimiento de contraseña NO es automático.
 *
 * Se decidió no mandar correos de recuperación: eso obliga a mantener
 * credenciales de un servidor SMTP, y para BEC el restablecimiento lo hace
 * personal identificado (recepción o administrador), que además verifica en
 * persona que quien lo pide sea realmente el titular de la cuenta.
 */
export default function ForgotPasswordScreen({ navigation }) {
  const { colors, spacing, typography, radius } = useAppTheme();

  const pasos = [
    {
      icono: Building2,
      titulo: 'Acude a un albergue BEC',
      detalle:
        'En recepción pueden restablecer tu contraseña al momento. Lleva una identificación con el mismo nombre con el que te registraste.',
    },
    {
      icono: UserCog,
      titulo: 'O contacta al administrador',
      detalle:
        'Si no puedes ir en persona, comunícate con el administrador del sistema para que genere una contraseña temporal.',
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}
        >
          <ChevronLeft size={18} color={colors.accent} />
          <Text style={[typography.button, { color: colors.accent }]}>Volver al inicio de sesión</Text>
        </Pressable>

        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: radius.lg,
            backgroundColor: `${colors.accent}1F`,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: spacing.md,
          }}
        >
          <KeyRound size={30} color={colors.accent} />
        </View>

        <Text style={[typography.h1, { color: colors.text, marginBottom: spacing.xs }]}>
          ¿Olvidaste tu contraseña?
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
          Por seguridad, las contraseñas de BEC solo las restablece personal autorizado. No enviamos
          códigos por correo.
        </Text>

        {pasos.map(({ icono: Icono, titulo, detalle }) => (
          <Card key={titulo} style={{ marginBottom: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: radius.md,
                  backgroundColor: `${colors.accent}1F`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: spacing.md,
                }}
              >
                <Icono size={20} color={colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.button, { color: colors.text, marginBottom: 2 }]}>{titulo}</Text>
                <Text style={[typography.small, { color: colors.textSecondary }]}>{detalle}</Text>
              </View>
            </View>
          </Card>
        ))}

        <Text
          style={[
            typography.small,
            { color: colors.textSecondary, marginBottom: spacing.lg, marginTop: spacing.xs },
          ]}
        >
          Una vez que te den una contraseña temporal, podrás cambiarla desde Mi Perfil.
        </Text>

        <Button title="Entendido" onPress={() => navigation.goBack()} />
      </ScrollView>
    </SafeAreaView>
  );
}
