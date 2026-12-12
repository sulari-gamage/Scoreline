import { Platform } from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  type Asset,
  type ImagePickerResponse,
} from 'react-native-image-picker';
import { check, openSettings, PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { isAllowedPhotoDataUri } from '../../features/favourites/validation';

/** Outcome of a photo request. Callers handle each case explicitly. */
export type PickPhotoResult =
  | { status: 'ok'; photoUri: string }
  | { status: 'cancelled' }
  /** Permission was refused; the user can be asked again. */
  | { status: 'denied' }
  /** Permission is permanently refused; the user must enable it in Settings. */
  | { status: 'blocked' }
  | { status: 'error'; message: string };

/** Photos are resized and compressed before they reach the app. */
const sharedOptions = {
  mediaType: 'photo' as const,
  includeBase64: true,
  maxWidth: 800,
  maxHeight: 800,
  quality: 0.7 as const,
  selectionLimit: 1 as const,
};

const CAMERA_PERMISSION = Platform.OS === 'ios' ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA;

async function ensureCameraPermission(): Promise<'granted' | 'denied' | 'blocked'> {
  const current = await check(CAMERA_PERMISSION);
  if (current === RESULTS.GRANTED) {
    return 'granted';
  }
  if (current === RESULTS.BLOCKED) {
    return 'blocked';
  }

  const requested = await request(CAMERA_PERMISSION);
  if (requested === RESULTS.GRANTED) {
    return 'granted';
  }
  return requested === RESULTS.BLOCKED ? 'blocked' : 'denied';
}

/** Converts the picker response into a validated data URI or a clear status. */
function toPickResult(response: ImagePickerResponse): PickPhotoResult {
  if (response.didCancel) {
    return { status: 'cancelled' };
  }
  if (response.errorCode === 'permission') {
    return { status: 'denied' };
  }
  if (response.errorCode) {
    return { status: 'error', message: 'The photo could not be selected. Please try again.' };
  }

  const asset: Asset | undefined = response.assets?.[0];
  if (!asset?.base64 || !asset.type) {
    return { status: 'error', message: 'The photo could not be read. Please try again.' };
  }

  const photoUri = `data:${asset.type};base64,${asset.base64}`;
  if (!isAllowedPhotoDataUri(photoUri)) {
    return { status: 'error', message: 'Please choose a JPEG or PNG photo under 750 KB.' };
  }
  return { status: 'ok', photoUri };
}

/** Opens the camera after asking for permission. Never throws. */
export async function takePhoto(): Promise<PickPhotoResult> {
  try {
    const permission = await ensureCameraPermission();
    if (permission !== 'granted') {
      return { status: permission };
    }
    return toPickResult(await launchCamera({ ...sharedOptions, cameraType: 'back', saveToPhotos: false }));
  } catch {
    return { status: 'error', message: 'The camera could not be opened.' };
  }
}

/** Opens the photo library. Android's system picker needs no storage permission. Never throws. */
export async function choosePhotoFromLibrary(): Promise<PickPhotoResult> {
  try {
    return toPickResult(await launchImageLibrary({ ...sharedOptions }));
  } catch {
    return { status: 'error', message: 'The photo library could not be opened.' };
  }
}

/** Opens the app's page in system Settings so a blocked permission can be enabled. */
export async function openAppSettings(): Promise<void> {
  try {
    await openSettings();
  } catch {
    // The user can still open Settings manually if this fails.
  }
}
