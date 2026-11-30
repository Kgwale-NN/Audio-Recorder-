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

    for (const entry of directory.list()) {
        if (entry instanceof File && entry.name.endsWith('.json.bak')) {
            const original = new File(directory, entry.name.slice(0, -4));
            if (original.exists) entry.delete();
            else await entry.move(original);
        }
    }

    const files = directory.list().filter(
        (entry): entry is File => entry instanceof File && entry.name.endsWith('.json')
    );
    const notes = await Promise.all(files.map(readVoiceNote));
    return notes
        .filter((note) => new File(note.uri).exists)
        .sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime());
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
    if (savedFile.exists) return { ...note, uri: audio.uri };

    const temporaryFile = new File(directory, `${audio.name}.tmp`);
    const stored: StoredVoiceNote = {
        name: note.name,
        audioPath,
        durationMillis: note.durationMillis,
        createdAt: note.createdAt.toISOString(),
    };

    await temporaryFile.write(JSON.stringify(stored));
    await temporaryFile.move(savedFile);
    return { ...note, uri: audio.uri };
}

export async function renameVoiceNote(note: VoiceNote, name: string): Promise<VoiceNote> {
    const audio = new File(note.uri);
    const directory = journalDirectory();
    const metadataName = `${audio.name}.json`;
    const metadata = new File(directory, metadataName);
    const stored: StoredVoiceNote = JSON.parse(await metadata.text());
    const pending = new File(directory, `${audio.name}.tmp`);
    const backup = new File(directory, `${metadataName}.bak`);

    await pending.write(JSON.stringify({ ...stored, name }));
    await metadata.move(backup, { overwrite: true });
    const destination = new File(directory, metadataName);
    try {
        await pending.move(destination);
    } catch (error) {
        if (!destination.exists) await backup.move(destination);
        throw error;
    }

    try {
        backup.delete();
    } catch {
        // The next load can remove the backup after the new name has been saved.
    }
    return { ...note, name };
}

export function deleteVoiceNote(note: VoiceNote) {
    const audio = new File(note.uri);
    const metadata = new File(journalDirectory(), `${audio.name}.json`);
    if (audio.exists) audio.delete();
    try {
        if (metadata.exists) metadata.delete();
    } catch (error) {
        // Notes with missing audio are hidden when the journal loads.
        console.warn('Could not remove deleted recording details:', error);
    }
}
