
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, ChevronLeft } from "lucide-react-native";
import { useEffect, useRef } from "react";

export default function BookingConfirmationScreen() {
  const router = useRouter();

  const checkScale = useRef(new Animated.Value(0.3)).current;
const checkOpacity = useRef(new Animated.Value(0)).current;

useEffect(() => {
  Animated.parallel([
    Animated.spring(checkScale, {
      toValue: 1,
      friction: 4,
      tension: 80,
      useNativeDriver: true,
    }),
    Animated.timing(checkOpacity, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }),
  ]).start();
}, []);

  const { bookingId, scheduledAt } = useLocalSearchParams<{
    bookingId: string;
    scheduledAt: string;
  }>();

  const bookingDate = scheduledAt ? new Date(scheduledAt) : null;

  const formattedDate =
    bookingDate && !isNaN(bookingDate.getTime())
      ? bookingDate.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Not available";

  const formattedTime =
    bookingDate && !isNaN(bookingDate.getTime())
      ? bookingDate.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
        .toUpperCase()
      : "Not available";

  const displayBookingId = `VH${String(bookingId || "").padStart(5, "0")}`;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.replace("/(tabs)")}
      >
        <ChevronLeft size={25} color="#102542" />
      </TouchableOpacity>

      {/* SUCCESS ICON AND CELEBRATION */}
      <View style={styles.celebration}>
        <View style={[styles.confetti, styles.confetti1]} />
        <View style={[styles.confetti, styles.confetti2]} />
        <View style={[styles.confetti, styles.confetti3]} />
        <View style={[styles.confetti, styles.confetti4]} />
        <View style={[styles.confetti, styles.confetti5]} />
        <View style={[styles.confetti, styles.confetti6]} />
        <View style={[styles.confetti, styles.confetti7]} />
        <View style={[styles.confetti, styles.confetti8]} />

        <Animated.View
  style={[
    styles.successCircle,
    {
      opacity: checkOpacity,
      transform: [{ scale: checkScale }],
    },
  ]}
>
          <View style={styles.innerCircle}>
            <Check size={42} color="#D4AF37" strokeWidth={4} />
          </View>


        </Animated.View>
      </View>

      {/* CONFIRMATION MESSAGE */}
      <Text style={styles.heading}>Booking Confirmed!</Text>

      <Text style={styles.subtitle}>
        Your booking has been placed{"\n"}successfully
      </Text>

      {/* BOOKING DETAILS */}
      <View style={styles.bookingCard}>
        <Text style={styles.bookingLabel}>Booking ID</Text>

        <Text style={styles.bookingId}>
          {displayBookingId}
        </Text>

        <View style={styles.detailsRow}>
          <Text style={styles.detailValue}>{formattedDate}</Text>

          <View style={styles.verticalDivider} />

          <Text style={styles.detailValue}>{formattedTime}</Text>
        </View>
      </View>

      {/* NOTIFICATION MESSAGE */}
      <Text style={styles.info}>
        We will notify you before we arrive
      </Text>

      <View style={styles.bottomSection}>
        {/* TRACK BOOKING */}
        <TouchableOpacity
          style={styles.trackButton}
          activeOpacity={0.85}
          onPress={() =>
            router.replace({
              pathname: "/booking-details/[id]",
              params: { id: bookingId },
            })
          }
        >
          <Text style={styles.trackButtonText}>Track Booking</Text>
        </TouchableOpacity>

        {/* BACK TO HOME */}
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={styles.homeButtonText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 48,
  },

  backButton: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "flex-start",
  },

  celebration: {
    height: 145,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
    marginBottom: 12,
  },

  successCircle: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: "#D4AF37",
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
    elevation: 5,
    shadowColor: "#102542",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },

  innerCircle: {
    flex: 1,
    width: "100%",
    borderRadius: 45,
    backgroundColor: "#10376D",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  confetti: {
    position: "absolute",
    width: 5,
    height: 5,
    borderRadius: 2,
  },

  confetti1: {
    top: 12,
    left: "22%",
    backgroundColor: "#D4AF37",
    transform: [{ rotate: "35deg" }],
  },

  confetti2: {
    top: 34,
    right: "17%",
    backgroundColor: "#E58A42",
  },

  confetti3: {
    top: 75,
    left: "12%",
    backgroundColor: "#D4AF37",
  },

  confetti4: {
    bottom: 15,
    right: "23%",
    backgroundColor: "#10376D",
  },

  confetti5: {
    top: 20,
    right: "37%",
    backgroundColor: "#E58A42",
  },

  confetti6: {
    bottom: 24,
    left: "27%",
    backgroundColor: "#10376D",
  },

  confetti7: {
    top: 65,
    right: "9%",
    backgroundColor: "#D4AF37",
  },

  confetti8: {
    bottom: 30,
    right: "12%",
    backgroundColor: "#E58A42",
  },

  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: "#102542",
    textAlign: "center",
    marginTop: 5,
  },

  subtitle: {
    fontSize: 14,
    color: "#555555",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 23,
  },

  bookingCard: {
    backgroundColor: "#F8F9FC",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#D9DDE5",
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: "center",
  },

  bookingLabel: {
    fontSize: 12,
    color: "#555555",
    fontWeight: "500",
  },

  bookingId: {
    fontSize: 24,
    fontWeight: "800",
    color: "#102542",
    marginTop: 3,
    marginBottom: 13,
  },

  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },

  detailValue: {
    fontSize: 12,
    color: "#263238",
    fontWeight: "500",
    paddingHorizontal: 12,
  },

  verticalDivider: {
    width: 1,
    height: 17,
    backgroundColor: "#C7CBD2",
  },

  info: {
    fontSize: 12,
    color: "#666666",
    textAlign: "center",
    marginTop: 23,
  },

  bottomSection: {
    marginTop: "auto",
    paddingBottom: 22,
  },

  trackButton: {
    height: 52,
    backgroundColor: "#10376D",
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: "#102542",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  trackButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  homeButton: {
    alignItems: "center",
    paddingVertical: 15,
  },

  homeButtonText: {
    color: "#10376D",
    fontSize: 13,
    fontWeight: "700",
  },
});
