import React, { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { Button, Card, TextField } from '../../../components/ui';
import {
  choosePhotoFromLibrary,
  openAppSettings,
  takePhoto,
  type PickPhotoResult,
} from '../../../services/camera/photoPicker';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { minTouchTarget, radius, spacing, typography, useTheme, useThemedStyles, type ThemeColors } from '../../../theme';
import { favouriteDetailsUpdated, favouriteNoteAdded, favouriteNoteRemoved } from '../favouritesSlice';
import { selectFavouriteNotes } from '../selectors';
import type { FavouriteKind } from '../types';
import { MAX_NOTE_LENGTH, MAX_NOTES, noteSchema } from '../validation';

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
 * Personal notes and photo for a saved league, team or player. Two boxes keep
 * reading and writing apart: "Saved notes" lists earlier notes, and
 * "Write a new note" is always ready for the next one.
 * Renders nothing when the item is not a favourite, because notes are only kept for favourites.
 */
export function FavouriteNotesCard({ kind, id }: FavouriteNotesCardProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const entry = useAppSelector(selectFavouriteNotes(kind, id));
  const subject = SUBJECT[kind];
  const [noteDraft, setNoteDraft] = useState('');
  const [noteError, setNoteError] = useState<string | undefined>();
  const [isSaved, setIsSaved] = useState(false);

  if (!entry) {
    return null;
  }

  const notes = entry.notes ?? [];
  const isFull = notes.length >= MAX_NOTES;

  const saveNote = () => {
    // Validate before saving so every stored note meets the length limit.
    const result = noteSchema.safeParse(noteDraft);
    if (!result.success) {
      setNoteError(result.error.issues[0]?.message ?? 'The note is not valid.');
      setIsSaved(false);
      return;
    }
    if (!result.data) {
      setNoteError('Write something before saving.');
      setIsSaved(false);
      return;
    }

    setNoteError(undefined);
    setNoteDraft('');
    dispatch(favouriteNoteAdded({ kind, id, note: result.data }));
    setIsSaved(true);
  };

  const confirmDeleteNote = (index: number) => {
    Alert.alert('Delete this note?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setIsSaved(false);
          dispatch(favouriteNoteRemoved({ kind, id, index }));
        },
      },
    ]);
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

      <View style={styles.box}>
        <Text style={[typography.caption, styles.boxTitle]}>{`Saved notes (${notes.length})`}</Text>
        {notes.length === 0 ? (
          <Text style={[typography.body, styles.mutedText]}>No notes yet. Your saved notes appear here.</Text>
        ) : (
          notes.map((note, index) => (
            // Notes have no IDs; the position is stable because notes are only added at the end.
            <View key={`${index}-${note}`} style={styles.savedNote}>
              <Text style={[typography.body, styles.savedNoteText]}>{note}</Text>
              <Pressable
                onPress={() => confirmDeleteNote(index)}
                accessibilityRole="button"
                accessibilityLabel={`Delete note ${index + 1}`}
                style={({ pressed }) => [styles.deleteButton, pressed ? styles.pressed : null]}
              >
                <Feather name="trash-2" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          ))
        )}
        {isSaved ? (
          <Text style={[typography.caption, styles.savedText]} accessibilityLiveRegion="polite">
            Note saved.
          </Text>
        ) : null}
      </View>

      <View style={styles.box}>
        <Text style={[typography.caption, styles.boxTitle]}>Write a new note</Text>
        {isFull ? (
          <Text style={[typography.body, styles.mutedText]}>
            {`You have ${MAX_NOTES} notes, the most allowed. Delete one to add another.`}
          </Text>
        ) : (
          <>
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
            <Button title="Save note" onPress={saveNote} />
          </>
        )}
      </View>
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
  box: {
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  boxTitle: {
    color: colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  savedText: {
    color: colors.success,
  },
  mutedText: {
    color: colors.textMuted,
  },
  savedNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  savedNoteText: {
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
  deleteButton: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
