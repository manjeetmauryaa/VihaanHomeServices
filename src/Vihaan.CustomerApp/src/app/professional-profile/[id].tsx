
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  getProfessionalProfile,
  getProfessionalReviews,
  ProfessionalProfileResponse,
} from "../../services/api";

export default function ProfessionalProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [profile, setProfile] =
    useState<ProfessionalProfileResponse | null>(null);

  const [rating, setRating] = useState<{
    averageRating: number;
    totalReviews: number;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);

        const professionalId = Number(id);

        const [profileData, reviewData] = await Promise.all([
          getProfessionalProfile(professionalId),
          getProfessionalReviews(professionalId),
        ]);

        setProfile(profileData);
        setRating({
          averageRating: reviewData.averageRating,
          totalReviews: reviewData.totalReviews,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load professional."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id && Number.isFinite(Number(id))) {
      loadProfile();
    }
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (error || !profile) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {error || "Professional not found."}
        </Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backButton}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.profileCard}>
        {profile.profileImageUrl ? (
          <Image
            source={{ uri: profile.profileImageUrl }}
            style={styles.avatar}
          />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>
              {profile.fullName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        <Text style={styles.name}>{profile.fullName}</Text>

        <Text style={styles.experience}>
          {profile.experienceYears} years of experience
        </Text>

        <Text style={styles.rating}>
          ★ {rating?.averageRating.toFixed(1) ?? "0.0"} / 5
        </Text>

        <Text style={styles.reviewCount}>
          {rating?.totalReviews ?? 0} customer reviews
        </Text>

        <TouchableOpacity
          style={styles.reviewButton}
          onPress={() =>
            router.push({
              pathname: "/professional-reviews/[id]",
              params: { id: String(profile.id) },
            })
          }
        >
          <Text style={styles.reviewButtonText}>
            View Customer Reviews
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Services Offered</Text>

        {profile.services.length > 0 ? (
          profile.services.map((service) => (
            <View key={service.serviceId} style={styles.serviceItem}>
              <Text style={styles.serviceIcon}>✓</Text>
              <Text style={styles.serviceName}>
                {service.serviceName}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.empty}>
            No active services available.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    marginBottom: 20,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#2563EB",
  },
  name: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#172033",
  },
  experience: {
    color: "#64748B",
    marginTop: 8,
    fontSize: 14,
  },
  rating: {
    color: "#D97706",
    fontWeight: "bold",
    fontSize: 21,
    marginTop: 14,
  },
  reviewCount: {
    color: "#64748B",
    marginTop: 4,
  },
  reviewButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 18,
  },
  reviewButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  section: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#172033",
    marginBottom: 16,
  },
  serviceItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  serviceIcon: {
    color: "#16A34A",
    fontWeight: "bold",
    marginRight: 12,
  },
  serviceName: {
    color: "#334155",
    fontSize: 15,
  },
  empty: {
    color: "#64748B",
  },
  error: {
    color: "#DC2626",
    textAlign: "center",
  },
  backButton: {
    color: "#2563EB",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 20,
  },
});
