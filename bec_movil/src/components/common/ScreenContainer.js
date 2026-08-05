import { View, Text, Image, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../../theme/ThemeContext';

export default function ScreenContainer({ title, headerRight, children, scroll = true, refreshControl }) {
  const { colors, spacing, typography } = useAppTheme();
  const Wrapper = scroll ? ScrollView : View;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      {title ? (
        <View style={[styles.header, { paddingHorizontal: spacing.lg, paddingTop: spacing.sm }]}>
          <View style={styles.titleRow}>
            <Image source={require('../../../assets/bec-logo.jpg')} style={[styles.logo, { marginRight: spacing.sm }]} />
            <Text style={[typography.h1, { color: colors.text }]}>{title}</Text>
          </View>
          {headerRight}
        </View>
      ) : null}
      {/* Sin esto, el teclado tapa los campos de abajo en formularios largos (Mi Perfil) —
          iOS necesita 'padding' explícito; Android ya lo resuelve solo con windowSoftInputMode. */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Wrapper
          style={{ flex: 1 }}
          contentContainerStyle={
            scroll ? { padding: spacing.lg, paddingBottom: spacing.xl } : { flex: 1 }
          }
          {...(scroll ? { refreshControl, keyboardShouldPersistTaps: 'handled' } : {})}
        >
          {children}
        </Wrapper>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
});
