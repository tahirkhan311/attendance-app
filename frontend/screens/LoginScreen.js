import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from "react-native";
import { useState } from "react";
import { loginUser } from "../api/api";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("❌ Invalid Input", "Please enter both email and password.");
      return;
    }

    if (!email.includes('@')) {
      Alert.alert("❌ Invalid Email", "Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await loginUser({ email: email.trim().toLowerCase(), password });
      const user = res.data.user;

      if (!user || !user.role) {
        Alert.alert("❌ Error", "Invalid user data received from server.");
        return;
      }

      // Navigate based on role
      if (user.role === "admin") {
        navigation.replace("AdminDashboard", { user });
      } else if (user.role === "teacher") {
        navigation.replace("TeacherDashboard", { user });
      } else if (user.role === "student") {
        navigation.replace("StudentDashboard", { user });
      } else {
        Alert.alert("❌ Error", "Unknown user role: " + user.role);
      }
    } catch (err) {
      console.error("Login error:", err);
      let errorMsg = "Unable to connect to server. Please check your internet connection.";
      
      if (err.response) {
        errorMsg = err.response.data?.message || "Invalid credentials. Please check your email and password.";
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      Alert.alert("❌ Login Failed", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>👋 Welcome Back</Text>
        <Text style={styles.subtitle}>Login to your account</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
          autoComplete="password"
        />

        <TouchableOpacity 
          style={[styles.btn, loading && styles.btnDisabled]} 
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Login</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Register")} style={styles.linkBtn}>
          <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Register</Text></Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = {
  container: {
    flexGrow: 1,
    backgroundColor: "#f0f4f8",
    padding: 20,
    justifyContent: "center",
  },
  header: {
    marginBottom: 30,
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
  },
  form: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  input: {
    borderWidth: 2,
    borderColor: "#e2e8f0",
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: "#f8fafc",
  },
  btn: {
    backgroundColor: "#2563eb",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  btnDisabled: {
    backgroundColor: "#94a3b8",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  linkBtn: {
    marginTop: 20,
    alignItems: "center",
  },
  linkText: {
    color: "#64748b",
    fontSize: 14,
  },
  linkBold: {
    color: "#2563eb",
    fontWeight: "bold",
  },
};
