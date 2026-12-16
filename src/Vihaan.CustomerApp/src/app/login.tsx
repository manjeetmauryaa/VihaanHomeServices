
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
import { useRouter } from "expo-router";
import { requestOtp } from "../services/api";

export default function LoginScreen() {
  const router = useRouter();

  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRequestOtp() {
    const phone = phoneNumber.trim();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await requestOtp(phone);

      router.push({
        pathname: "/verify-otp",
        params: { phoneNumber: phone },
      });
    } catch (err) {
  console.error("OTP request/navigation error:", err);

  setError(
    err instanceof Error
      ? err.message
      : "Unknown error occurred."
  );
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

        <Text style={styles.tagline}>
          Your Home, Our Responsibility.
        </Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Welcome!</Text>

          <Text style={styles.subtitle}>
            Enter your mobile number to continue.
          </Text>

          <Text style={styles.label}>Mobile Number</Text>

          <View style={styles.phoneContainer}>
            <Text style={styles.countryCode}>+91</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter 10-digit number"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              maxLength={10}
              value={phoneNumber}
              onChangeText={(value) => {
                setPhoneNumber(value.replace(/\D/g, ""));
                setError("");
              }}
            />
          </View>

          {error ? (
            <Text style={styles.error}>{error}</Text>
          ) : null}

          <TouchableOpacity
            style={styles.button}
            onPress={handleRequestOtp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Get OTP</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.footer}>
            We will send a verification code to your mobile number.
          </Text>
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
  },
  label: {
    color: "#102542",
    fontWeight: "600",
    marginBottom: 10,
  },
  phoneContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E5EC",
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  countryCode: {
    color: "#102542",
    fontWeight: "bold",
    fontSize: 16,
  },
  input: {
    flex: 1,
    padding: 15,
    color: "#102542",
    fontSize: 16,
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
  footer: {
    color: "#888",
    fontSize: 12,
    textAlign: "center",
    marginTop: 20,
    lineHeight: 18,
  },
});
