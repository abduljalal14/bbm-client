import React from 'react';
import { Image, StyleSheet, Text, TextStyle, View } from 'react-native';
import { parseMessageEmoticons } from '../assets/emoticons';

interface RichMessageTextProps {
  text: string;
  style?: TextStyle | TextStyle[];
  emoticonSize?: number;
}

/**
 * Renders chat text with classic BBM emoticon codes (e.g. :), =D, ;), *PARTY*)
 * replaced inline by the authentic BBM PNG emoticons.
 */
export const RichMessageText: React.FC<RichMessageTextProps> = ({
  text,
  style,
  emoticonSize = 20,
}) => {
  const tokens = parseMessageEmoticons(text);
  const hasEmoticon = tokens.some((t) => t.type === 'emoticon');

  if (!hasEmoticon) {
    return <Text style={style}>{text}</Text>;
  }

  return (
    <View style={styles.wrap}>
      {tokens.map((tok, idx) =>
        tok.type === 'emoticon' ? (
          <Image
            key={`${tok.emoticon.id}_${idx}`}
            source={tok.emoticon.source}
            style={{
              width: emoticonSize,
              height: emoticonSize,
              marginHorizontal: 1,
            }}
            resizeMode="contain"
          />
        ) : (
          <Text key={`txt_${idx}`} style={style}>
            {tok.value}
          </Text>
        )
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
});
