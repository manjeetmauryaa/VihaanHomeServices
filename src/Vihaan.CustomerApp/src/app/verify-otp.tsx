
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { verifyOtp } from "../services/api";
import { saveAccessToken } from "../services/authStorage";
import { registerForPushNotificationsAsync } from "../services/pushNotifications";

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { phoneNumber } = useLocalSearchParams<{
    phoneNumber: string;
  }>();

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleVerifyOtp() {
    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    if (!phoneNumber) {
      setError("Mobile number is missing. Please try again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await verifyOtp({
        phoneNumber,
        otp,
      });

      await saveAccessToken(response.accessToken);

try {
  await registerForPushNotificationsAsync();
} catch (pushError) {
  console.error("Push notification registration failed:", pushError);
}

router.replace("/(tabs)");
    } catch (err) {
  console.error("OTP verification error:", err);

  const errorMessage = String(err);

  if (errorMessage.includes("Full name is required for new customers")) {
    router.replace({
      pathname: "/complete-profile",
      params: {
        phoneNumber,
        otp,
      },
    });
    return;
  }

  setError("Invalid or expired OTP. Please try again.");
} finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.logo}>VIHAAN</Text>
        <Text style={styles.tagline}>Your Home, Our Responsibility.</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Verify OTP</Text>

          <Text style={styles.subtitle}>
            Enter the 6-digit verification code sent to +91 {phoneNumber}
          </Text>

          <Text style={styles.label}>One-Time Password</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter 6-digit OTP"
            placeholderTextColor="#999"
            keyboardType="number-pad"
            maxLength={6}
            value={otp}
            onChangeText={(value) => {
              setOtp(value.replace(/\D/g, ""));
              setError("");
            }}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={styles.button}
            onPress={handleVerifyOtp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Verify & Continue</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    justifyContent: "center",
  },
  content: {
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
    fontSize: 25,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#777",
    marginTop: 8,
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
    fontSize: 20,
    letterSpacing: 8,
  },
  error: {
    color: "red",
    marginTop: 10,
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
