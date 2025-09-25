// import { Dimensions, PixelRatio } from 'react-native';

// const { width, height } = Dimensions.get('window');

// // Based on iPhone 12 Pro dimensions (390 × 844)
// const guidelineBaseWidth = 390;
// const guidelineBaseHeight = 844;

// export const scale = size => (width / guidelineBaseWidth) * size;
// export const verticalScale = size => (height / guidelineBaseHeight) * size;
// export const moderateScale = (size, factor = 0.5) =>
//   size + (scale(size) - size) * factor;

import { Dimensions, Platform, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Based on iPhone 14 Pro scale (390x844)
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

const scaleWidth = SCREEN_WIDTH / BASE_WIDTH;
const scaleHeight = SCREEN_HEIGHT / BASE_HEIGHT;

export const scale = (size) => {
  const newSize = size * scaleWidth;
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  } else {
    return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 2;
  }
};

export const verticalScale = (size) => {
  const newSize = size * scaleHeight;
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  } else {
    return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 2;
  }
};

export const moderateScale = (size, factor = 0.5) => {
  const newSize = size + (scale(size) - size) * factor;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

export const isSmallScreen = SCREEN_WIDTH < 375;
export const isLargeScreen = SCREEN_WIDTH > 414;
export const screenWidth = SCREEN_WIDTH;
export const screenHeight = SCREEN_HEIGHT;

