import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FA } from '../copy/fa';
import { LogicalDayKey } from '../domain/logicalDay';
import { ShareCardAspect, buildShareCardPayload } from '../domain/shareCard';
import { useRowzaneState } from '../state/RowzaneState';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface ShareCardPreviewModalProps {
  visible: boolean;
  completedDays: readonly LogicalDayKey[];
  todayKey: LogicalDayKey;
  onClose: () => void;
}

export function ShareCardPreviewModal({
  visible,
  completedDays,
  todayKey,
  onClose,
}: ShareCardPreviewModalProps) {
  const { env } = useRowzaneState();
  const [aspect, setAspect] = useState<ShareCardAspect>('4:5');
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const renderSeqRef = useRef(0);

  const payload = useMemo(
    () => buildShareCardPayload(completedDays, todayKey, aspect),
    [completedDays, todayKey, aspect],
  );

  const generatePreview = useCallback(async () => {
    const seq = ++renderSeqRef.current;
    setLoading(true);
    setError(null);
    try {
      const uri = await env.shareCard.renderPreview(payload);
      if (seq === renderSeqRef.current) {
        setPreviewUri(uri);
      }
    } catch {
      if (seq === renderSeqRef.current) {
        setPreviewUri(null);
        setError(FA.shareCard.error);
      }
    } finally {
      if (seq === renderSeqRef.current) {
        setLoading(false);
      }
    }
  }, [env.shareCard, payload]);

  useEffect(() => {
    if (!visible) {
      renderSeqRef.current += 1;
      setError(null);
      setLoading(false);
      return;
    }
    generatePreview();
  }, [visible, generatePreview]);

  const handleShare = useCallback(async () => {
    if (sharing) {
      return;
    }
    setSharing(true);
    setError(null);
    try {
      await env.shareCard.shareCard(payload, FA.shareCard.chooserTitle);
    } catch {
      setError(FA.shareCard.error);
    } finally {
      setSharing(false);
    }
  }, [env.shareCard, payload, sharing]);

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop} testID="share-card-preview-modal">
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title} testID="share-preview-title">
              {FA.shareCard.title}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
              testID="share-preview-close-button"
            >
              <Text style={styles.closeText}>{FA.shareCard.close}</Text>
            </Pressable>
          </View>

          <View style={styles.aspectSwitch} testID="share-aspect-switch">
            <Pressable
              onPress={() => setAspect('4:5')}
              accessibilityRole="button"
              accessibilityState={{ selected: aspect === '4:5' }}
              style={[
                styles.aspectOption,
                aspect === '4:5' && styles.aspectOptionSelected,
              ]}
              testID="share-aspect-4-5"
            >
              <Text
                style={[
                  styles.aspectOptionText,
                  aspect === '4:5' && styles.aspectOptionTextSelected,
                ]}
              >
                {FA.shareCard.aspectPost}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setAspect('9:16')}
              accessibilityRole="button"
              accessibilityState={{ selected: aspect === '9:16' }}
              style={[
                styles.aspectOption,
                aspect === '9:16' && styles.aspectOptionSelected,
              ]}
              testID="share-aspect-9-16"
            >
              <Text
                style={[
                  styles.aspectOptionText,
                  aspect === '9:16' && styles.aspectOptionTextSelected,
                ]}
              >
                {FA.shareCard.aspectStory}
              </Text>
            </Pressable>
          </View>

          <View style={styles.previewStage}>
            {loading && !previewUri ? (
              <View style={styles.centerState} testID="share-preview-loading">
                <ActivityIndicator color={COLORS.accent} />
                <Text style={styles.stateText}>{FA.shareCard.loading}</Text>
              </View>
            ) : error ? (
              <Pressable
                onPress={generatePreview}
                accessibilityRole="button"
                style={styles.centerState}
                testID="share-preview-error"
              >
                <Text style={styles.stateText}>{error}</Text>
              </Pressable>
            ) : previewUri ? (
              <Image
                source={{ uri: previewUri }}
                resizeMode="contain"
                style={[
                  styles.previewImage,
                  aspect === '9:16'
                    ? styles.previewImageStory
                    : styles.previewImagePost,
                ]}
                testID="share-preview-image"
              />
            ) : null}
          </View>

          <Pressable
            onPress={handleShare}
            disabled={loading || sharing}
            accessibilityRole="button"
            accessibilityState={{
              busy: loading || sharing,
              disabled: loading || sharing,
            }}
            style={({ pressed }) => [
              styles.shareButton,
              (loading || sharing) && styles.disabled,
              pressed && styles.pressed,
            ]}
            testID="share-preview-submit-button"
          >
            <Text style={styles.shareButtonText}>
              {FA.shareCard.shareAction}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.lg,
  },
  sheet: {
    direction: 'rtl',
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 18,
    writingDirection: 'rtl',
  },
  closeButton: {
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
  },
  closeText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  aspectSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 3,
    gap: 4,
  },
  aspectOption: {
    flex: 1,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aspectOptionSelected: {
    backgroundColor: COLORS.accent,
  },
  aspectOptionText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 12.5,
    writingDirection: 'rtl',
  },
  aspectOptionTextSelected: {
    color: COLORS.textOnAccent,
  },
  previewStage: {
    width: '100%',
    height: 360,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
    overflow: 'hidden',
  },
  previewImage: {
    height: '100%',
    borderRadius: 8,
  },
  previewImagePost: {
    aspectRatio: 4 / 5,
    maxWidth: '100%',
  },
  previewImageStory: {
    aspectRatio: 9 / 16,
    maxWidth: '100%',
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
  },
  stateText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  shareButton: {
    width: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: RADII.button,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareButtonText: {
    color: COLORS.textOnAccent,
    fontFamily: FONTS.bold,
    fontSize: 15,
    writingDirection: 'rtl',
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.82,
  },
});
