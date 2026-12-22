import { NavigatorScreenParams } from '@react-navigation/native';
import { GalleryCategory, RegionType } from '../types/dance';

export type MainTabParamList = {
  Home: undefined;
  Explore:
    | {
        initialSearch?: string;
        initialCategoryId?: string;
        initialRegionType?: RegionType | 'All';
      }
    | undefined;
  Learn: { danceId?: string } | undefined;
  Saved: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  DanceDetail: { danceId: string };
  Gallery: { initialCategory?: GalleryCategory | 'All' } | undefined;
  Quiz: undefined;
  Settings: undefined;
};
