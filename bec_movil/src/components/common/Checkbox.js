import { Pressable, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme/ThemeContext';

export default function Checkbox({ checked, onToggle, children }) {
  const { colors, radius, spacing, typography } = useAppTheme();

  return (
    <Pressable style={styles.row} onPress={onToggle} hitSlop={6}>
      <View
        style={[
          styles.box,
          {
            borderRadius: radius.sm - 2,
            borderColor: checked ? colors.primary : colors.border,
            backgroundColor: checked ? colors.primary : 'transparent',
            marginRight: spacing.sm,
          },
        ]}
      >
        {checked ? <Ionicons name="checkmark" size={14} color={colors.textOnPrimary} /> : null}
      </View>
      <Text style={[typography.small, { color: colors.text, flex: 1 }]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  box: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
});
