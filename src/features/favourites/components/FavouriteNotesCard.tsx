import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { Button, Card, TextField } from '../../../components/ui';
import {
  choosePhotoFromLibrary,
  openAppSettings,
  takePhoto,
  type PickPhotoResult,
} from '../../../services/camera/photoPicker';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { minTouchTarget, radius, spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import { favouriteDetailsUpdated } from '../favouritesSlice';
import { selectFavouriteNotes } from '../selectors';
import type { FavouriteKind } from '../types';
import { MAX_NOTE_LENGTH, noteSchema } from '../validation';

/** The word used for each kind of favourite in the card's text. */
const SUBJECT: Record<FavouriteKind, string> = {
  leagues: 'league',
  teams: 'team',
  players: 'player',
};

interface FavouriteNotesCardProps {
  kind: FavouriteKind;
  /** League, team or player ID, matching the kind. */
  id: string;
}

/**
 * Personal note and photo for a saved league, team or player. Renders nothing
 * when the item is not a favourite, because notes are only kept for favourites.
 */
export function FavouriteNotesCard({ kind, id }: FavouriteNotesCardProps) {
  const styles = useThemedStyles(makeStyles);
  const dispatch = useAppDispatch();
  const entry = useAppSelector(selectFavouriteNotes(kind, id));
  const subject = SUBJECT[kind];
  const [noteDraft, setNoteDraft] = useState(entry?.note ?? '');
  const [noteError, setNoteError] = useState<string | undefined>();
  const [isSaved, setIsSaved] = useState(false);

  if (!entry) {
    return null;
  }

  const saveNote = () => {
    // Validate before saving so the stored note always meets the length limit.
    const result = noteSchema.safeParse(noteDraft);
    if (!result.success) {
      setNoteError(result.error.issues[0]?.message ?? 'The note is not valid.');
      setIsSaved(false);
      return;
    }

    setNoteError(undefined);
    setNoteDraft(result.data);
    dispatch(favouriteDetailsUpdated({ kind, id, note: result.data }));
    setIsSaved(true);
  };

  const applyPhotoResult = (result: PickPhotoResult) => {
    switch (result.status) {
      case 'ok':
        dispatch(favouriteDetailsUpdated({ kind, id, photoUri: result.photoUri }));
        return;
      case 'cancelled':
        return;
      case 'denied':
        Alert.alert('Permission needed', `Allow camera access to take a photo for this ${subject}.`);
        return;
      case 'blocked':
        Alert.alert('Permission blocked', 'Enable camera access in Settings to take a photo.', [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => {
              openAppSettings();
            },
          },
        ]);
        return;
      case 'error':
        Alert.alert('Photo not added', result.message);
        return;
    }
  };

  const addPhoto = () => {
    Alert.alert('Add a photo', undefined, [
      {
        text: 'Take photo',
        onPress: () => {
          takePhoto().then(applyPhotoResult);
        },
      },
      {
        text: 'Choose from library',
        onPress: () => {
          choosePhotoFromLibrary().then(applyPhotoResult);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const removePhoto = () => {
    dispatch(favouriteDetailsUpdated({ kind, id, photoUri: null }));
  };

  return (
    <Card style={styles.card}>
      <Text style={[typography.heading, styles.heading]}>My notes</Text>

      {entry.photoUri ? (
        <Image
          source={{ uri: entry.photoUri }}
          style={styles.photo}
          resizeMode="cover"
          accessibilityLabel={`Your photo of this ${subject}`}
        />
      ) : null}

      <View style={styles.row}>
        <Button
          title={entry.photoUri ? 'Change photo' : 'Add photo'}
          variant="secondary"
          onPress={addPhoto}
          style={styles.rowButton}
        />
        {entry.photoUri ? (
          <Button title="Remove" variant="ghost" onPress={removePhoto} style={styles.rowButton} />
        ) : null}
      </View>

      <TextField
        label={`Note (${noteDraft.length}/${MAX_NOTE_LENGTH})`}
        value={noteDraft}
        onChangeText={(text) => {
          setNoteDraft(text);
          setIsSaved(false);
        }}
        placeholder={`Why you follow this ${subject}…`}
        multiline
        maxLength={MAX_NOTE_LENGTH}
        textAlignVertical="top"
        error={noteError}
        style={styles.noteInput}
      />

      {isSaved ? (
        <Text style={[typography.caption, styles.savedText]} accessibilityLiveRegion="polite">
          Note saved.
        </Text>
      ) : null}

      <Button title="Save note" onPress={saveNote} />
    </Card>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  heading: {
    color: colors.textPrimary,
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: radius.md,
    backgroundColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rowButton: {
    flex: 1,
    minHeight: minTouchTarget,
  },
  noteInput: {
    minHeight: 96,
    paddingTop: spacing.md,
  },
  savedText: {
    color: colors.success,
  },
});
