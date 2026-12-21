
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import { useCallback, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { getMyBookings, CustomerBooking } from "../../services/api";

export default function BookingsScreen() {
  const router = useRouter();

  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getMyBookings();
      setBookings(result);
    } catch (err) {
      console.error("Bookings API error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings])
  );

  function getStatusColor(status: string) {
    switch (status.toLowerCase()) {
      case "completed":
        return "#16A34A";
      case "cancelled":
        return "#DC2626";
      case "confirmed":
      case "assigned":
        return "#2563EB";
      default:
        return "#D97706";
    }
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>
        <Text style={styles.subtitle}>
          Track and manage your service bookings
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#142B52" style={styles.loader} />
      ) : error ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadBookings}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : bookings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>No bookings yet</Text>
          <Text style={styles.emptyText}>
            Your service bookings will appear here.
          </Text>

          <TouchableOpacity
            style={styles.exploreButton}
            onPress={() => router.push("/")}
          >
            <Text style={styles.exploreButtonText}>Explore Services</Text>
          </TouchableOpacity>
        </View>
           ) : (
        <View style={styles.bookingList}>
          {bookings.map((booking) => (
            <View key={booking.id} style={styles.bookingCard}>
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={() =>
      router.push({
        pathname: "/booking-details/[id]",
        params: { id: booking.id.toString() },
      })
    }
  >
    <View style={styles.cardHeader}>
      <Text style={styles.serviceName}>{booking.serviceName}</Text>
      <Text
        style={[
          styles.status,
          { color: getStatusColor(booking.status) },
        ]}
      >
        {booking.status}
      </Text>
    </View>

    <Text style={styles.bookingId}>Booking #{booking.id}</Text>

    <View style={styles.divider} />

    <Text style={styles.detail}>
      📅 {new Date(booking.scheduledAt).toLocaleString()}
    </Text>

    <Text style={styles.detail}>
      📍 {booking.addressLine}, {booking.city} - {booking.postalCode}
    </Text>

    <Text style={styles.price}>₹{booking.price}</Text>

    {booking.professionalName ? (
      <Text style={styles.detail}>
        Professional: {booking.professionalName}
      </Text>
    ) : null}
  </TouchableOpacity>

  {booking.status.toLowerCase() === "completed" && (
    <TouchableOpacity
      style={{
        backgroundColor: "#142B52",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10,
      }}
      onPress={() =>
        router.push({
          pathname: "/booking/[id]",
          params: {
            id: booking.serviceId.toString(),
            customerAddressId: booking.customerAddressId?.toString() ?? "",
          },
        })
      }
    >
      <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
        Book Again
      </Text>
    </TouchableOpacity>
  )}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  header: {
    backgroundColor: "#142B52",
    padding: 24,
    paddingTop: 35,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 14,
    color: "#D8E1EF",
    marginTop: 6,
  },
  loader: {
    marginTop: 60,
  },
  bookingList: {
    padding: 16,
  },
  bookingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  serviceName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#142B52",
    flex: 1,
  },
  status: {
    fontSize: 13,
    fontWeight: "bold",
    textTransform: "capitalize",
    marginLeft: 8,
  },
  bookingId: {
    fontSize: 12,
    color: "#777777",
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 12,
  },
  detail: {
    fontSize: 13,
    color: "#555555",
    marginBottom: 9,
  },
  price: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#142B52",
    marginTop: 4,
    marginBottom: 10,
  },
  emptyContainer: {
    alignItems: "center",
    padding: 35,
    marginTop: 35,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#142B52",
    marginTop: 15,
  },
  emptyText: {
    fontSize: 14,
    color: "#777777",
    textAlign: "center",
    marginTop: 8,
  },
  errorText: {
    color: "#DC2626",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#142B52",
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  exploreButton: {
    backgroundColor: "#142B52",
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 9,
    marginTop: 20,
  },
  exploreButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
