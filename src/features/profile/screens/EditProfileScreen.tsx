import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { Button, Card, Screen, TextField } from '../../../components/ui';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import type { ProfileStackScreenProps } from '../../../navigation/types';
import { profileDetailsSaved } from '../profileSlice';
import { editProfileSchema, type EditProfileValues } from '../schemas';
import { selectDisplayUser } from '../selectors';

/**
 * Edit the name and email shown in the app. Changes are kept on this device,
 * because the demo sign-in service does not store profile changes.
 */
export function EditProfileScreen({ navigation }: ProfileStackScreenProps<'EditProfile'>) {
  const styles = useThemedStyles(makeStyles);
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectDisplayUser);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EditProfileValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      email: user?.email ?? '',
    },
    mode: 'onTouched',
  });

  const onSubmit = (values: EditProfileValues) => {
    if (!user) {
      return;
    }
    dispatch(profileDetailsSaved({ username: user.username, ...values }));
    navigation.goBack();
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="First name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.firstName?.message}
                autoComplete="name"
                textContentType="givenName"
              />
            )}
          />
          <Controller
            control={control}
            name="lastName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Last name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.lastName?.message}
                autoComplete="family-name"
                textContentType="familyName"
              />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
              />
            )}
          />

          <Text style={[typography.caption, styles.note]}>
            Changes are saved on this device only. Your sign-in details stay the same.
          </Text>

          <Button title="Save changes" onPress={handleSubmit(onSubmit)} />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    paddingVertical: spacing.lg,
  },
  card: {
    gap: spacing.lg,
  },
  note: {
    color: colors.textSecondary,
  },
});
