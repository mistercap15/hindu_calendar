// Set EAS_PROJECT_ID once, or link using `eas init` (which writes extra.eas).
module.exports = ({ config }) => {
  const projectId = process.env.EAS_PROJECT_ID || config.extra?.eas?.projectId;
  if (process.env.EAS_BUILD && !projectId) {
    throw new Error('Link OTA hosting with eas init before building a release.');
  }
  return {
    ...config,
    runtimeVersion: { policy: 'fingerprint' },
    updates: {
      ...config.updates,
      enabled: Boolean(projectId),
      ...(projectId ? { url: `https://u.expo.dev/${projectId}` } : {}),
      requestHeaders: { 'expo-channel-name': process.env.EXPO_UPDATE_CHANNEL || 'production' },
      checkAutomatically: 'ON_LOAD',
      fallbackToCacheTimeout: 0,
    },
    extra: {
      ...config.extra,
      ...(projectId ? { eas: { ...config.extra?.eas, projectId } } : {}),
    },
  };
};
