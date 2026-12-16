
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getProfessionalReviews } from "../../services/api";

export default function ProfessionalReviewsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [data, setData] = useState<Awaited<
    ReturnType<typeof getProfessionalReviews>
  > | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReviews() {
      try {
        setLoading(true);
        const result = await getProfessionalReviews(Number(id));
        setData(result);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load reviews."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadReviews();
    }
  }, [id]);

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backButton}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Customer Reviews</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <>
          <View style={styles.summaryCard}>
            <Text style={styles.average}>
              ★ {data?.averageRating.toFixed(1) ?? "0.0"} / 5
            </Text>
            <Text style={styles.count}>
              {data?.totalReviews ?? 0} customer reviews
            </Text>
          </View>

          {data?.reviews.length ? (
            data.reviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Text style={styles.serviceName}>
                    {review.serviceName}
                  </Text>
                  <Text style={styles.rating}>
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </Text>
                </View>

                <Text style={styles.verified}>Verified customer</Text>

                {review.comment ? (
                  <Text style={styles.comment}>{review.comment}</Text>
                ) : (
                  <Text style={styles.noComment}>No written comment</Text>
                )}

                <Text style={styles.date}>
                  {new Date(review.createdAt).toLocaleDateString()}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.empty}>
              No reviews available yet.
            </Text>
          )}
        </>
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
    color: "#2563EB",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#172033",
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 14,
    marginBottom: 20,
    alignItems: "center",
  },
  average: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#D97706",
  },
  count: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 6,
  },
  reviewCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 14,
    marginBottom: 14,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  serviceName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#172033",
  },
  rating: {
    color: "#D97706",
    fontSize: 16,
  },
  verified: {
    color: "#16A34A",
    fontSize: 12,
    marginTop: 8,
  },
  comment: {
    fontSize: 14,
    color: "#334155",
    marginTop: 12,
    lineHeight: 21,
  },
  noComment: {
    color: "#94A3B8",
    marginTop: 12,
    fontStyle: "italic",
  },
  date: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 12,
  },
  error: {
    color: "#DC2626",
    fontSize: 14,
  },
  empty: {
    textAlign: "center",
    color: "#64748B",
    marginTop: 20,
  },
});
