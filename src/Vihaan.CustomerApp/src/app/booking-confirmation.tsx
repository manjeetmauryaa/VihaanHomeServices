
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  CheckCircle2,
  CalendarDays,
  MapPin,
  ClipboardList,
  Home,
} from "lucide-react-native";

export default function BookingConfirmationScreen() {
  const router = useRouter();

  const {
    bookingId,
    serviceName,
    scheduledAt,
    addressLine,
    city,
    postalCode,
    price,
    status,
  } = useLocalSearchParams<{
    bookingId: string;
    serviceName: string;
    scheduledAt: string;
    addressLine: string;
    city: string;
    postalCode: string;
    price: string;
    status: string;
  }>();

  const formattedDate = scheduledAt
    ? new Date(scheduledAt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Not available";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.successIcon}>
        <CheckCircle2 size={64} color="#16803C" />
      </View>

      <Text style={styles.heading}>Booking Successful!</Text>
      <Text style={styles.subtitle}>
        Your service booking has been received successfully.
      </Text>

      <View style={styles.bookingCard}>
        <Text style={styles.bookingLabel}>BOOKING ID</Text>
        <Text style={styles.bookingId}>#{bookingId}</Text>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <ClipboardList size={21} color="#102542" />
          <View style={styles.detailText}>
            <Text style={styles.label}>Service</Text>
            <Text style={styles.value}>{serviceName}</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <CalendarDays size={21} color="#102542" />
          <View style={styles.detailText}>
            <Text style={styles.label}>Scheduled Date & Time</Text>
            <Text style={styles.value}>{formattedDate}</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <MapPin size={21} color="#102542" />
          <View style={styles.detailText}>
            <Text style={styles.label}>Service Address</Text>
            <Text style={styles.value}>
              {addressLine}, {city} - {postalCode}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={styles.label}>Booking Amount</Text>
          <Text style={styles.amount}>
            ₹{Number(price || 0).toLocaleString("en-IN")}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.label}>Status</Text>
          <Text style={styles.status}>{status}</Text>
        </View>
      </View>

      <Text style={styles.info}>
        You can check your booking details and updates from My Bookings.
      </Text>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => router.replace("/(tabs)")}
      >
        <Home size={19} color="white" />
        <Text style={styles.primaryButtonText}>Back to Home</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() =>
          router.replace({
            pathname: "/booking-details/[id]",
            params: { id: bookingId },
          })
        }
      >
        <Text style={styles.secondaryButtonText}>View Booking Details</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  content: {
    padding: 22,
    paddingTop: 65,
    paddingBottom: 40,
  },
  successIcon: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#E7F6EC",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 20,
  },
  heading: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#102542",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#777",
    textAlign: "center",
    marginTop: 9,
    marginBottom: 25,
    lineHeight: 22,
  },
  bookingCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E5EAF0",
  },
  bookingLabel: {
    color: "#777",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  bookingId: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#102542",
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: "#E8ECF1",
    marginVertical: 18,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 19,
    gap: 12,
  },
  detailText: {
    flex: 1,
  },
  label: {
    color: "#777",
    fontSize: 13,
  },
  value: {
    color: "#102542",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 5,
    lineHeight: 22,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  amount: {
    color: "#102542",
    fontSize: 20,
    fontWeight: "bold",
  },
  status: {
    color: "#16803C",
    fontWeight: "bold",
    fontSize: 14,
  },
  info: {
    textAlign: "center",
    color: "#777",
    fontSize: 13,
    lineHeight: 21,
    marginVertical: 22,
  },
  primaryButton: {
    backgroundColor: "#102542",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  primaryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondaryButton: {
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  secondaryButtonText: {
    color: "#102542",
    fontWeight: "600",
    fontSize: 15,
  },
});
