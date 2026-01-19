import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import { getAllUsers, markAttendance } from "../api/api";

export default function AdminDashboard({ route, navigation }) {
  const { user } = route.params;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(null);
  const [markedStatus, setMarkedStatus] = useState({}); // Track status by user ID

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers();
      setUsers(res.data);
    } catch (err) {
      console.error("Fetch users error:", err);
      const errorMsg = err.response?.data?.message || err.message || "Unable to load users";
      Alert.alert("⚠️ Error", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (userId, userName, status) => {
    setMarking(userId + status);
    try {
      console.log("📌 Marking attendance:", { userId, userName, status });
      const payload = { student: userId, status, markedBy: user._id };
      const res = await markAttendance(payload);
      console.log("✅ Mark attendance response:", res.data);

      // Update marked status
      setMarkedStatus(prev => ({
        ...prev,
        [userId]: status
      }));

      Alert.alert("✅ Success", `${userName} marked as ${status}`);
    } catch (err) {
      console.error("❌ Mark attendance error:", err);
      const errorMsg = err.response?.data?.message || err.message || "Unable to mark attendance";
      Alert.alert("❌ Error", errorMsg);
    } finally {
      setMarking(null);
    }
  };

  const renderItem = ({ item }) => {
    const isStudent = item.role === 'student';
    const status = markedStatus[item._id]; // Get status for this user
    const isMarking = marking === (item._id + "Present") || marking === (item._id + "Absent");

    return (
      <View style={styles.userCard}>
        <View style={styles.userHeader}>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>👤 {item.name}</Text>
            <Text style={styles.userEmail}>{item.email}</Text>
          </View>
          <View style={[styles.roleBadge, 
            item.role === 'admin' && styles.adminBadge,
            item.role === 'teacher' && styles.teacherBadge,
            item.role === 'student' && styles.studentBadge
          ]}>
            <Text style={styles.roleText}>{item.role.charAt(0).toUpperCase()}</Text>
          </View>
        </View>

        {isStudent && (
          <>
            {status && (
              <View style={[styles.statusIndicator, status === "Present" ? styles.indicatorPresent : styles.indicatorAbsent]}>
                <Text style={styles.indicatorText}>{status === "Present" ? "✓ Marked Present" : "✗ Marked Absent"}</Text>
              </View>
            )}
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
          </>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  const stats = {
    total: users.length,
    students: users.filter(u => u.role === 'student').length,
    teachers: users.filter(u => u.role === 'teacher').length,
    admins: users.filter(u => u.role === 'admin').length,
  };

  const students = users.filter(u => u.role === 'student');
  const presentCount = Object.values(markedStatus).filter(s => s === "Present").length;
  const absentCount = Object.values(markedStatus).filter(s => s === "Absent").length;
  const totalMarked = presentCount + absentCount;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>👑 Admin Dashboard</Text>
        <Text style={styles.subtitle}>Welcome, {user.name}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Users</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxStudent]}>
          <Text style={styles.statNumber}>{stats.students}</Text>
          <Text style={styles.statLabel}>Students</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxTeacher]}>
          <Text style={styles.statNumber}>{stats.teachers}</Text>
          <Text style={styles.statLabel}>Teachers</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxAdmin]}>
          <Text style={styles.statNumber}>{stats.admins}</Text>
          <Text style={styles.statLabel}>Admins</Text>
        </View>
      </View>

      {students.length > 0 && (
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
      )}

      <Text style={styles.sectionTitle}>All Users ({users.length})</Text>

      {users.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>📭 No users found</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}

      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => navigation.replace("Login")}
      >
        <Text style={styles.btnText}>🚪 Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = {
  container: { flex: 1, padding: 20, backgroundColor: "#f0f4f8" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f0f4f8" },
  loadingText: { marginTop: 10, color: "#64748b", fontSize: 16 },
  header: { marginBottom: 20 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1e293b" },
  subtitle: { fontSize: 14, color: "#64748b", marginTop: 4 },
  statsContainer: { flexDirection: "row", marginBottom: 12, gap: 6 },
  statBox: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statBoxStudent: { borderLeftWidth: 3, borderLeftColor: "#2563eb" },
  statBoxTeacher: { borderLeftWidth: 3, borderLeftColor: "#16a34a" },
  statBoxAdmin: { borderLeftWidth: 3, borderLeftColor: "#dc2626" },
  statNumber: { fontSize: 18, fontWeight: "bold", color: "#1e293b" },
  statLabel: { fontSize: 10, color: "#64748b", marginTop: 2 },
  quickStatsContainer: {
    flexDirection: "row",
    marginBottom: 16,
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
  quickNumber: { fontSize: 18, fontWeight: "bold", color: "#1e293b" },
  quickLabel: { fontSize: 11, color: "#64748b", marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: "#1e293b", marginBottom: 12 },
  list: { paddingBottom: 20 },
  userCard: {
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
  userHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  userDetails: { flex: 1 },
  userName: { fontSize: 16, fontWeight: "600", color: "#1e293b", marginBottom: 2 },
  userEmail: { fontSize: 13, color: "#64748b" },
  roleBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "bold",
  },
  adminBadge: { backgroundColor: "#fee2e2" },
  teacherBadge: { backgroundColor: "#dcfce7" },
  studentBadge: { backgroundColor: "#dbeafe" },
  roleText: { fontSize: 12, fontWeight: "bold", color: "#1e293b" },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: "center",
  },
  indicatorPresent: { backgroundColor: "#dcfce7" },
  indicatorAbsent: { backgroundColor: "#fee2e2" },
  indicatorText: { fontSize: 12, fontWeight: "600", color: "#1e293b" },
  btnContainer: { flexDirection: "row", gap: 10 },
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
    fontSize: 13,
  },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60 },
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
