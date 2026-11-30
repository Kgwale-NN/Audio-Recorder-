import { Pressable, StyleSheet, Text, View } from 'react-native';

type VoiceNoteCardProps = {
  name: string;
  date: string;
  length: string;
  selected: boolean;
  onPress: () => void;
};

export function VoiceNoteCard({ name, date, length, selected, onPress }: VoiceNoteCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.card, selected && styles.selectedCard]}
    >
      <View style={styles.noteInfo}>
        <Text style={styles.noteName}>{name}</Text>
        <Text style={styles.detail}>{date}</Text>
      </View>

      <Text style={styles.detail}>{length}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    marginBottom: 10,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  noteInfo: {
    flex: 1,
  },
  selectedCard: {
    backgroundColor: '#E2ECFC',
  },
  noteName: {
    color: '#182133',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  detail: {
    color: '#626A78',
    fontSize: 14,
  },
});
