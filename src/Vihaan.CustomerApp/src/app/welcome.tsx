import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WelcomeScreen() {
  const router = useRouter();

  const openLogin = () => router.push("/login");

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoMark}>
            <Text style={styles.logoLetter}>V</Text>
          </View>

          <View style={styles.brandText}>
            <Text style={styles.brandName}>VIHAAN</Text>
            <Text style={styles.brandSubtitle}>HOME SERVICES</Text>
          </View>
        </View>

        <Image
          source={require("../../assets/images/welcome-living-room.png")}
          style={styles.heroImage}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <Text style={styles.heading}>Welcome to Vihaan!</Text>

          <Text style={styles.description}>
            Your Home, Our Care. Professional Services at Your Doorstep.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.getStartedButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={openLogin}
          >
            <Text style={styles.getStartedText}>Get Started</Text>
          </Pressable>

          <Pressable style={styles.loginLink} onPress={openLogin}>
            <Text style={styles.loginText}>
              Already have an account?{" "}
              <Text style={styles.loginHighlight}>Login</Text>
            </Text>
          </Pressable>
        </View>

        <View style={styles.bottomAccent} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  logoMark: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#102542",
    borderWidth: 2,
    borderColor: "#C9A44C",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  logoLetter: {
    color: "#D8B45A",
    fontSize: 30,
    fontWeight: "bold",
  },
  brandText: {
    alignItems: "flex-start",
  },
  brandName: {
    color: "#102542",
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: 2,
  },
  brandSubtitle: {
    color: "#B18A36",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 3,
    marginTop: 1,
  },
  heroImage: {
    width: "100%",
    height: 290,
    borderRadius: 18,
    backgroundColor: "#F2F0EB",
  },
  content: {
    alignItems: "center",
    paddingTop: 30,
  },
  heading: {
    color: "#102542",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  description: {
    color: "#6B7280",
    fontSize: 15,
    lineHeight: 24,
    textAlign: "center",
    marginTop: 12,
    paddingHorizontal: 8,
  },
  getStartedButton: {
    width: "100%",
    height: 54,
    backgroundColor: "#102542",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    borderBottomWidth: 3,
    borderBottomColor: "#C9A44C",
  },
  getStartedText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  buttonPressed: {
    opacity: 0.8,
  },
  loginLink: {
    marginTop: 22,
    padding: 8,
  },
  loginText: {
    color: "#6B7280",
    fontSize: 14,
  },
  loginHighlight: {
    color: "#B18A36",
    fontWeight: "800",
  },
  bottomAccent: {
    height: 4,
    width: 70,
    backgroundColor: "#C9A44C",
    borderRadius: 4,
    alignSelf: "center",
    marginTop: 24,
  },
});
