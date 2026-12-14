/**
 * AvatarDisplay — renders either a standard emoji avatar or a custom avatar,
 * with an optional flag (emoji or SVG) displayed as a small badge at the bottom-right.
 * Supports both single-image and sprite-sheet custom avatars.
 * Use this wherever avatar_emoji is displayed.
 */

import React from 'react';
import { Image, ImageSourcePropType, Text, TextStyle, View } from 'react-native';
import { CUSTOM_AVATAR_COMPONENTS, isCustomAvatar, isSpriteSheet } from '../lib/customAvatars';
import { CUSTOM_FLAG_COMPONENTS, isCustomFlag } from '../lib/customFlags';
import { getDisplayFlagEmoji } from '../lib/flagDisplay';

const FALLBACK_AVATAR = require('../../assets/avatars/explorer_male.png');

interface AvatarDisplayProps {
  avatarId: string;
  avatarFlag?: string;
  size?: number;
  style?: TextStyle;
  isConqueror?: boolean;
  /** Not owned yet: draw the avatar as a dark silhouette (Collection). */
  silhouette?: boolean;
}

export default function AvatarDisplay({ avatarId, avatarFlag, size = 32, style, isConqueror, silhouette }: AvatarDisplayProps) {
  const tint = silhouette ? { tintColor: '#1b1b2b' } : null;
  const FlagComponent = avatarFlag && isCustomFlag(avatarFlag)
    ? CUSTOM_FLAG_COMPONENTS[avatarFlag]
    : null;

  const flagSize = Math.round(size * 0.35);

  const flagBadge = avatarFlag && !silhouette
    ? FlagComponent
      ? <View style={{ position: 'absolute', bottom: -2, right: -2 }}><FlagComponent size={flagSize} /></View>
      : <Text style={{ position: 'absolute', bottom: -2, right: -2, fontSize: flagSize }}>{getDisplayFlagEmoji(avatarFlag)}</Text>
    : null;

  const starSize = Math.round(size * 0.4);
  const conquerorBadge = isConqueror && !silhouette ? (
    <Image
      source={require('../../assets/avatars/star.png')}
      style={{ position: 'absolute', top: -4, left: -4, width: starSize, height: starSize }}
      resizeMode="contain"
    />
  ) : null;

  const avatarEntry = isCustomAvatar(avatarId) ? CUSTOM_AVATAR_COMPONENTS[avatarId] : null;

  if (avatarEntry) {
    if (isSpriteSheet(avatarEntry)) {
      const { source, columns, index, aspectRatio, nudgeX, nudgeY, zoom } = avatarEntry;
      const z = zoom ?? 1;
      const imgWidth = size * columns * z;
      const imgHeight = imgWidth / aspectRatio;
      // Center the zoomed column in the clip window, then apply nudge
      const translateX = -size * z * index - size * (z - 1) / 2 + (nudgeX ?? 0) * size;
      const translateY = -(imgHeight - size) / 2 + (nudgeY ?? 0) * size;

      return (
        <View style={[{ width: size, height: size }, style]}>
          <View style={{ width: size, height: size, overflow: 'hidden', borderRadius: size / 2 }}>
            <Image
              source={source}
              style={{
                width: imgWidth,
                height: imgHeight,
                transform: [{ translateX }, { translateY }],
                ...tint,
              }}
            />
          </View>
          {conquerorBadge}
          {flagBadge}
        </View>
      );
    }

    return (
      <View style={[{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }, style]}>
        <Image source={avatarEntry as ImageSourcePropType} style={{ width: size, height: size, borderRadius: size / 2, ...tint }} />
        {conquerorBadge}
        {flagBadge}
      </View>
    );
  }

  // Legacy emoji avatar or unknown key — show explorer PNG fallback
  return (
    <View style={[{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }, style]}>
      <Image source={FALLBACK_AVATAR} style={{ width: size, height: size, borderRadius: size / 2 }} resizeMode="contain" />
      {conquerorBadge}
      {flagBadge}
    </View>
  );
}
