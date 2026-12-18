import type { ImageSourcePropType } from 'react-native';

const carImages: Record<string, ImageSourcePropType> = {
  camaro: require('../../assets/images/car-camaro.jpg'),
  compact: require('../../assets/images/car-compact.jpg'),
  sedan: require('../../assets/images/car-sedan.jpg'),
  sport: require('../../assets/images/car-sport.jpg'),
  suv: require('../../assets/images/car-suv.jpg'),
  tesla: require('../../assets/images/car-tesla.jpg'),
};

export function getCarImageSource(model: string, imageKey = model): ImageSourcePropType {
  const normalizedModel = model.toLowerCase();

  if (normalizedModel.includes('tesla') || normalizedModel.includes('model s') || normalizedModel.includes('model 3')) {
    return carImages.tesla;
  }
  if (normalizedModel.includes('camaro')) {
    return carImages.camaro;
  }
  if (normalizedModel.includes('mustang')) {
    return carImages.sport;
  }
  if (normalizedModel.includes('fiat') || normalizedModel.includes('mini') || normalizedModel.includes('500')) {
    return carImages.compact;
  }
  if (normalizedModel.includes('civic') || normalizedModel.includes('elantra')) {
    return carImages.compact;
  }
  if (
    normalizedModel.includes('camry') ||
    normalizedModel.includes('3 series') ||
    normalizedModel.includes('a4') ||
    normalizedModel.includes('c-class') ||
    normalizedModel.includes('altima')
  ) {
    return carImages.sedan;
  }
  if (normalizedModel.includes('suv') || normalizedModel.includes('explorer') || normalizedModel.includes('escape')) {
    return carImages.suv;
  }

  const fallbackImages = [
    carImages.sedan,
    carImages.compact,
    carImages.sport,
    carImages.suv,
    carImages.tesla,
    carImages.camaro,
  ];
  const hash = [...imageKey].reduce((value, character) => (value * 31 + character.charCodeAt(0)) >>> 0, 0);
  return fallbackImages[hash % fallbackImages.length];
}
