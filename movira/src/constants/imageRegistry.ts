import { ImageSourcePropType } from 'react-native';

export const APP_ICON = require('../../assets/icon.png');
export const ONBOARDING_HERO = require('../../assets/images/onboarding-hero.png');

export const DANCE_IMAGES: Record<string, ImageSourcePropType> = {
  bhangra: require('../../assets/images/bhangra.png'),
  garba: require('../../assets/images/garba.png'),
  bihu: require('../../assets/images/bihu.png'),
  lavani: require('../../assets/images/lavani.png'),
  ghoomar: require('../../assets/images/ghoomar.png'),
  sevillanas: require('../../assets/images/sevillanas.png'),
  samba: require('../../assets/images/samba.png'),
  dabke: require('../../assets/images/dabke.png'),
  tinikling: require('../../assets/images/tinikling.png'),
  hula: require('../../assets/images/hula.png'),
};

export function getDanceImage(imageKey: string): ImageSourcePropType {
  return DANCE_IMAGES[imageKey] || ONBOARDING_HERO;
}
