import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import { getAttendance, markAttendance, getAllStudents } from "../api/api";

export default function ViewAttendance({ route }) {
  const { user } = route.params; // logged-in user
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]); // for teacher/admin
  const [subject, setSubject] = useState("Math"); // Example subject

  useEffect(() => {
    if (user.role === "student") {
      fetchStudentAttendance();
    } else {
      fetchAllStudents();
    }
  }, []);

  const fetchStudentAttendance = async () => {
    try {
      const res = await getAttendance(user._id);
      setAttendance(res.data);
    } catch (err) {
      Alert.alert("Error", "Cannot fetch attendance");
    }
  };

  const fetchAllStudents = async () => {
    try {
      // fetch all students from backend
      
const res = await getAllStudents();
setStudents(res.data);

    } catch (err) {
      Alert.alert("Error", "Cannot fetch students");
    }
  };

  const handleMarkAttendance = async (studentId, status) => {
    try {
      await markAttendance({ student: studentId, subject, status });
      Alert.alert("Success", `${status} marked`);
      if (user.role === "student") fetchStudentAttendance();
      else fetchAllStudents();
    } catch (err) {
      Alert.alert("Error", "Cannot mark attendance");
    }
  };

  // Render item for FlatList
  const renderItem = ({ item }) => {
    if (user.role === "student") {
      return (
        <View style={styles.item}>
          <Text>{item.subject} - {new Date(item.date).toLocaleDateString()}</Text>
          <Text>Status: {item.status}</Text>
        </View>
      );
    } else {
      // teacher/admin can mark
      return (
        <View style={styles.item}>
          <Text>{item.name}</Text>
          <View style={{ flexDirection: "row", marginTop: 5 }}>
            <TouchableOpacity style={[styles.btn, { backgroundColor: "green" }]} onPress={() => handleMarkAttendance(item._id, "Present")}>
              <Text style={styles.btnText}>Present</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, { backgroundColor: "red" }]} onPress={() => handleMarkAttendance(item._id, "Absent")}>
              <Text style={styles.btnText}>Absent</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 20 }}>
        Attendance
      </Text>
      <FlatList
        data={user.role === "student" ? attendance : students}
        keyExtractor={item => item._id}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 15,
    marginBottom: 10
  },
  btn: {
    padding: 10,
    marginRight: 10,
    borderRadius: 6
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold"
  }
});
