import axios from "axios";
import { Platform } from "react-native";

// Automatically detect platform and use correct API URL
const getApiUrl = () => {
  if (Platform.OS === "web") {
    return "http://localhost:5000/api";
  } else if (Platform.OS === "android") {
    return "http://10.0.2.2:5000/api"; // Android emulator
  } else if (Platform.OS === "ios") {
    return "http://localhost:5000/api"; // iOS simulator
  }
  // For physical device, use your computer's IP address
  // Find your IP: Windows (ipconfig), Mac/Linux (ifconfig)
  return "http://192.168.1.100:5000/api";
};

const API_URL = getApiUrl();

console.log("🌐 API URL:", API_URL);

export const registerUser = async (data) => axios.post(`${API_URL}/auth/register`, data);
export const loginUser = async (data) => axios.post(`${API_URL}/auth/login`, data);
export const getAttendance = async (studentId) => axios.get(`${API_URL}/attendance/student/${studentId}`);
export const getAttendanceStats = async (studentId) => axios.get(`${API_URL}/attendance/student/${studentId}/stats`);

export const markAttendance = async (data) => {
  console.log("📤 Marking attendance with data:", data);
  try {
    const res = await axios.post(`${API_URL}/attendance/mark`, data);
    console.log("✅ Attendance marked response:", res.data);
    return res;
  } catch (err) {
    console.error("❌ Mark attendance API error:", err.response?.data || err.message);
    throw err;
  }
};

export const getAllStudents = async () => axios.get(`${API_URL}/auth/students`);
export const getAllUsers = async () => axios.get(`${API_URL}/auth/all`);
