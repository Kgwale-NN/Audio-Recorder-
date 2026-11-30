import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { formatDuration, RecordingScreen } from '../recording/RecordingScreen';
import type { RecordedAudio } from '../recording/RecordingScreen';
import { SupportScreen } from '../support/SupportScreen';
import { VoiceNoteCard } from './components/VoiceNoteCard';
import { PlaybackBar } from './components/PlaybackBar';
import { deleteVoiceNote, loadVoiceNotes, renameVoiceNote, storeVoiceNote } from './voiceNoteStorage';
import type { VoiceNote } from './voiceNoteStorage';

const dateFormat = new Intl.DateTimeFormat('en-ZA', {
    dateStyle: 'medium',
    timeStyle: 'short',
});

export default function VoiceJournalScreen() {

    const [search, setSearch] = useState('');
    const [showRecording, setShowRecording] = useState(false);
    const [showSupport, setShowSupport] = useState(false);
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
        let number = notes.length + 1;
        while (notes.some((note) => note.name.toLowerCase() === `recording ${number}`)) {
            number += 1;
        }
        const note = await storeVoiceNote({ ...audio, name: `Recording ${number}` });
        setNotes((currentNotes) => [note, ...currentNotes]);
        setSearch('');
        setShowRecording(false);
    }

    async function renameRecording(note: VoiceNote, name: string) {
        const renamed = await renameVoiceNote(note, name);
        setNotes((current) => current.map((item) => item.uri === note.uri ? renamed : item));
        setSelectedNote((current) => current?.uri === note.uri ? renamed : current);
    }

    function deleteRecording(note: VoiceNote) {
        deleteVoiceNote(note);
        setNotes((current) => current.filter((item) => item.uri !== note.uri));
        setSelectedNote((current) => current?.uri === note.uri ? null : current);
    }

    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.screen}>
                <StatusBar style="dark" />

                <View style={styles.header}>
                    <Text accessibilityRole="header" style={styles.title}>Voice Journal</Text>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Help and feedback"
                        onPress={() => setShowSupport(true)}
                        style={styles.helpButton}
                    >
                        <Text style={styles.helpLabel}>Help</Text>
                    </Pressable>
                </View>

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
                        onRename={(name) => renameRecording(selectedNote, name)}
                        onDelete={() => deleteRecording(selectedNote)}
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
                {showSupport && <SupportScreen onClose={() => setShowSupport(false)} />}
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
        flex: 1,
        color: '#182133',
        fontSize: 36,
        fontWeight: '800',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
    },
    helpButton: {
        borderRadius: 22,
        minHeight: 44,
        justifyContent: 'center',
        paddingHorizontal: 15,
        backgroundColor: '#FFFFFFC9',
    },
    helpLabel: {
        color: '#365C99',
        fontSize: 15,
        fontWeight: '700',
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
