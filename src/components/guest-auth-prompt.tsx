import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  showSignInActions: boolean;
  onClose: () => void;
  onSignIn: () => void;
  onSignUp: () => void;
};

export default function GuestAuthPrompt({
  visible,
  title,
  message,
  showSignInActions,
  onClose,
  onSignIn,
  onSignUp,
}: Props) {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close sign-in prompt"
              hitSlop={8}
              onPress={onClose}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={21} color="#B42318" />
            </Pressable>
          </View>
          <Text style={styles.message}>{message}</Text>
          {showSignInActions ? (
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={onSignIn}
                style={[styles.actionButton, styles.primaryButton]}
              >
                <Text style={styles.primaryText}>Log in</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={onSignUp}
                style={[styles.actionButton, styles.secondaryButton]}
              >
                <Text style={styles.secondaryText}>Sign up</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={[styles.actionButton, styles.primaryButton, styles.okayButton]}
            >
              <Text style={styles.primaryText}>Okay</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    maxWidth: 360,
    padding: 22,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  title: {
    color: '#203F36',
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    alignItems: 'center',
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  message: {
    color: '#7D8983',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  actionButton: {
    alignItems: 'center',
    borderRadius: 10,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  primaryButton: {
    backgroundColor: '#203F36',
  },
  secondaryButton: {
    backgroundColor: '#EDF1E9',
  },
  okayButton: {
    marginTop: 20,
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryText: {
    color: '#203F36',
    fontSize: 14,
    fontWeight: '600',
  },
});
