
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity
} from "react-native";


import { useEffect, useState } from "react";
import { useLocalSearchParams,useRouter } from "expo-router";
import { getServices, ServiceItem } from "../../services/api";


export default function ServiceDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [service, setService] = useState<ServiceItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    async function loadService() {
      try {
        const services = await getServices();

        const selectedService = services.find(
          (item) => item.id === Number(id)
        );

        if (!selectedService) {
          setError("Service not found.");
        } else {
          setService(selectedService);
        }
      } catch (err) {
        console.error("Service details error:", err);
        setError("Unable to load service details.");
      } finally {
        setLoading(false);
      }
    }

    loadService();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#102542" />
      </View>
    );
  }

  if (error || !service) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>VIHAAN</Text>

      <Text style={styles.title}>{service.name}</Text>

      <Text style={styles.category}>
        {service.categoryName}
      </Text>

      <Text style={styles.description}>
        {service.description}
      </Text>

      <Text style={styles.price}>
        ₹{service.price.toFixed(2)}
      </Text>

      <Text style={styles.note}>
        Trusted home services at your fingertips.
      </Text>
      <TouchableOpacity
  style={styles.bookButton}
  onPress={() => router.push(`/booking/${id}`)}
>
  <Text style={styles.bookButtonText}>
    Book Now
  </Text>
</TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    padding: 24,
    paddingTop: 60,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
  },
  brand: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#D4AF37",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#102542",
    marginTop: 35,
  },
  category: {
    fontSize: 16,
    color: "#777",
    marginTop: 10,
  },
  description: {
    fontSize: 16,
    color: "#444",
    marginTop: 25,
    lineHeight: 24,
  },
  price: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#B28A22",
    marginTop: 25,
  },
  note: {
    color: "#777",
    marginTop: 20,
  },
  error: {
    color: "red",
    fontSize: 16,
  },
  bookButton: {
  backgroundColor: "#102542",
  padding: 16,
  borderRadius: 12,
  alignItems: "center",
  marginTop: 30,
},

bookButtonText: {
  color: "white",
  fontSize: 17,
  fontWeight: "bold",
},
});
