import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';

export default function FilterTabs({ options, value, onChange }) {
  const { colors, radius, spacing, typography } = useAppTheme();

  return (
    <View style={[styles.wrap, { gap: spacing.xs }]}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[
              styles.pill,
              {
                borderRadius: radius.pill,
                backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                borderColor: selected ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                typography.small,
                { color: selected ? colors.textOnPrimary : colors.textSecondary, fontWeight: '600' },
              ]}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pill: {
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 8,
  },
});
