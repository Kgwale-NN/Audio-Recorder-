import { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const feedbackUrl = 'https://github.com/Kgwale-NN/Audio-Recorder-/issues';

export function SupportScreen({ onClose }: { onClose: () => void }) {
    const [feedbackError, setFeedbackError] = useState(false);

    async function openFeedback() {
        setFeedbackError(false);
        try {
            await Linking.openURL(feedbackUrl);
        } catch {
            setFeedbackError(true);
        }
    }

    return (
        <Modal animationType="slide" onRequestClose={onClose}>
            <SafeAreaProvider>
                <SafeAreaView style={styles.screen}>
                    <ScrollView contentContainerStyle={styles.content}>
                        <Text accessibilityRole="header" style={styles.title}>Help & Feedback</Text>
                        <Text style={styles.heading}>Record a note</Text>
                        <Text style={styles.body}>
                            Tap Record, then Start recording. Allow microphone access when your phone asks.
                            Tap Stop & Save when you are done.
                        </Text>
                        <Text style={styles.heading}>Find or edit a note</Text>
                        <Text style={styles.body}>
                            Search by name. Tap a recording to play, rename, or delete it.
                            Your recordings are saved on this device.
                        </Text>
                        <Text style={styles.heading}>Feedback</Text>
                        <Text style={styles.body}>
                            Open GitHub to report a problem or suggest an idea. GitHub needs internet access.
                        </Text>
                        <Pressable accessibilityRole="link" onPress={openFeedback} style={styles.button}>
                            <Text style={styles.buttonText}>Open GitHub Issues</Text>
                        </Pressable>
                        {feedbackError && (
                            <Text accessibilityRole="alert" style={styles.body}>
                                Could not open GitHub. Check your internet connection and try again.
                            </Text>
                        )}
                    </ScrollView>
                    <Pressable accessibilityRole="button" onPress={onClose} style={styles.button}>
                        <Text style={styles.buttonText}>Back to journal</Text>
                    </Pressable>
                </SafeAreaView>
            </SafeAreaProvider>
        </Modal>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#F1F3F8',
        padding: 24,
    },
    content: {
        paddingBottom: 16,
    },
    title: {
        color: '#182133',
        fontSize: 32,
        fontWeight: '800',
        marginBottom: 8,
    },
    heading: {
        color: '#182133',
        fontSize: 18,
        fontWeight: '700',
        marginTop: 18,
        marginBottom: 6,
    },
    body: {
        color: '#4E5869',
        fontSize: 16,
        lineHeight: 24,
    },
    button: {
        alignSelf: 'flex-start',
        justifyContent: 'center',
        minHeight: 46,
        marginTop: 12,
        paddingHorizontal: 18,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
    },
    buttonText: {
        color: '#365C99',
        fontSize: 16,
        fontWeight: '700',
    },
});
