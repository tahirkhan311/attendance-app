import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from "react-native";
import { useState } from "react";
import { registerUser } from "../api/api";

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim() || !role.trim()) {
      Alert.alert("❌ Invalid Input", "All fields are required. Please fill in all information.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("❌ Invalid Password", "Password must be at least 6 characters long.");
      return;
    }

    if (!email.includes('@')) {
      Alert.alert("❌ Invalid Email", "Please enter a valid email address.");
      return;
    }

    const validRoles = ['student', 'teacher', 'admin'];
    if (!validRoles.includes(role.toLowerCase())) {
      Alert.alert("❌ Invalid Role", "Role must be: student, teacher, or admin");
      return;
    }

    setLoading(true);
    try {
      const payload = { name: name.trim(), email: email.trim().toLowerCase(), password, role: role.toLowerCase() };
      console.log("📤 Sending registration data:", payload);
      
      const res = await registerUser(payload);
      
      console.log("✅ Registration response:", res.data);
      Alert.alert("✅ Success", "Account created successfully! You can now login.", [
        { text: "OK", onPress: () => navigation.replace("Login") }
      ]);
    } catch (err) {
      console.error("❌ Registration error:", err);
      
      let errorMsg = "Unable to connect to server. Please check your internet connection.";
      
      if (err.response) {
        console.error("Backend error response:", err.response.data);
        errorMsg = err.response.data?.message || err.response.statusText || "Server error";
      } else if (err.request) {
        console.error("No response from server:", err.request);
        errorMsg = "No response from server. Is the backend running?";
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      Alert.alert("❌ Registration Failed", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📝 Create Account</Text>
        <Text style={styles.subtitle}>Join the attendance system</Text>
      </View>

      <View style={styles.form}>
        <TextInput 
          placeholder="Full Name" 
          value={name} 
          onChangeText={setName} 
          style={styles.input}
          autoCapitalize="words"
        />
        <TextInput 
          placeholder="Email Address" 
          value={email} 
          onChangeText={setEmail} 
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput 
          placeholder="Password (min 6 characters)" 
          secureTextEntry 
          value={password} 
          onChangeText={setPassword} 
          style={styles.input}
        />
        
        <Text style={styles.label}>Select Role:</Text>
        <View style={styles.roleContainer}>
          {['student', 'teacher', 'admin'].map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.roleBtn, role === r && styles.roleSelected]}
              onPress={() => setRole(r)}
            >
              <Text style={[styles.roleText, role === r && styles.roleTextSelected]}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          onPress={handleRegister} 
          style={[styles.btn, loading && styles.btnDisabled]}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Create Account</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Login")} style={styles.linkBtn}>
          <Text style={styles.linkText}>Already have an account? <Text style={styles.linkBold}>Login</Text></Text>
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
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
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
  roleContainer: {
    flexDirection: "row",
    marginBottom: 20,
    gap: 8,
  },
  roleBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  roleSelected: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },
  roleText: {
    color: "#64748b",
    fontWeight: "600",
  },
  roleTextSelected: {
    color: "#fff",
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
