import { StyleSheet, View, ViewStyle } from 'react-native';
import React, { ReactNode } from 'react';
import { Box } from '@gluestack-ui/themed';
import CustomText from './CustomText';

type CustomBoxProps = {
  style?: any;
  children?: ReactNode;
};

const CustomBox: React.FC<CustomBoxProps> = ({ style = {}, children, ...props }) => {
  const dynamicMainBox: ViewStyle = {
    borderColor: style?.mainBox?.borderColor || 'black',
    backgroundColor: style?.mainBox?.backgroundColor || 'white',
  };

  const dynamicShadowBox: ViewStyle = {
    backgroundColor: style?.shadowBox?.backgroundColor || 'gray',
  };

  return (
    <View>
      <Box style={[styles.headingContainer, dynamicMainBox, style.styles]}>
        <View>
          {children}
        </View>
      </Box>

      <Box style={[styles.shadowContainer, dynamicShadowBox, style.styles]} />
    </View>
  );
};

export default CustomBox;

const styles = StyleSheet.create({
  headingContainer: {
    padding: 20,
    borderColor: 'black',
    borderWidth: 1,
    position: 'relative',
    backgroundColor: 'white',
  },
  textColor: {
    color: 'white',
  },
  shadowContainer: {
    position: 'absolute',
    top: 5,
    left: 5,
    right: -5,
    bottom: -5,
    backgroundColor: 'gray',
    zIndex: -1,
  },
});