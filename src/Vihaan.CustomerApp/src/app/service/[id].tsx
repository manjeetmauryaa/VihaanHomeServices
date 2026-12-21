
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from "react-native";

import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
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
  const router = useRouter();

  const [service, setService] = useState<ServiceItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFavourite, setIsFavourite] = useState(false);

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
        <Text style={styles.loadingText}>Loading service...</Text>
      </View>
    );
  }

  if (error || !service) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* Top navigation */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={25} color="#102542" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Service Details</Text>

        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => setIsFavourite(!isFavourite)}
        >
          <Ionicons
            name={isFavourite ? "heart" : "heart-outline"}
            size={25}
            color="#E53935"
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Service hero image */}
        <View style={styles.imageContainer}>
          <Image
            source={getServiceImage(service.id)}
            style={styles.serviceImage}
            resizeMode="cover"
          />

          <View style={styles.popularBadge}>
            <Ionicons name="shield-checkmark" size={13} color="#B28A22" />
            <Text style={styles.popularText}>VIHAAN SERVICE</Text>
          </View>
        </View>

        {/* Overlapping service information card */}
        <View style={styles.detailsCard}>
          <View style={styles.titleRow}>
            <View style={styles.titleContainer}>
              <Text style={styles.serviceTitle}>{service.name}</Text>
              <Text style={styles.category}>
                {service.categoryName}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={22}
              color="#102542"
            />
          </View>

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>
              ₹{service.price.toFixed(0)}
            </Text>
            <Text style={styles.priceLabel}>Service Price</Text>
          </View>

          <View style={styles.divider} />

          {/* Service information */}
          <Text style={styles.sectionTitle}>Service Information</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons
                name="construct-outline"
                size={21}
                color="#102542"
              />
              <Text style={styles.infoText}>{service.categoryName}</Text>
            </View>

            <View style={styles.infoItem}>
              <Ionicons
                name="calendar-outline"
                size={21}
                color="#102542"
              />
              <Text style={styles.infoText}>Flexible Booking</Text>
            </View>

            <View style={styles.infoItem}>
              <Ionicons
                name="home-outline"
                size={21}
                color="#102542"
              />
              <Text style={styles.infoText}>At Home</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Service description */}
          <Text style={styles.sectionTitle}>Service Includes</Text>

          <View style={styles.descriptionRow}>
            <Ionicons
              name="checkmark-circle"
              size={19}
              color="#16803C"
            />
            <Text style={styles.description}>
              {service.description ||
                "Professional home service at your convenience."}
            </Text>
          </View>

          <View style={styles.footerNote}>
            <Ionicons
              name="shield-checkmark-outline"
              size={17}
              color="#B28A22"
            />
            <Text style={styles.footerText}>
              Your Home, Our Care.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Fixed bottom booking button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.bookButton}
          activeOpacity={0.85}
          onPress={() => router.push(`/booking/${id}`)}
        >
          <Text style={styles.bookButtonText}>Book Now</Text>
          <Ionicons
            name="arrow-forward"
            size={21}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F6F8",
  },
  header: {
    height: 58,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#102542",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  imageContainer: {
    width: "100%",
    height: 285,
    backgroundColor: "#E7ECF3",
  },
  serviceImage: {
    width: "100%",
    height: "100%",
  },
  popularBadge: {
    position: "absolute",
    top: 14,
    left: 15,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  popularText: {
    fontSize: 10,
    color: "#102542",
    fontWeight: "bold",
    letterSpacing: 0.4,
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 13,
    marginTop: -27,
    borderRadius: 17,
    padding: 17,
    elevation: 5,
    shadowColor: "#000000",
    shadowOpacity: 0.09,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 3 },
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleContainer: {
    flex: 1,
    paddingRight: 10,
  },
  serviceTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#102542",
  },
  category: {
    fontSize: 13,
    color: "#777777",
    marginTop: 5,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 17,
    gap: 10,
  },
  price: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#102542",
  },
  priceLabel: {
    color: "#777777",
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#ECEFF3",
    marginVertical: 17,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#102542",
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
  infoItem: {
    alignItems: "center",
    flex: 1,
    gap: 7,
  },
  infoText: {
    fontSize: 11,
    color: "#626D7B",
    textAlign: "center",
  },
  descriptionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
  },
  description: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
    color: "#626D7B",
  },
  footerNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 19,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#ECEFF3",
  },
  footerText: {
    color: "#B28A22",
    fontSize: 12,
    fontWeight: "600",
  },
  bottomBar: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 17,
    paddingTop: 12,
    paddingBottom: 22,
    borderTopWidth: 1,
    borderTopColor: "#ECEFF3",
  },
  bookButton: {
    backgroundColor: "#102542",
    height: 53,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  bookButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F7FA",
  },
  loadingText: {
    marginTop: 12,
    color: "#102542",
  },
  error: {
    color: "#B42318",
    fontSize: 16,
    marginBottom: 15,
  },
  backText: {
    color: "#102542",
    fontWeight: "bold",
  },
});
