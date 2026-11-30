import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, spacing, type } from '../constants/theme';

/** Always identifies the running bundle, never the merely downloaded update. */
export function UpdateStatus() {
  const { isUpdatePending, isChecking, isDownloading } = Updates.useUpdates();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const enabled = Updates.isEnabled;
  const check = async () => {
    if (!enabled || lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage('Checking for updates…');
    try {
      if (isUpdatePending) {
        await Updates.reloadAsync();
        return;
      }
      const update = await Updates.checkForUpdateAsync();
      if (update.isAvailable || update.isRollBackToEmbedded) {
        setMessage('Downloading update…');
        const downloaded = await Updates.fetchUpdateAsync();
        setMessage(downloaded.isNew || downloaded.isRollBackToEmbedded
          ? 'Update ready. Tap Restart to apply.'
          : 'No new update. Try again shortly.');
      } else {
        setMessage('You’re up to date.');
      }
    } catch {
      setMessage('Couldn’t check. Please try again.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const updating = busy || isChecking || isDownloading;
  const version = Updates.isEmbeddedLaunch ? 'Built-in' : Updates.updateId?.slice(0, 8) ?? 'Development';
  return (
    <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
      <Text selectable style={{ ...type.caption, color: colors.textMuted, textAlign: 'center' }}>
        v{Constants.expoConfig?.version ?? '—'} · OTA {version}
      </Text>
      {enabled && <Pressable accessibilityRole="button" disabled={updating}
        onPress={check} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, opacity: updating ? 0.5 : 1 }}>
        <Text style={{ ...type.caption, color: colors.accent }}>
          {updating ? 'Updating…' : isUpdatePending ? 'Restart to apply' : 'Check for updates'}
        </Text>
      </Pressable>}
      {!!message && !isUpdatePending && <Text accessibilityLiveRegion="polite"
        style={{ ...type.caption, color: colors.textMuted, textAlign: 'center' }}>{message}</Text>}
    </View>
  );
}
