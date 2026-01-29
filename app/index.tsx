import { SafeAreaView } from "react-native-safe-area-context";
import { View, ScrollView } from "react-native";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Appbar,
  Text,
  TextInput,
  Surface,
  Button,
  List,
  Divider,
  Portal,
  Dialog,
} from "react-native-paper";

type Siswa = {
  id: string;
  name: string;
  kelas: string;
  jurusan: string;
};

export default function DataSiswaPage() {
  const [siswa, setSiswa] = useState<Siswa[]>([]);
  const [name, setName] = useState("");
  const [kelas, setKelas] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [loading, setLoading] = useState(true);

  // edit state
  const [visible, setVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editKelas, setEditKelas] = useState("");
  const [editJurusan, setEditJurusan] = useState("");

  async function loadSiswa() {
    const data = await AsyncStorage.getItem("siswa");
    if (data) setSiswa(JSON.parse(data));
    setLoading(false);
  }

  async function tambahSiswa() {
    if (!name || !kelas || !jurusan) return;

    const newSiswa: Siswa = {
      id: Math.random().toString(),
      name,
      kelas,
      jurusan,
    };

    const updated = [...siswa, newSiswa];
    setSiswa(updated);
    await AsyncStorage.setItem("siswa", JSON.stringify(updated));

    setName("");
    setKelas("");
    setJurusan("");
  }

  function openEdit(item: Siswa) {
    setEditId(item.id);
    setEditName(item.name);
    setEditKelas(item.kelas);
    setEditJurusan(item.jurusan);
    setVisible(true);
  }

  async function saveEdit() {
    if (!editId) return;

    const updated = siswa.map((item) =>
      item.id === editId
        ? {
            ...item,
            name: editName,
            kelas: editKelas,
            jurusan: editJurusan,
          }
        : item
    );

    setSiswa(updated);
    await AsyncStorage.setItem("siswa", JSON.stringify(updated));

    setVisible(false);
    setEditId(null);
  }

  async function hapusSiswa(id: string) {
    const updated = siswa.filter((item) => item.id !== id);
    setSiswa(updated);
    await AsyncStorage.setItem("siswa", JSON.stringify(updated));
  }

  useEffect(() => {
    loadSiswa();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.BackAction />
        <Appbar.Content title="Data Siswa" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        {/* INFO */}
        <Surface style={{ padding: 16, borderRadius: 12 }} elevation={2}>
          <Text variant="titleMedium">Jumlah Siswa</Text>
          <Text variant="headlineLarge">{siswa.length}</Text>
        </Surface>

        {/* FORM TAMBAH */}
        <Surface style={{ padding: 16, borderRadius: 12 }} elevation={2}>
          <Text variant="titleLarge" style={{ marginBottom: 12 }}>
            Tambah Siswa
          </Text>

          <TextInput
            mode="outlined"
            label="Nama"
            value={name}
            onChangeText={setName}
            style={{ marginBottom: 8 }}
          />
          <TextInput
            mode="outlined"
            label="Kelas"
            value={kelas}
            onChangeText={setKelas}
            style={{ marginBottom: 8 }}
          />
          <TextInput
            mode="outlined"
            label="Jurusan"
            value={jurusan}
            onChangeText={setJurusan}
            style={{ marginBottom: 12 }}
          />

          <Button mode="contained" onPress={tambahSiswa}>
            Tambah
          </Button>
        </Surface>

        {/* LIST */}
        <Surface style={{ padding: 16, borderRadius: 12 }} elevation={2}>
          <Text variant="titleLarge" style={{ marginBottom: 12 }}>
            Daftar Siswa
          </Text>

          {siswa.length === 0 && (
            <Text style={{ textAlign: "center", opacity: 0.6 }}>
              Belum ada data siswa
            </Text>
          )}

          {siswa.map((item) => (
            <View key={item.id}>
              <List.Item
                title={item.name}
                description={`${item.kelas} • ${item.jurusan}`}
                right={() => (
                  <View style={{ flexDirection: "row" }}>
                    <Button compact onPress={() => openEdit(item)}>
                      Edit
                    </Button>
                    <Button
                      compact
                      textColor="red"
                      onPress={() => hapusSiswa(item.id)}
                    >
                      Hapus
                    </Button>
                  </View>
                )}
              />
              <Divider />
            </View>
          ))}
        </Surface>
      </ScrollView>

      {/* EDIT DIALOG */}
      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Edit Siswa</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              label="Nama"
              value={editName}
              onChangeText={setEditName}
              style={{ marginBottom: 8 }}
            />
            <TextInput
              mode="outlined"
              label="Kelas"
              value={editKelas}
              onChangeText={setEditKelas}
              style={{ marginBottom: 8 }}
            />
            <TextInput
              mode="outlined"
              label="Jurusan"
              value={editJurusan}
              onChangeText={setEditJurusan}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVisible(false)}>Batal</Button>
            <Button onPress={saveEdit}>Simpan</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}
