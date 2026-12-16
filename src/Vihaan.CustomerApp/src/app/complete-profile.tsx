import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";

import { verifyOtp } from "../services/api";
import { saveAccessToken } from "../services/authStorage";
import { registerForPushNotificationsAsync } from "../services/pushNotifications";

export default function CompleteProfileScreen() {
  const router = useRouter();

  const { phoneNumber, otp } = useLocalSearchParams<{
    phoneNumber: string;
    otp: string;
  }>();

  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!fullName.trim()) {
      Alert.alert("Required", "Please enter your full name.");
      return;
    }

    try {
      setLoading(true);

      const response = await verifyOtp({
        phoneNumber,
        otp,
        fullName: fullName.trim(),
      });

      await saveAccessToken(response.accessToken);

try {
  await registerForPushNotificationsAsync();
} catch (pushError) {
  console.error("Push notification registration failed:", pushError);
}

router.replace("/(tabs)");
    } catch (error) {
      console.error("Profile completion error:", error);
      Alert.alert("Error", "Unable to complete your profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>VIHAAN</Text>
      <Text style={styles.tagline}>Your Home, Our Responsibility.</Text>

      <View style={styles.card}>
        <Text style={styles.heading}>Complete Your Profile</Text>

        <Text style={styles.subtitle}>
          Welcome to Vihaan! Please enter your name to continue.
        </Text>

        <Text style={styles.label}>Full Name</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          placeholderTextColor="#999"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Continue</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    justifyContent: "center",
    padding: 24,
  },
  logo: {
    color: "#102542",
    fontSize: 34,
    fontWeight: "bold",
    textAlign: "center",
  },
  tagline: {
    color: "#777",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 35,
  },
  card: {
    backgroundColor: "white",
    padding: 24,
    borderRadius: 18,
    elevation: 3,
  },
  heading: {
    color: "#102542",
    fontSize: 24,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#777",
    marginTop: 10,
    marginBottom: 28,
    lineHeight: 21,
  },
  label: {
    color: "#102542",
    fontWeight: "600",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E0E5EC",
    borderRadius: 10,
    padding: 15,
    color: "#102542",
    fontSize: 16,
  },
  button: {
    backgroundColor: "#102542",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 24,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});