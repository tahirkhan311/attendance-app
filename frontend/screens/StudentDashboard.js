import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from "react-native";
import { useState, useEffect } from "react";
import { getAttendance, getAttendanceStats } from "../api/api";

export default function StudentDashboard({ route, navigation }) {
  const { user } = route.params;
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, percentage: 0, recommendation: "" });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const [resAttendance, resStats] = await Promise.all([
        getAttendance(user._id),
        getAttendanceStats(user._id)
      ]);
      setRecords(resAttendance.data);
      setStats(resStats.data);
    } catch (err) {
      console.error("Fetch attendance error:", err);
      const errorMsg = err.response?.data?.message || err.message || "Unable to load attendance records";
      Alert.alert("⚠️ Error", errorMsg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAttendance();
  };

  const getRecommendationColor = (percentage) => {
    if (percentage >= 85) return "#16a34a";
    if (percentage >= 75) return "#f59e0b";
    return "#dc2626";
  };

  const getRecommendationBgColor = (percentage) => {
    if (percentage >= 85) return "#dcfce7";
    if (percentage >= 75) return "#fef3c7";
    return "#fee2e2";
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <View style={styles.itemHeader}>
        <Text style={styles.date}>📅 {new Date(item.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</Text>
        <View style={[styles.badge, item.status === "Present" ? styles.badgePresent : styles.badgeAbsent]}>
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.markedBy}>Marked by: {item.markedBy?.name || 'Unknown'}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading your attendance...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>👋 Welcome, {user.name}!</Text>
        <Text style={styles.role}>Student Dashboard</Text>
      </View>

      {/* Main Percentage Card */}
      <View style={[styles.percentageCard, { backgroundColor: getRecommendationBgColor(stats.percentage) }]}>
        <Text style={styles.percentageLabel}>Your Attendance</Text>
        <Text style={[styles.percentageValue, { color: getRecommendationColor(stats.percentage) }]}>
          {stats.percentage}%
        </Text>
        <View style={styles.statsSmallContainer}>
          <View style={styles.statsSmall}>
            <Text style={[styles.statsSmallNumber, { color: "#16a34a" }]}>{stats.present}</Text>
            <Text style={styles.statsSmallLabel}>Present</Text>
          </View>
          <View style={styles.statsSmall}>
            <Text style={[styles.statsSmallNumber, { color: "#dc2626" }]}>{stats.absent}</Text>
            <Text style={styles.statsSmallLabel}>Absent</Text>
          </View>
          <View style={styles.statsSmall}>
            <Text style={styles.statsSmallNumber}>{stats.total}</Text>
            <Text style={styles.statsSmallLabel}>Total</Text>
          </View>
        </View>
      </View>

      {/* Recommendation Card */}
      {stats.recommendation && (
        <View style={[styles.recommendationCard, { backgroundColor: getRecommendationBgColor(stats.percentage) }]}>
          <Text style={[styles.recommendationText, { color: getRecommendationColor(stats.percentage) }]}>
            {stats.recommendation}
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Attendance History</Text>

      {records.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>📭 No attendance records yet</Text>
        </View>
      ) : (
        <FlatList
          scrollEnabled={false}
          data={records}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}

      <TouchableOpacity style={styles.logoutBtn} onPress={() => navigation.replace("Login")}>
        <Text style={styles.btnText}>🚪 Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = {
  container: { flex: 1, padding: 20, backgroundColor: "#f0f4f8" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f0f4f8" },
  loadingText: { marginTop: 10, color: "#64748b", fontSize: 16 },
  header: { marginBottom: 20 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1e293b" },
  role: { fontSize: 14, color: "#64748b", marginTop: 4 },
  percentageCard: {
    padding: 24,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    alignItems: "center"
  },
  percentageLabel: { fontSize: 16, color: "#64748b", fontWeight: "500", marginBottom: 8 },
  percentageValue: { fontSize: 56, fontWeight: "bold", marginBottom: 16 },
  statsSmallContainer: { flexDirection: "row", justifyContent: "space-around", width: "100%" },
  statsSmall: { alignItems: "center" },
  statsSmallNumber: { fontSize: 24, fontWeight: "bold", color: "#1e293b" },
  statsSmallLabel: { fontSize: 12, color: "#64748b", marginTop: 4 },
  recommendationCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#2563eb"
  },
  recommendationText: { fontSize: 14, fontWeight: "600", lineHeight: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: "#1e293b", marginBottom: 12 },
  list: { paddingBottom: 20 },
  itemContainer: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8
  },
  date: { fontSize: 14, color: "#64748b", flex: 1 },
  markedBy: { fontSize: 13, color: "#94a3b8", marginTop: 8 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  badgePresent: { backgroundColor: "#dcfce7" },
  badgeAbsent: { backgroundColor: "#fee2e2" },
  badgeText: { fontSize: 12, fontWeight: "600", color: "#1e293b" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60 },
  emptyText: { fontSize: 16, color: "#94a3b8" },
  logoutBtn: {
    backgroundColor: "#dc2626",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3
  },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
};
