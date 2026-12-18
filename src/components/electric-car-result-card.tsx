import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getCarImageSource } from './car-image-source';

type Props = {
  model: string;
  year: number | null | undefined;
  color: string | null | undefined;
  pricePerDay: number;
  rentalDays: number;
  imageKey: string;
  onPress: () => void;
};

export default function ElectricCarResultCard({ model, year, color, pricePerDay, rentalDays, imageKey, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${model}, ${pricePerDay} DKK per day`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.mainRow}>
        <Image
          source={getCarImageSource(model, imageKey)}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.details}>
          <Text style={styles.title} numberOfLines={1}>
            {model}
          </Text>
          <View style={styles.detailRow}>
            <Ionicons name="flash" size={12} color="#315E4A" />
            <Text style={styles.detailText}>{year} · {color || 'Color not specified'}</Text>
          </View>
          <Text style={styles.availability}>Available for your dates</Text>
        </View>
      </View>
      <View style={styles.priceRow}>
        <Text style={styles.totalPrice}>
          {pricePerDay * rentalDays} DKK total · {rentalDays} {rentalDays === 1 ? 'day' : 'days'}
        </Text>
        <Text style={styles.dailyPrice}>{pricePerDay} DKK / day</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DFE4DD',
    borderRadius: 19,
    borderWidth: 1,
    marginBottom: 10,
    padding: 11,
  },
  pressed: {
    opacity: 0.82,
  },
  mainRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  image: {
    backgroundColor: '#DDE2E2',
    borderRadius: 12,
    height: 88,
    width: 118,
  },
  details: {
    flex: 1,
    gap: 5,
    minWidth: 0,
  },
  title: {
    color: '#263A32',
    fontSize: 16,
    fontWeight: '500',
  },
  detailRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  detailText: {
    color: '#7D8983',
    fontSize: 11,
  },
  availability: {
    color: '#7D8983',
    fontSize: 11,
  },
  priceRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  totalPrice: {
    color: '#7D8983',
    fontSize: 11,
  },
  dailyPrice: {
    color: '#263A32',
    fontSize: 15,
    fontWeight: '700',
  },
});
