import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { AppLogo, Button, Card, Screen, TextField } from '../../../components/ui';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import { useAppDispatch } from '../../../store/hooks';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { signIn } from '../authThunks';
import { loginSchema, type LoginFormValues } from '../schemas';

export function LoginScreen({ navigation }: AuthStackScreenProps<'Login'>) {
  const styles = useThemedStyles(makeStyles);
  const dispatch = useAppDispatch();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = async (values: LoginFormValues) => {
    const result = await dispatch(signIn(values));
    // On success the auth status changes and the root navigator switches to the app.
    if (signIn.rejected.match(result)) {
      setError('root', { message: result.payload ?? 'Sign in failed. Please try again.' });
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppLogo size={120} />
        <Text style={[typography.title, styles.title]}>Welcome to Scoreline</Text>
        <Text style={[typography.body, styles.subtitle]}>
          Sign in to discover teams and save favourites.
        </Text>

        <Card style={styles.card}>
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Username"
                placeholder="Enter your username"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Password"
                placeholder="Enter your password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                showPasswordToggle
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={() => {
                  handleSubmit(onSubmit)();
                }}
              />
            )}
          />

          {errors.root?.message ? (
            <Text style={[typography.caption, styles.formError]} accessibilityLiveRegion="polite">
              {errors.root.message}
            </Text>
          ) : null}

          <Button title="Sign in" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
        </Card>

        <Button
          title="Create an account"
          variant="ghost"
          onPress={() => navigation.navigate('Register')}
        />
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.xl,
  },
  title: {
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
  card: {
    gap: spacing.lg,
  },
  formError: {
    color: colors.danger,
  },
});
