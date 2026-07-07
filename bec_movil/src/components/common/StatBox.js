import { View, Text, StyleSheet } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import Card from './Card';

export default function StatBox({ icon: Icon, value, label }) {
  const { colors, spacing, typography } = useAppTheme();

  return (
    <Card style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: colors.surfaceAlt }]}>
        <Icon size={20} color={colors.accent} />
      </View>
      <Text style={[typography.h1, { color: colors.text, marginTop: spacing.xs }]}>{value}</Text>
      <Text style={[typography.small, { color: colors.textSecondary }]}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
