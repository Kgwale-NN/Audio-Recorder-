import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { VoiceNoteCard } from './components/VoiceNoteCard';

const sampleNotes = [
    { id: '1', name: 'Morning thoughts', date: '30 Nov 2026', length: '0:42' },
    { id: '2', name: 'Weekend ideas', date: '29 Nov 2026', length: '1:15' },
];

export default function VoiceJournalScreen(){

    const [search, setSearch] = useState('');
    const searchText = search.trim().toLowerCase();
    const visibleNotes = sampleNotes.filter((note) =>
        note.name.toLowerCase().includes(searchText)
    );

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
                    keyExtractor={(note) => note.id}
                    keyboardShouldPersistTaps="handled"
                    ListEmptyComponent={
                        <Text style={styles.detail}>No recordings match your search.</Text>
                    }
                    renderItem={({ item }) => (
                        <VoiceNoteCard
                            name={item.name}
                            date={item.date}
                            length={item.length}
                        />
                    )}
                />

                <Pressable
                    accessibilityRole="button"
                    onPress={() => Alert.alert('Recording comes in Section 3')}
                    style={styles.recordButton}
                >
                    <Text style={styles.recordLabel}>Record</Text>
                </Pressable>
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
