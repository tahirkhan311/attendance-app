import { View, Text, TouchableOpacity, FlatList, Alert, ActivityIndicator, ScrollView, Animated } from "react-native";
import { useState, useEffect } from "react";
import { getAllStudents, markAttendance } from "../api/api";

export default function TeacherDashboard({ route, navigation }) {
  const { user } = route.params;
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(null);
  const [markedStatus, setMarkedStatus] = useState({}); // Track status by student ID

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await getAllStudents();
      setStudents(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Fetch students error:", err);
      const errorMsg = err.response?.data?.message || err.message || "Unable to load students";
      Alert.alert("⚠️ Error", errorMsg);
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (studentId, studentName, status) => {
    setMarking(studentId + status);
    try {
      console.log("📌 Marking attendance:", { studentId, studentName, status });
      const payload = { student: studentId, status, markedBy: user._id };
      const res = await markAttendance(payload);
      console.log("✅ Mark attendance response:", res.data);

      // Update marked status
      setMarkedStatus(prev => ({
        ...prev,
        [studentId]: status
      }));

      Alert.alert("✅ Success", `${studentName} marked as ${status}`);
    } catch (err) {
      console.error("❌ Mark attendance error:", err);
      const errorMsg = err.response?.data?.message || err.message || "Unable to mark attendance";
      Alert.alert("❌ Error", errorMsg);
    } finally {
      setMarking(null);
    }
  };

  const renderItem = ({ item }) => {
    const status = markedStatus[item._id]; // Get status for this student
    const isMarking = marking === (item._id + "Present") || marking === (item._id + "Absent");

    return (
      <View style={styles.studentCard}>
        <View style={styles.studentInfo}>
          <View style={styles.studentDetails}>
            <Text style={styles.studentName}>👤 {item.name}</Text>
            <Text style={styles.studentEmail}>{item.email}</Text>
          </View>
          {status && (
            <View
              style={[
                styles.statusBadge,
                status === "Present" ? styles.badgePresent : styles.badgeAbsent,
              ]}
            >
              <Text style={styles.badgeText}>{status === "Present" ? "✓" : "✗"}</Text>
            </View>
          )}
        </View>

        <View style={styles.btnContainer}>
          <TouchableOpacity
            style={[
              styles.statusBtn,
              styles.presentBtn,
              status === "Present" && styles.selectedPresent,
              isMarking && marking === (item._id + "Present") && styles.btnLoading,
            ]}
            onPress={() => handleMarkAttendance(item._id, item.name, "Present")}
            disabled={isMarking}
          >
            {marking === (item._id + "Present") ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={[styles.statusText, status === "Present" ? { color: "#fff" } : { color: "#16a34a" }]}>✓ Present</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.statusBtn,
              styles.absentBtn,
              status === "Absent" && styles.selectedAbsent,
              isMarking && marking === (item._id + "Absent") && styles.btnLoading,
            ]}
            onPress={() => handleMarkAttendance(item._id, item.name, "Absent")}
            disabled={isMarking}
          >
            {marking === (item._id + "Absent") ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={[styles.statusText, status === "Absent" ? { color: "#fff" } : { color: "#dc2626" }]}>✗ Absent</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading students...</Text>
      </View>
    );
  }

  // Count marked attendance
  const presentCount = Object.values(markedStatus).filter(s => s === "Present").length;
  const absentCount = Object.values(markedStatus).filter(s => s === "Absent").length;
  const totalMarked = presentCount + absentCount;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📚 Teacher Dashboard</Text>
        <Text style={styles.subtitle}>Welcome, {user.name}</Text>
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStatsContainer}>
        <View style={[styles.quickStat, styles.presentStat]}>
          <Text style={styles.quickNumber}>{presentCount}</Text>
          <Text style={styles.quickLabel}>Present</Text>
        </View>
        <View style={[styles.quickStat, styles.absentStat]}>
          <Text style={styles.quickNumber}>{absentCount}</Text>
          <Text style={styles.quickLabel}>Absent</Text>
        </View>
        <View style={[styles.quickStat, styles.totalStat]}>
          <Text style={styles.quickNumber}>{totalMarked}/{students.length}</Text>
          <Text style={styles.quickLabel}>Marked</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Mark Attendance for {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</Text>

      {students.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>📭 No students found</Text>
        </View>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}

      <TouchableOpacity style={styles.logoutBtn} onPress={() => navigation.replace("Login")}>
        <Text style={styles.btnText}>🚪 Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = {
  container: { flex: 1, padding: 20, backgroundColor: "#f0f4f8" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f4f8",
  },
  loadingText: { marginTop: 10, color: "#64748b", fontSize: 16 },
  header: { marginBottom: 20 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1e293b" },
  subtitle: { fontSize: 14, color: "#64748b", marginTop: 4 },
  quickStatsContainer: {
    flexDirection: "row",
    marginBottom: 20,
    gap: 10,
  },
  quickStat: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  presentStat: { backgroundColor: "#dcfce7" },
  absentStat: { backgroundColor: "#fee2e2" },
  totalStat: { backgroundColor: "#dbeafe" },
  quickNumber: { fontSize: 20, fontWeight: "bold", color: "#1e293b" },
  quickLabel: { fontSize: 11, color: "#64748b", marginTop: 2 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 12,
  },
  list: { paddingBottom: 20 },
  studentCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  studentInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  studentDetails: { flex: 1 },
  studentName: { fontSize: 16, fontWeight: "600", color: "#1e293b", marginBottom: 2 },
  studentEmail: { fontSize: 13, color: "#64748b" },
  statusBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  badgePresent: { backgroundColor: "#16a34a" },
  badgeAbsent: { backgroundColor: "#dc2626" },
  badgeText: { color: "#fff", fontWeight: "bold", fontSize: 18 },
  btnContainer: {
    flexDirection: "row",
    gap: 10,
  },
  statusBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 2,
  },
  presentBtn: {
    backgroundColor: "#dcfce7",
    borderColor: "#16a34a",
  },
  absentBtn: {
    backgroundColor: "#fee2e2",
    borderColor: "#dc2626",
  },
  selectedPresent: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },
  selectedAbsent: {
    backgroundColor: "#dc2626",
    borderColor: "#dc2626",
  },
  btnLoading: { opacity: 0.7 },
  statusText: {
    fontWeight: "bold",
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: { fontSize: 16, color: "#94a3b8" },
  logoutBtn: {
    backgroundColor: "#475569",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
};
