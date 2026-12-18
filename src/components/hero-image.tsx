import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export default function HeroImage({ children, style }: Props) {
  return (
    <View style={[styles.image, style]}>
      <View style={styles.accent} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: '#E6EEE7',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  accent: {
    backgroundColor: '#D2E2D6',
    borderRadius: 230,
    height: 460,
    position: 'absolute',
    right: -210,
    top: -150,
    width: 460,
  },
});
