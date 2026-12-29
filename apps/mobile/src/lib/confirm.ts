import { Alert, Platform } from 'react-native';

/** Destructive-action confirmation: a native alert on phones, the browser dialog on web. */
export function confirmDestructive(
  message: string,
  labels: { confirm: string; cancel: string },
  onConfirm: () => void,
) {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert(message, undefined, [
    { text: labels.cancel, style: 'cancel' },
    { text: labels.confirm, style: 'destructive', onPress: onConfirm },
  ]);
}
