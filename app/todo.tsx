import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import {
  Appbar,
  Button,
  Checkbox,
  Dialog,
  List,
  Portal,
  Surface,
  TextInput,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState("");

  async function AddTodo() {
    if (!input.trim()) return;

    const newTodo: Todo = {
      id: Math.random().toString(),
      title: input,
      completed: false,
    };

    const updatedTodos = [...todos, newTodo];
    setTodos(updatedTodos);
    setInput("");
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function deletetodo(id: string) {
    const updatedTodos = todos.filter((todo) => todo.id !== id);
    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function toggletodo(id: string) {
    const updatedTodos = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function loadTodos() {
    const storedTodos = await AsyncStorage.getItem("todos");
    if (storedTodos) {
      setTodos(JSON.parse(storedTodos));
    }
    setLoading(false);
  }

  async function saveEdit() {
    if (editId === null) return;

    const updatedTodos = todos.map((todo) =>
      todo.id === editId ? { ...todo, title: editInput } : todo
    );
    setTodos(updatedTodos);
    setVisible(false);
    setEditId(null);
    setEditInput("");
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  useEffect(() => {
    loadTodos();
  }, []);

  if (loading) {
    return (
      <View
        style={{
          backgroundColor: "#f5f5f5",
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.BackAction />
        <Appbar.Content title="Todo" />
      </Appbar.Header>

      <View style={{ padding: 16, gap: 16, flex: 1 }}>
        <Surface style={{ padding: 20, elevation: 4 }}>
          <TextInput
            value={input}
            label="New Todo"
            mode="outlined"
            onChangeText={setInput}
            right={<TextInput.Icon icon="plus" onPress={AddTodo} />}
          />
        </Surface>

        <ScrollView>
          {todos.map((todo) => (
            <Surface
              key={todo.id}
              style={{ marginBottom: 10, padding: 10, borderRadius: 8 }}
            >
              <List.Item
                title={() => (
                  <Text
                    style={{
                      textDecorationLine: todo.completed
                        ? "line-through"
                        : "none",
                      color: "#ffffff",
                    }}
                  >
                    {todo.title}
                  </Text>
                )}
                left={() => (
                  <Checkbox
                    status={todo.completed ? "checked" : "unchecked"}
                    onPress={() => toggletodo(todo.id)}
                  />
                )}
                right={() => (
                  <View style={{ flexDirection: "row" }}>
                    <Button onPress={() => {
                      setEditId(todo.id);
                      setVisible(true);
                    }}>
                      Edit
                    </Button>
                    <Button compact onPress={() => deletetodo(todo.id)}>
                      Delete
                    </Button>
                  </View>
                )}
              />
            </Surface>
          ))}
        </ScrollView>
      </View>

      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Sample Dialog</Dialog.Title>
          <Dialog.Content>
            <TextInput
             label="Todo"
              mode="outlined" 
              value={editInput}
              onChangeText={setEditInput}/>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVisible(false)}>Cancel</Button>
            <Button onPress={saveEdit } >Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}
