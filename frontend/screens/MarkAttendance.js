import { View, Text, TouchableOpacity, TextInput, Alert } from "react-native";
import { useState } from "react";
import { markAttendance } from "../api/api";

export default function MarkAttendance({ route, navigation }) {
  const { user } = route.params;
  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState("");
  const [status, setStatus] = useState("Present");

  const handleMarkAttendance = async () => {
    if (!studentId || !subject) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    try {
      await markAttendance({ student: studentId, subject, status });
      Alert.alert("Success", `${status} marked for student`);
      setStudentId("");
      setSubject("");
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Failed to mark attendance");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mark Attendance</Text>

      <TextInput
        placeholder="Student ID"
        value={studentId}
        onChangeText={setStudentId}
        style={styles.input}
      />

      <TextInput
        placeholder="Subject"
        value={subject}
        onChangeText={setSubject}
        style={styles.input}
      />

      <View style={styles.statusContainer}>
        <TouchableOpacity
          style={[styles.statusBtn, status === "Present" && styles.selected]}
          onPress={() => setStatus("Present")}
        >
          <Text style={styles.btnText}>Present</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.statusBtn, status === "Absent" && styles.selected]}
          onPress={() => setStatus("Absent")}
        >
          <Text style={styles.btnText}>Absent</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.markBtn} onPress={handleMarkAttendance}>
        <Text style={styles.btnText}>Mark Attendance</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.btnText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = {
  container: { flex: 1, padding: 20, justifyContent: "center" },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 20 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 8, marginBottom: 12 },
  statusContainer: { flexDirection: "row", marginBottom: 15 },
  statusBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: "center", backgroundColor: "#e5e5e5", marginRight: 10 },
  selected: { backgroundColor: "#2563eb" },
  markBtn: { backgroundColor: "#2563eb", padding: 15, borderRadius: 8, alignItems: "center", marginBottom: 10 },
  backBtn: { backgroundColor: "#dc2626", padding: 15, borderRadius: 8, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "bold" },
};
