import { Pressable, View, Text, StyleSheet } from 'react-native';
import { Check } from 'lucide-react-native';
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
            borderColor: checked ? colors.accent : colors.border,
            backgroundColor: checked ? colors.accent : 'transparent',
            marginRight: spacing.sm,
          },
        ]}
      >
        {checked ? <Check size={14} color={colors.textOnPrimary} /> : null}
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
