import BottomBar from '@/components/bottom-bar';
import Header from '@/components/header';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../types';
import { GetAvailableCarsData, getAvailableCars } from '../src/dataconnect-generated';
import '../firebaseConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'SearchResults'>;
type Car = GetAvailableCarsData['cars'][number];

const toDateString = (value: string | Date): string => {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value; // already 'YYYY-MM-DD', use as-is
  }
  const d = typeof value === 'string' ? new Date(value) : value;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function SearchResultsScreen({ route, navigation }: Props) {
  const { location, startDate, endDate } = route.params;
  const [cars, setCars] = useState<Car[]>([]);

  useEffect(() => {
    getAvailableCars({
      startDate: toDateString(startDate),
      endDate: toDateString(endDate),
    })
      .then(({data}) => {setCars(data.cars)})
      .catch((error) => {
        console.error('Error fetching available cars:', error);
      });
  }, []);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Header/>
      <View style={{flex: 7}}>
      <View style={styles.bar}>
        <Text>{location || 'Any location'} · {startDate} → {endDate}</Text>
      </View>

      <FlatList
        style={styles.list}
        data={cars}
        keyExtractor={(car) => String(car.id)}
        contentContainerStyle={{ gap: 10 }}
        ListEmptyComponent={<Text>No cars found</Text>}
        renderItem={({ item }) => (
          <View style={[styles.card]}>
            <View style={styles.image} />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.model}</Text>
              <Text>{item.color}</Text>
            </View>
            <Text style={styles.price}>{item.pricePerDay} kr</Text>
          </View>
        )}
      />
      </View>
      <BottomBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: 'white' },
  logo: { 
    width: 50, 
    height: 50, 
    backgroundColor: '#D3D3D3', 
    margin: 10 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#D3D3D3',
    borderRadius: 10,
    marginHorizontal: 10,
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  barInput: { flex: 1, paddingVertical: 12 },
  icon: { width: 32, height: 32, backgroundColor: '#B0B0B0', borderRadius: 6 },
  list: { flex: 1, paddingHorizontal: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    backgroundColor: '#B0B0B0',
    borderRadius: 10,
  },
  price: { fontSize: 20, fontWeight: 'bold' },
  unavailable: { opacity: 0.4 },
  image: { width: 60, height: 60, backgroundColor: '#D3D3D3' },
  title: { fontWeight: 'bold', fontSize: 16 },
});