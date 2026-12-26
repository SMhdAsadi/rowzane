import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface CalmDialogProps {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  children?: React.ReactNode;
  testID?: string;
}

export function CalmDialog({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  children,
  testID,
}: CalmDialogProps) {
  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel ?? onConfirm}
      statusBarTranslucent>
      <View style={styles.backdrop} testID={testID}>
        <View style={styles.card}>
          <Text style={styles.title} testID="dialog-title">
            {title}
          </Text>
          <Text style={styles.body} testID="dialog-body">
            {body}
          </Text>

          {children ? <View style={styles.extraContent}>{children}</View> : null}

          <View style={styles.actions}>
            <Pressable
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.confirmButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              testID="dialog-confirm-button">
              <Text style={styles.confirmText}>{confirmLabel}</Text>
            </Pressable>

            {cancelLabel && onCancel && (
              <Pressable
                onPress={onCancel}
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                testID="dialog-cancel-button">
                <Text style={styles.cancelText}>{cancelLabel}</Text>
              </Pressable>
            )}
          </View>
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
    paddingHorizontal: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'stretch',
  },
  title: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 18,
    textAlign: 'left',
    writingDirection: 'rtl',
    marginBottom: SPACING.sm,
  },
  body: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'left',
    writingDirection: 'rtl',
    marginBottom: SPACING.md,
  },
  extraContent: {
    marginBottom: SPACING.lg,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: SPACING.sm,
  },
  confirmButton: {
    backgroundColor: COLORS.accent,
    borderRadius: RADII.button,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    color: COLORS.textOnAccent,
    fontFamily: FONTS.semiBold,
    fontSize: 15,
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
  pressed: {
    opacity: 0.8,
  },
});
