import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { AppLogo, Button, Card, Screen, TextField } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { useRegisterMutation } from '../authApi';
import { PASSWORD_MIN_LENGTH, registerSchema, type RegisterFormValues } from '../schemas';

type RegisterField = keyof RegisterFormValues;

export function RegisterScreen({ navigation }: AuthStackScreenProps<'Register'>) {
  const styles = useThemedStyles(makeStyles);
  const [registerUser] = useRegisterMutation();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = async (values: RegisterFormValues) => {
    // confirmPassword is only for validation and is never sent to the server.
    const { firstName, lastName, email, username, password } = values;
    try {
      await registerUser({ firstName, lastName, email, username, password }).unwrap();
      // The sports API is a demo service: new accounts are not stored there, so they cannot sign in.
      Alert.alert(
        'Demo accounts only',
        'Accounts created here are not saved on the server. Sign in with the demo account emilys / emilyspass.',
      );
      navigation.navigate('Login');
    } catch (error) {
      setError('root', { message: getErrorMessage(error) });
    }
  };

  const field = (
    name: RegisterField,
    label: string,
    options: Partial<React.ComponentProps<typeof TextField>> = {},
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => (
        <TextField
          label={label}
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          error={errors[name]?.message}
          {...options}
        />
      )}
    />
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppLogo size={80} />
        <Card style={styles.card}>
          {field('firstName', 'First name', {
            placeholder: 'e.g. Emily',
            autoComplete: 'name',
            textContentType: 'givenName',
          })}
          {field('lastName', 'Last name', {
            placeholder: 'e.g. Johnson',
            autoComplete: 'family-name',
            textContentType: 'familyName',
          })}
          {field('email', 'Email', {
            placeholder: 'you@example.com',
            keyboardType: 'email-address',
            autoCapitalize: 'none',
            autoCorrect: false,
            autoComplete: 'email',
            textContentType: 'emailAddress',
          })}
          {field('username', 'Username', {
            placeholder: 'Letters, numbers and underscores',
            autoCapitalize: 'none',
            autoCorrect: false,
            autoComplete: 'username-new',
          })}
          {field('password', 'Password', {
            placeholder: `At least ${PASSWORD_MIN_LENGTH} characters, with a number`,
            secureTextEntry: true,
            autoCapitalize: 'none',
            autoCorrect: false,
            autoComplete: 'password-new',
            textContentType: 'newPassword',
          })}
          {field('confirmPassword', 'Confirm password', {
            placeholder: 'Re-enter your password',
            secureTextEntry: true,
            autoCapitalize: 'none',
            autoCorrect: false,
            textContentType: 'newPassword',
          })}

          {errors.root?.message ? (
            <Text style={[typography.caption, styles.formError]} accessibilityLiveRegion="polite">
              {errors.root.message}
            </Text>
          ) : null}

          <Button title="Create account" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
        </Card>

        <Button title="Back to sign in" variant="ghost" onPress={() => navigation.goBack()} />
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
  card: {
    gap: spacing.lg,
  },
  formError: {
    color: colors.danger,
  },
});
