import { Directory, File, Paths } from 'expo-file-system';
import type { RecordedAudio } from '../recording/RecordingScreen';

export type VoiceNote = RecordedAudio & { name: string };

type StoredVoiceNote = {
    name: string;
    audioPath: string;
    durationMillis: number;
    createdAt: string;
};

function journalDirectory() {
    return new Directory(Paths.document, 'voice-journal');
}

async function readVoiceNote(file: File): Promise<VoiceNote> {
    const stored: StoredVoiceNote = JSON.parse(await file.text());
    const createdAt = new Date(stored.createdAt);
    if (
        typeof stored.name !== 'string' ||
        typeof stored.audioPath !== 'string' ||
        !/^(Audio|ExpoAudio)\/[A-Za-z0-9_-]+\.m4a$/.test(stored.audioPath) ||
        !Number.isFinite(stored.durationMillis) ||
        stored.durationMillis < 0 ||
        !Number.isFinite(createdAt.getTime())
    ) {
        throw new Error('Invalid voice note details');
    }

    return {
        name: stored.name,
        uri: new File(Paths.document, stored.audioPath).uri,
        durationMillis: stored.durationMillis,
        createdAt,
    };
}

export async function loadVoiceNotes(): Promise<VoiceNote[]> {
    const directory = journalDirectory();
    if (!directory.exists) return [];

    const files = directory.list().filter(
        (entry): entry is File => entry instanceof File && entry.name.endsWith('.json')
    );
    const notes = await Promise.all(files.map(readVoiceNote));
    return notes.sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime());
}

async function keepAudioInDocuments(uri: string) {
    const audio = new File(uri);
    if (!/^[A-Za-z0-9_-]+\.m4a$/.test(audio.name)) {
        throw new Error('Unexpected audio file name');
    }

    // iOS can report the same file under /var or /private/var.
    for (const folder of ['ExpoAudio', 'Audio']) {
        const relativePath = `${folder}/${audio.name}`;
        if (new File(Paths.document, relativePath).exists) return relativePath;
    }

    // Some Expo hosts record into their cache. Keep a copy in this app's documents.
    const directory = new Directory(Paths.document, 'Audio');
    directory.create({ idempotent: true });
    const destination = new File(directory, audio.name);
    const source = audio.exists
        ? audio
        : new File(uri.replace(/^file:\/\/\/(?:private\/)?var\//, 'file:///private/var/'));
    if (!source.exists) throw new Error('The recorded audio file could not be found');

    const temporaryAudio = new File(directory, `${audio.name}.tmp`);
    await source.copy(temporaryAudio, { overwrite: true });
    await temporaryAudio.move(destination);
    return `Audio/${audio.name}`;
}

export async function storeVoiceNote(note: VoiceNote) {
    const audioPath = await keepAudioInDocuments(note.uri);
    const audio = new File(Paths.document, audioPath);

    const directory = journalDirectory();
    directory.create({ idempotent: true });
    const savedFile = new File(directory, `${audio.name}.json`);
    if (savedFile.exists) return;

    const temporaryFile = new File(directory, `${audio.name}.tmp`);
    const stored: StoredVoiceNote = {
        name: note.name,
        audioPath,
        durationMillis: note.durationMillis,
        createdAt: note.createdAt.toISOString(),
    };

    await temporaryFile.write(JSON.stringify(stored));
    await temporaryFile.move(savedFile);
}
