
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  getCustomerProfessionals,
  CustomerProfessional,
} from "../services/api";

export default function ProfessionalsScreen() {
  const router = useRouter();

  const [professionals, setProfessionals] = useState<CustomerProfessional[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfessionals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getCustomerProfessionals();
      setProfessionals(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load professionals."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfessionals();
  }, [loadProfessionals]);

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>Our Professionals</Text>
      <Text style={styles.subtitle}>
        Meet the people who take care of your home.
      </Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#D4AF37"
          style={styles.loader}
        />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadProfessionals}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : professionals.length === 0 ? (
        <Text style={styles.empty}>
          No professionals are currently available.
        </Text>
      ) : (
        professionals.map((professional) => (
          <TouchableOpacity
            key={professional.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: "/professional-profile/[id]",
                params: { id: String(professional.id) },
              })
            }
          >
            <View style={styles.cardHeader}>
              {professional.profileImageUrl ? (
                <Image
                  source={{ uri: professional.profileImageUrl }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>
                    {professional.fullName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}

              <View style={styles.details}>
                <Text style={styles.name}>{professional.fullName}</Text>
                <Text style={styles.experience}>
                  {professional.experienceYears} years experience
                </Text>
                <Text style={styles.rating}>
                  ★ {professional.averageRating.toFixed(1)} / 5
                  <Text style={styles.reviews}>
                    {" "}({professional.totalReviews} reviews)
                  </Text>
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.serviceHeading}>Services offered</Text>

            {professional.services.length > 0 ? (
              <View style={styles.serviceList}>
                {professional.services.map((service) => (
                  <View key={service.serviceId} style={styles.serviceChip}>
                    <Text style={styles.serviceText}>
                      {service.serviceName}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyService}>No services listed.</Text>
            )}

            <Text style={styles.viewProfile}>View Profile →</Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    padding: 20,
  },
  backButton: {
    marginBottom: 18,
  },
  backText: {
    color: "#102542",
    fontSize: 15,
    fontWeight: "600",
  },
  heading: {
    fontSize: 27,
    fontWeight: "800",
    color: "#102542",
  },
  subtitle: {
    fontSize: 14,
    color: "#687386",
    marginTop: 7,
    marginBottom: 22,
  },
  loader: {
    marginTop: 60,
  },
  center: {
    alignItems: "center",
    marginTop: 40,
  },
  error: {
    color: "#C0392B",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#102542",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 15,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  empty: {
    textAlign: "center",
    color: "#687386",
    marginTop: 35,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E9ECF2",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#E9EDF3",
  },
  avatarPlaceholder: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#102542",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 29,
    fontWeight: "800",
    color: "#D4AF37",
  },
  details: {
    flex: 1,
    marginLeft: 15,
  },
  name: {
    fontSize: 18,
    fontWeight: "800",
    color: "#102542",
  },
  experience: {
    color: "#687386",
    fontSize: 13,
    marginTop: 5,
  },
  rating: {
    color: "#B28A22",
    fontWeight: "800",
    marginTop: 7,
  },
  reviews: {
    color: "#687386",
    fontWeight: "400",
  },
  divider: {
    height: 1,
    backgroundColor: "#E9ECF2",
    marginVertical: 16,
  },
  serviceHeading: {
    color: "#102542",
    fontWeight: "700",
    marginBottom: 10,
  },
  serviceList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  serviceChip: {
    backgroundColor: "#F5F1E5",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  serviceText: {
    color: "#80651D",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyService: {
    color: "#687386",
    fontSize: 13,
  },
  viewProfile: {
    color: "#102542",
    fontWeight: "800",
    textAlign: "right",
    marginTop: 17,
  },
});
