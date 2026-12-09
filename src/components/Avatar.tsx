import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { BBM_DEFAULT_AVATARS } from '../assets/bbmAssets';
import { BBM_PALETTE } from '../theme/colors';
import { AvailabilityStatus } from '../types/bbm';

interface AvatarProps {
  name: string;
  color: string;
  avatarIndex?: number;
  size?: number;
  status?: AvailabilityStatus;
  square?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  color,
  avatarIndex,
  size = 46,
  status,
  square = false,
}) => {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const dotColor =
    status === 'available'
      ? BBM_PALETTE.statusOnline
      : status === 'busy'
        ? BBM_PALETTE.statusBusy
        : BBM_PALETTE.warningOrange;

  const avatarSource =
    avatarIndex !== undefined &&
    avatarIndex >= 0 &&
    avatarIndex < BBM_DEFAULT_AVATARS.length
      ? BBM_DEFAULT_AVATARS[avatarIndex]
      : undefined;

  const borderRadius = square ? 6 : size / 2;

  return (
    <View style={{ width: size, height: size }}>
      {avatarSource ? (
        <Image
          source={avatarSource}
          style={[
            styles.image,
            {
              width: size,
              height: size,
              borderRadius,
            },
          ]}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.base,
            {
              width: size,
              height: size,
              borderRadius,
              backgroundColor: color,
            },
          ]}
        >
          <Text
            style={[
              styles.initials,
              { fontSize: Math.max(12, Math.round(size * 0.36)) },
            ]}
          >
            {initials || '?'}
          </Text>
        </View>
      )}
      {status && (
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: dotColor,
              width: Math.max(10, Math.round(size * 0.25)),
              height: Math.max(10, Math.round(size * 0.25)),
              borderRadius: Math.max(5, Math.round(size * 0.13)),
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.12)',
  },
  image: {
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
  },
  initials: {
    color: '#ffffff',
    fontWeight: '700',
  },
  statusDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
});
