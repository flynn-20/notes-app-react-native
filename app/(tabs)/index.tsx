import {
  View, Text, TextInput,
  TouchableOpacity, StyleSheet, FlatList,
} from "react-native";

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from "react";

export default function HomeScreen() {
  const [notes, setNotes] = useState<{ id: string; title: string; text: string }[]>([]);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [editVisible, setEditVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editText, setEditText] = useState('');

  useEffect(() => { loadNotes(); }, []);

  const loadNotes = async () => {
    const saved = await AsyncStorage.getItem('notes');
    if(saved) setNotes(JSON.parse(saved));
  };

  const saveNotes = async (newNotes: { id: string; title: string; text: string }[]) => {
    await AsyncStorage.setItem('notes', JSON.stringify(newNotes));
    setNotes(newNotes);
  };

  const openEdit = (item: { id: string; title: string; text: string }) => {
    setEditId(item.id);
    setEditTitle(item.title);
    setEditText(item.text);
    setEditVisible(true);
  };

  const saveEdit = () => {
    const newNotes = notes.map((n) =>
      n.id === editId ? { ...n, title: editTitle, text: editText } : n,
    );
    saveNotes(newNotes);
    setEditVisible(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📝 My Notes</Text>
      <TextInput
        placeholder="Enter note title"
        value={title}
        onChangeText={setTitle}
        style={styles.input}
      />
      <TextInput
        placeholder="Enter note text"
        value={text}
        onChangeText={setText}
        multiline={true}
        numberOfLines={4}
        style={styles.input}
      />
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          if (title.trim() === "" || text.trim() === "") return;
          saveNotes([...notes, { id: Date.now().toString(), title, text }]);
          setTitle("");
          setText("");
        }}
      >
        <Text style={styles.addButtonText}>Save Note</Text>
      </TouchableOpacity>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.noteTitle}>{item.title}</Text>
            <Text style={styles.noteText}>{item.text}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => openEdit(item)}>
                <Text style={styles.btnText}>✏️ Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => saveNotes(notes.filter(n => n.id !== item.id))}>
                <Text style={styles.btnText}>🗑️ Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {editVisible && (
        <View style={styles.modal}>
          <View style={styles.modalBox}>
            <TextInput
              value={editTitle}
              onChangeText={setEditTitle}
              style={styles.modalInput}
            />
            <TextInput
              value={editText}
              onChangeText={setEditText}
              multiline={true}
              numberOfLines={4}
              style={styles.modalInput}
            />
            <TouchableOpacity style={styles.saveButton} onPress={saveEdit}>
              <Text style={styles.btnText}>💾 Save</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setEditVisible(false)}>
              <Text style={styles.btnText}>❌ Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    paddingTop: 50,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A56A0',
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: "#1A56A0",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginTop: 15,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  noteText: {
    marginTop: 8,
    fontSize: 15,
    color: '#555',
  },
  editButton: {
    backgroundColor: '#4CAF50',
    padding: 8,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#FF6B6B',
    padding: 8,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  btnText: {
    color: 'white',
    fontWeight: 'bold',
  },
  modal: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 15,
    width: '85%',
    gap: 10,
  },
  modalInput: {
    borderWidth: 2,
    borderColor: '#1A56A0',
    borderRadius: 10,
    padding: 10,
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: '#1A56A0',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#FF6B6B',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
});