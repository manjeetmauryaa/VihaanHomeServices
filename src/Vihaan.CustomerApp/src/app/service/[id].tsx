
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity
} from "react-native";


import { useEffect, useState } from "react";
import { useLocalSearchParams,useRouter } from "expo-router";
import { getServices, ServiceItem } from "../../services/api";

function getServiceImage(id: number) {
  switch (id) {
    case 1:
      return require("../../../assets/images/services/tap-repair.jpg");
    case 2:
      return require("../../../assets/images/services/pipe-installation.jpg");
    case 3:
      return require("../../../assets/images/services/fan-installation.jpg");
    case 4:
      return require("../../../assets/images/services/switch-repair.jpg");
    case 5:
      return require("../../../assets/images/services/bathroom-cleaning.jpg");
    case 6:
      return require("../../../assets/images/services/full-home-cleaning.jpg");
    case 7:
      return require("../../../assets/images/services/ac-general-service.jpg");
    case 8:
      return require("../../../assets/images/services/ac-repair.jpg");
    default:
      return require("../../../assets/images/services/tap-repair.jpg");
  }
}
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
      <Image
  source={getServiceImage(service.id)}
  style={styles.serviceImage}
  resizeMode="cover"
/>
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
serviceImage: {
  width: "100%",
  height: 230,
  borderRadius: 18,
  marginBottom: 20,
  backgroundColor: "#E7ECF3",
},
});
