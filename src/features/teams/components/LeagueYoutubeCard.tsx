import React, { useCallback } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {
  brandColors,
  minTouchTarget,
  radius,
  spacing,
  typography,
  useThemedStyles,
  type ThemeColors,
  useTheme,
} from '../../../theme';

interface LeagueYoutubeCardProps {
  leagueName: string;
  /** The league's official channel, already checked to be an HTTPS youtube.com link. */
  url: string;
}

/**
 * Card on the league page that opens the league's official YouTube channel,
 * in the YouTube app if installed, otherwise in the browser.
 */
export function LeagueYoutubeCard({ leagueName, url }: LeagueYoutubeCardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  const openChannel = useCallback(async () => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Could not open YouTube', 'Please check that a browser or the YouTube app is installed.');
    }
  }, [url]);

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Watch ${leagueName} on YouTube`}
      accessibilityHint="Opens the league's official YouTube channel outside the app"
      onPress={openChannel}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.logo}>
        <Feather name="play" size={22} color={brandColors.onYoutube} />
      </View>
      <View style={styles.text}>
        <Text style={[typography.label, styles.title]}>{`${leagueName} on YouTube`}</Text>
        <Text style={[typography.caption, styles.subtitle]}>Official highlights, news and interviews</Text>
      </View>
      <Feather name="external-link" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
  logo: {
    width: minTouchTarget,
    height: minTouchTarget * 0.72,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brandColors.youtube,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.textPrimary,
  },
  subtitle: {
    color: colors.textSecondary,
  },
});
