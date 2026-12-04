import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Target = 'none' | 'view target' | 'text input target';

function App() {
  const viewTarget = useRef<View>(null);
  const [focused, setFocused] = useState<Target>('none');

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>ref.focus() on a View from a tap</Text>
      <Text accessibilityLabel={`focused: ${focused}`} style={styles.status}>
        focused now: {focused}
      </Text>

      <Pressable
        accessibilityLabel="focus the view"
        onPress={() => {
          viewTarget.current?.focus();
        }}
        style={styles.button}>
        <Text style={styles.label}>1. focus() the view</Text>
      </Pressable>

      <Pressable
        ref={viewTarget}
        accessibilityLabel="view target"
        onFocus={() => setFocused('view target')}
        onBlur={() => setFocused(f => (f === 'view target' ? 'none' : f))}
        style={[styles.target, focused === 'view target' && styles.focusedTarget]}>
        <Text style={styles.label}>view target</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', padding: 24, paddingTop: 64, gap: 14 },
  title: { color: '#111', fontSize: 20, fontWeight: '700' },
  status: { color: '#b45309', fontSize: 16, fontFamily: 'monospace' },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 6,
  },
  label: { color: '#111', fontSize: 16 },
  target: {
    alignSelf: 'flex-start',
    borderWidth: 4,
    borderColor: '#d1d5db',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 6,
    minWidth: 220,
    color: '#111',
    fontSize: 16,
  },
  focusedTarget: { borderColor: '#d81b60', backgroundColor: '#fce4ec' },
});

export default App;
