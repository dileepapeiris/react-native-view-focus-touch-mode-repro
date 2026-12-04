import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Target = 'none' | 'view target' | 'text input target';

function App() {
  const [focused, setFocused] = useState<Target>('none');

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>ref.focus() on a View from a tap</Text>
      <Text accessibilityLabel={`focused: ${focused}`} style={styles.status}>
        focused now: {focused}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', padding: 24, paddingTop: 64, gap: 14 },
  title: { color: '#111', fontSize: 20, fontWeight: '700' },
  status: { color: '#b45309', fontSize: 16, fontFamily: 'monospace' },
});

export default App;
