import { Pressable, Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon: Icon,
  style,
}) {
  const { colors, radius, spacing, typography } = useAppTheme();

  const backgroundColor =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
      ? colors.danger
      : variant === 'outline'
      ? `${colors.accent}1F` // relleno tenue: sin esto el botón se pierde contra el fondo, tanto claro como oscuro
      : 'transparent';

  // colors.accent (a diferencia de colors.primary) ya está calibrado distinto por tema:
  // más oscuro/saturado en claro, más brillante en oscuro — por eso da mejor contraste aquí.
  const borderColor = variant === 'outline' ? colors.accent : 'transparent';
  const textColor = variant === 'outline' || variant === 'text' ? colors.accent : colors.textOnPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderRadius: radius.md,
          paddingVertical: variant === 'text' ? spacing.xs : spacing.md - 2,
          paddingHorizontal: spacing.lg,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.content}>
          {Icon ? <Icon size={18} color={textColor} style={{ marginRight: spacing.xs }} /> : null}
          <Text style={[typography.button, { color: textColor, textAlign: 'center' }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
