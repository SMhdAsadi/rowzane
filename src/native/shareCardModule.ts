import { NativeModules, Platform } from 'react-native';
import type { ShareCardPayload } from '../domain/shareCard';

interface RowzaneShareCardNativeModule {
  renderPreview(payloadJson: string): Promise<string>;
  shareCard(payloadJson: string, chooserTitle: string): Promise<boolean>;
}

export interface ShareCardAdapter {
  renderPreview(payload: ShareCardPayload): Promise<string>;
  shareCard(payload: ShareCardPayload, chooserTitle: string): Promise<void>;
}

function getNativeShareCardModule(): RowzaneShareCardNativeModule | null {
  if (Platform.OS !== 'android') {
    return null;
  }
  return (
    (NativeModules.RowzaneShareCardModule as
      | RowzaneShareCardNativeModule
      | undefined) ?? null
  );
}

export const nativeShareCard: ShareCardAdapter = {
  async renderPreview(payload: ShareCardPayload): Promise<string> {
    const mod = getNativeShareCardModule();
    if (!mod) {
      throw new Error('Android share card module is unavailable');
    }
    return mod.renderPreview(JSON.stringify(payload));
  },
  async shareCard(
    payload: ShareCardPayload,
    chooserTitle: string,
  ): Promise<void> {
    const mod = getNativeShareCardModule();
    if (!mod) {
      throw new Error('Android share card module is unavailable');
    }
    await mod.shareCard(JSON.stringify(payload), chooserTitle);
  },
};
