import { StyleSheet, View } from 'react-native';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';

const holeRows = [3, 5, 7, 7, 7, 5, 3];

export function GlassSpeaker({ metering }: { metering?: number }) {
  const level = metering === undefined ? 0 : Math.max(0, Math.min(1, (metering + 55) / 55));
  const nativeGlass = isLiquidGlassAvailable();
  const Face = nativeGlass ? GlassView : View;

  return (
    <View style={styles.rim} accessible={false}>
      <View
        style={[styles.pulse, { opacity: level, transform: [{ scale: 1 + level * 0.065 }] }]}
      />
      <Face
        style={[styles.face, !nativeGlass && styles.fallbackFace]}
        {...(nativeGlass ? { glassEffectStyle: 'clear' as const, tintColor: '#DDEBFD70' } : {})}
      >
        {holeRows.map((holes, row) => (
          <View key={row} style={styles.row}>
            {Array.from({ length: holes }, (_, column) => (
              <View key={column} style={styles.hole} />
            ))}
          </View>
        ))}
      </Face>
    </View>
  );
}

const styles = StyleSheet.create({
  rim: {
    width: '76%',
    maxWidth: 280,
    aspectRatio: 1,
    padding: 10,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#DDEBFD99',
    boxShadow: '0 12px 30px #7298CD40',
  },
  face: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  fallbackFace: {
    backgroundColor: '#F4F9FFB3',
  },
  pulse: {
    ...StyleSheet.absoluteFill,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#6BA9ED',
  },
  row: {
    flexDirection: 'row',
    gap: 7,
  },
  hole: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#7793B3',
  },
});
