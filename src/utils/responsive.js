// import { Dimensions, PixelRatio } from 'react-native';

// const { width, height } = Dimensions.get('window');

// // Based on iPhone 12 Pro dimensions (390 × 844)
// const guidelineBaseWidth = 390;
// const guidelineBaseHeight = 844;

// export const scale = size => (width / guidelineBaseWidth) * size;
// export const verticalScale = size => (height / guidelineBaseHeight) * size;
// export const moderateScale = (size, factor = 0.5) =>
//   size + (scale(size) - size) * factor;

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const guidelineBaseWidth = 375; // iPhone X width
const guidelineBaseHeight = 812; // iPhone X height

export const scale = size => (width / guidelineBaseWidth) * size;
export const verticalScale = size => (height / guidelineBaseHeight) * size;
export const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;

