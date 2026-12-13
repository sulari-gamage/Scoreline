import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextLayoutEvent,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { minTouchTarget, spacing, typography, useThemedStyles, type ThemeColors } from '../../theme';

const DEFAULT_COLLAPSED_LINES = 6;

interface ExpandableTextProps {
  text: string;
  /** Lines shown before the reader taps "See more". */
  collapsedLines?: number;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Long text clamped to a few lines with a "See more" / "See less" toggle.
 * The toggle only appears when the text is actually longer than the clamp:
 * an invisible copy of the full text is laid out to count its lines.
 */
export function ExpandableText({
  text,
  collapsedLines = DEFAULT_COLLAPSED_LINES,
  style,
  containerStyle,
}: ExpandableTextProps) {
  const styles = useThemedStyles(makeStyles);
  const [expanded, setExpanded] = useState(false);
  const [isLong, setIsLong] = useState(false);

  // New text (e.g. another league) starts collapsed again.
  useEffect(() => {
    setExpanded(false);
  }, [text]);

  const measure = useCallback(
    (event: TextLayoutEvent) => {
      setIsLong(event.nativeEvent.lines.length > collapsedLines);
    },
    [collapsedLines],
  );

  const toggle = useCallback(() => setExpanded(value => !value), []);

  return (
    <View style={containerStyle}>
      <View>
        <Text style={style} numberOfLines={expanded ? undefined : collapsedLines}>
          {text}
        </Text>
        <View
          style={styles.measure}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          <Text style={style} onTextLayout={measure}>
            {text}
          </Text>
        </View>
      </View>
      {isLong ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          accessibilityLabel={expanded ? 'See less' : 'See more'}
          onPress={toggle}
          hitSlop={spacing.md}
          style={styles.toggle}
        >
          <Text style={[typography.label, styles.toggleText]}>{expanded ? 'See less' : 'See more'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  measure: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    opacity: 0,
    pointerEvents: 'none',
  },
  toggle: {
    alignSelf: 'flex-start',
    minHeight: minTouchTarget,
    justifyContent: 'center',
  },
  toggleText: {
    color: colors.primary,
  },
});
