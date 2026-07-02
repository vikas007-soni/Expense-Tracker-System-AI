import { View, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import React from 'react';
import CustomBox from './CustomBox';
import CustomText from './CustomText';
import { theme } from '../theme/theme';

type Props = {
  heading: string;
};

const Heading = ({ heading }: Props) => {
  return (
    <View style={styles.container}>
      <CustomBox style={{ mainBox: styles.headingBox }}>
        <CustomText style={styles.headingText}>
          {heading}
        </CustomText>
      </CustomBox>
    </View>
  );
};

const styles = StyleSheet.create<{
  container: ViewStyle;
  headingBox: ViewStyle;
  headingText: TextStyle;
}>({
  container: {
    marginVertical: theme.spacing.md,
  },

  headingBox: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
  },

  headingText: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.fontSize['2xl'],
    fontFamily: theme.typography.fontFamily.sans,
    fontWeight: '700',
  },
});

export default Heading;