import { useRef, useState } from 'react';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GlassSpeaker } from './components/GlassSpeaker';

export type RecordedAudio = {
  uri: string;
  durationMillis: number;
  createdAt: Date;
};

export function formatDuration(durationMillis: number) {
  const seconds = Math.floor(durationMillis / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

const recordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  directory: 'document' as const,
  isMeteringEnabled: true,
};

type RecordingScreenProps = {
  onClose: () => void;
  onSave: (audio: RecordedAudio) => Promise<void>;
};

export function RecordingScreen({ onClose, onSave }: RecordingScreenProps) {
  const recorder = useAudioRecorder(recordingOptions);
  const status = useAudioRecorderState(recorder, 100);
  const startedAt = useRef<Date | null>(null);
  const finishedAudio = useRef<RecordedAudio | null>(null);
  const busy = useRef(false);
  const [phase, setPhase] = useState<'ready' | 'starting' | 'recording' | 'saving' | 'retrySave'>('ready');
  const [message, setMessage] = useState('');

  async function startRecording() {
    if (busy.current || startedAt.current) return;
    busy.current = true;
    setPhase('starting');
    setMessage('');

    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setMessage(permission.canAskAgain
          ? 'Allow microphone access to record a voice note.'
          : 'Allow microphone access in your phone settings, then try again.');
        setPhase('ready');
        return;
      }

      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      startedAt.current = new Date();
      setPhase('recording');
    } catch {
      await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      setMessage('Could not start recording. Please try again.');
      setPhase('ready');
    } finally {
      busy.current = false;
    }
  }

  async function stopAndSave() {
    const createdAt = startedAt.current;
    if (busy.current || !createdAt) return;
    busy.current = true;
    setPhase('saving');
    setMessage('');

    try {
      if (!finishedAudio.current) {
        const durationMillis = Math.max(status.durationMillis, recorder.getStatus().durationMillis);
        await recorder.stop();
        const uri = recorder.uri;
        if (!uri) throw new Error('Recording file is missing');
        finishedAudio.current = { uri, durationMillis, createdAt };
        await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      }
      await onSave(finishedAudio.current);
      startedAt.current = null;
      finishedAudio.current = null;
    } catch (error) {
      console.warn('Could not save the voice note:', error);
      setMessage('Could not save the recording. Please try again.');
      if (finishedAudio.current) {
        setPhase('retrySave');
      } else if (recorder.getStatus().isRecording) {
        setPhase('recording');
      } else {
        startedAt.current = null;
        await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
        setPhase('ready');
      }
    } finally {
      busy.current = false;
    }
  }

  function closeWhenReady() {
    if (!busy.current && !startedAt.current) onClose();
  }

  const isRecording = phase === 'recording';
  const isBusy = phase === 'starting' || phase === 'saving';
  const buttonLabel = {
    ready: 'Start recording',
    starting: 'Starting…',
    recording: 'Stop & Save',
    saving: 'Saving…',
    retrySave: 'Retry save',
  }[phase];

  return (
    <Modal animationType="slide" onRequestClose={closeWhenReady}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.screen}>
          <Text accessibilityRole="header" style={styles.title}>
            {isRecording ? 'Recording' : 'New recording'}
          </Text>

          <View style={styles.center}>
            <GlassSpeaker metering={isRecording ? status.metering : undefined} />
            <Text style={styles.timer}>
              {phase === 'ready'
                ? '00:00'
                : formatDuration(finishedAudio.current?.durationMillis ?? status.durationMillis).padStart(5, '0')}
            </Text>
            {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isBusy }}
            disabled={isBusy}
            onPress={isRecording || phase === 'retrySave' ? stopAndSave : startRecording}
            style={styles.button}
          >
            <Text style={styles.buttonLabel}>{buttonLabel}</Text>
          </Pressable>
          {phase === 'ready' && (
            <Pressable accessibilityRole="button" onPress={closeWhenReady} style={styles.button}>
              <Text style={styles.buttonLabel}>Back to journal</Text>
            </Pressable>
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#EEF2F8',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  title: {
    color: '#182133',
    fontSize: 24,
    fontWeight: '700',
  },
  center: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  timer: {
    color: '#182133',
    fontSize: 44,
    fontVariant: ['tabular-nums'],
  },
  button: {
    marginTop: 8,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFFCC',
  },
  message: {
    color: '#9C2432',
    textAlign: 'center',
  },
  buttonLabel: {
    color: '#182133',
    fontSize: 16,
    fontWeight: '700',
  },
});
