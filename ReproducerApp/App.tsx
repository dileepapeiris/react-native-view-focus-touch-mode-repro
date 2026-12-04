import { StyleSheet, Text, View } from 'react-native';

function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>ref.focus() on a View from a tap</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', padding: 24, paddingTop: 64, gap: 14 },
  title: { color: '#111', fontSize: 20, fontWeight: '700' },
});

export default App;
