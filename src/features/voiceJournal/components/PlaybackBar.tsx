import { useRef, useState } from 'react';
import Slider from '@react-native-community/slider';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatDuration } from '../../recording/RecordingScreen';
import type { VoiceNote } from '../voiceNoteStorage';

type PlaybackBarProps = {
    note: VoiceNote;
    onClose: () => void;
    onRename: (name: string) => Promise<void>;
    onDelete: () => void;
};

export function PlaybackBar({ note, onClose, onRename, onDelete }: PlaybackBarProps) {
    const player = useAudioPlayer(note.uri, { updateInterval: 200 });
    const status = useAudioPlayerStatus(player);
    const [previewTime, setPreviewTime] = useState<number | null>(null);
    const [seeking, setSeeking] = useState(false);
    const [error, setError] = useState('');
    const [draftName, setDraftName] = useState<string | null>(null);
    const [renaming, setRenaming] = useState(false);
    const savingName = useRef(false);
    const duration = status.duration > 0 ? status.duration : note.durationMillis / 1000;
    const position = Math.min(duration, previewTime ?? status.currentTime);
    const loadFailed = status.playbackState === 'failed' || status.playbackState === 'error';

    async function seek(time: number) {
        setSeeking(true);
        setError('');
        try {
            await player.seekTo(time);
        } catch {
            setError('Could not move to that part of the recording.');
        } finally {
            setPreviewTime(null);
            setSeeking(false);
        }
    }

    async function togglePlayback() {
        setError('');
        try {
            if (status.playing) {
                player.pause();
                return;
            }
            await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
            if (status.didJustFinish || (duration > 0 && status.currentTime >= duration)) {
                await player.seekTo(0);
            }
            player.play();
        } catch {
            setError('Could not play this recording.');
        }
    }

    async function saveName() {
        const name = draftName?.trim();
        if (!name || savingName.current) return;
        if (name === note.name) {
            setDraftName(null);
            return;
        }
        savingName.current = true;
        setRenaming(true);
        setError('');
        try {
            await onRename(name);
            setDraftName(null);
        } catch {
            setError('Could not rename this recording. Please try again.');
        } finally {
            savingName.current = false;
            setRenaming(false);
        }
    }

    function confirmDelete() {
        if (savingName.current) return;
        Alert.alert('Delete recording?', note.name, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: () => {
                    try {
                        player.pause();
                        onDelete();
                    } catch {
                        setError('Could not delete this recording. Please try again.');
                    }
                },
            },
        ]);
    }

    return (
        <View style={styles.bar}>
            <View style={styles.row}>
                <Text numberOfLines={1} style={styles.name}>{note.name}</Text>
                <Pressable accessibilityRole="button" onPress={onClose} style={styles.control}>
                    <Text style={styles.controlText}>Close</Text>
                </Pressable>
            </View>

            {draftName === null ? (
                <View style={styles.row}>
                    <Pressable accessibilityRole="button" style={styles.control} onPress={() => {
                        setError('');
                        setDraftName(note.name);
                    }}>
                        <Text style={styles.controlText}>Rename</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" style={styles.control} onPress={confirmDelete}>
                        <Text style={[styles.controlText, styles.deleteText]}>Delete</Text>
                    </Pressable>
                </View>
            ) : (
                <>
                    <TextInput
                        accessibilityLabel="Recording name"
                        autoFocus
                        editable={!renaming}
                        value={draftName}
                        onChangeText={setDraftName}
                        returnKeyType="done"
                        onSubmitEditing={saveName}
                        style={styles.nameInput}
                    />
                    <View style={styles.row}>
                        <Pressable accessibilityRole="button" style={styles.control} disabled={renaming} onPress={() => {
                            setDraftName(null);
                            setError('');
                        }}>
                            <Text style={styles.controlText}>Cancel</Text>
                        </Pressable>
                        <Pressable accessibilityRole="button" style={styles.control} disabled={renaming || !draftName.trim()} onPress={saveName}>
                            <Text style={styles.controlText}>{renaming ? 'Saving…' : 'Save name'}</Text>
                        </Pressable>
                    </View>
                </>
            )}

            <Slider
                accessibilityLabel="Playback position"
                disabled={!status.isLoaded || seeking || duration <= 0}
                minimumValue={0}
                maximumValue={duration > 0 ? duration : 1}
                minimumTrackTintColor="#365C99"
                maximumTrackTintColor="#C6D0E0"
                value={position}
                onValueChange={setPreviewTime}
                onSlidingComplete={seek}
                style={styles.slider}
            />

            <View style={styles.row}>
                <Text style={styles.time}>{formatDuration(position * 1000)}</Text>
                <Pressable
                    accessibilityRole="button"
                    disabled={!status.isLoaded || seeking}
                    onPress={togglePlayback}
                    style={styles.control}
                >
                    <Text style={styles.controlText}>
                        {status.playing ? 'Pause' : 'Play'}
                    </Text>
                </Pressable>
                <Text style={styles.time}>{formatDuration(duration * 1000)}</Text>
            </View>

            {(error || loadFailed) && (
                <Text accessibilityRole="alert" style={styles.error}>
                    {error || 'This recording could not be loaded.'}
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        backgroundColor: '#FFFFFFE8',
        borderRadius: 22,
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    name: {
        flex: 1,
        color: '#182133',
        fontSize: 17,
        fontWeight: '700',
    },
    slider: {
        width: '100%',
        height: 44,
    },
    control: {
        minHeight: 44,
        justifyContent: 'center',
        paddingHorizontal: 12,
    },
    controlText: {
        color: '#365C99',
        fontSize: 16,
        fontWeight: '700',
    },
    time: {
        color: '#626A78',
        fontVariant: ['tabular-nums'],
    },
    error: {
        color: '#9C2432',
        paddingBottom: 8,
    },
    nameInput: {
        minHeight: 44,
        paddingHorizontal: 12,
        backgroundColor: '#EDF2FA',
        color: '#182133',
        borderRadius: 12,
        fontSize: 16,
    },
    deleteText: {
        color: '#9C2432',
    },
});
