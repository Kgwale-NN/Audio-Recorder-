import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList, Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { formatDuration, RecordingScreen } from '../recording/RecordingScreen';
import type { RecordedAudio } from '../recording/RecordingScreen';
import { VoiceNoteCard } from './components/VoiceNoteCard';
import { PlaybackBar } from './components/PlaybackBar';
import { loadVoiceNotes, storeVoiceNote } from './voiceNoteStorage';
import type { VoiceNote } from './voiceNoteStorage';

const dateFormat = new Intl.DateTimeFormat('en-ZA', {
    dateStyle: 'medium',
    timeStyle: 'short',
});

export default function VoiceJournalScreen() {

    const [search, setSearch] = useState('');
    const [showRecording, setShowRecording] = useState(false);
    const [notes, setNotes] = useState<VoiceNote[]>([]);
    const [selectedNote, setSelectedNote] = useState<VoiceNote | null>(null);
    const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
    const [loadAttempt, setLoadAttempt] = useState(0);
    const searchText = search.trim().toLowerCase();
    const visibleNotes = notes.filter((note) =>
        note.name.toLowerCase().includes(searchText)
    );

    useEffect(() => {
        let active = true;
        loadVoiceNotes().then((savedNotes) => {
            if (!active) return;
            setNotes(savedNotes);
            setLoadState('ready');
        }).catch(() => {
            if (active) setLoadState('error');
        });
        return () => {
            active = false;
        };
    }, [loadAttempt]);

    async function saveRecording(audio: RecordedAudio) {
        const note = { ...audio, name: `Recording ${notes.length + 1}` };
        await storeVoiceNote(note);
        setNotes((currentNotes) => [note, ...currentNotes]);
        setSearch('');
        setShowRecording(false);
    }

    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.screen}>
                <StatusBar style="dark" />

                <Text accessibilityRole="header" style={styles.title}>
                    Voice Journal
                </Text>

                <TextInput
                    accessibilityLabel="Search recordings"
                    placeholder="Search recordings"
                    placeholderTextColor="#626A78"
                    value={search}
                    onChangeText={setSearch}
                    autoCorrect={false}
                    style={styles.search}
                />

                <FlatList
                    style={styles.list}
                    data={visibleNotes}
                    keyExtractor={(note) => note.uri}
                    keyboardShouldPersistTaps="handled"
                    ListEmptyComponent={
                        <Text style={styles.detail}>
                            {loadState === 'loading' && 'Loading recordings…'}
                            {loadState === 'error' && 'Could not load your recordings.'}
                            {loadState === 'ready' && (searchText
                                ? 'No recordings match your search.'
                                : 'No recordings yet. Tap Record to make your first voice note.')}
                        </Text>
                    }
                    renderItem={({ item }) => (
                        <VoiceNoteCard
                            name={item.name}
                            date={dateFormat.format(item.createdAt)}
                            length={formatDuration(item.durationMillis)}
                            selected={selectedNote?.uri === item.uri}
                            onPress={() => setSelectedNote(item)}
                        />
                    )}
                />

                {selectedNote && (
                    <PlaybackBar
                        key={selectedNote.uri}
                        note={selectedNote}
                        onClose={() => setSelectedNote(null)}
                    />
                )}

                <Pressable
                    accessibilityRole="button"
                    disabled={loadState === 'loading'}
                    onPress={() => {
                        if (loadState === 'error') {
                            setLoadState('loading');
                            setLoadAttempt((attempt) => attempt + 1);
                            return;
                        }
                        setSelectedNote(null);
                        setShowRecording(true);
                    }}
                    style={styles.recordButton}
                >
                    <Text style={styles.recordLabel}>
                        {loadState === 'error' ? 'Retry' : 'Record'}
                    </Text>
                </Pressable>
                {showRecording && (
                    <RecordingScreen
                        onClose={() => setShowRecording(false)}
                        onSave={saveRecording}
                    />
                )}
            </SafeAreaView>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#F1F3F8',
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 12,
    },
    title: {
        color: '#182133',
        fontSize: 36,
        fontWeight: '800',
        marginBottom: 20,
    },
    search: {
        minHeight: 50,
        paddingHorizontal: 18,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: '#FFFFFF',
        backgroundColor: '#FFFFFFC9',
        color: '#182133',
        fontSize: 16,
        marginBottom: 18,
    },
    list: {
        flex: 1,
    },
    detail: {
        color: '#626A78',
        fontSize: 14,
    },
    recordButton: {
        alignSelf: 'center',
        marginTop: 12,
        borderRadius: 28,
        paddingVertical: 14,
        paddingHorizontal: 32,
        backgroundColor: '#BD2838',
    },
    recordLabel: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '700',
    },
});
