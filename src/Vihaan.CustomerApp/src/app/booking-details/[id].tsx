
import { View, Text,TextInput, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity,Alert,Image} from "react-native";

import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  getBookingById,
  getBookingStatusHistory,
  cancelBooking,
  submitProfessionalReview,
  getBookingReview,
  getProfessionalReviews,
  CustomerBooking,
  BookingStatusHistory,
} from "../../services/api";

export default function BookingDetailsScreen() {
  const bookingStages = [
  { key: "Pending", label: "Booking Received" },
  { key: "Confirmed", label: "Booking Confirmed" },
  { key: "Assigned", label: "Professional Assigned" },
  { key: "InProgress", label: "Service In Progress" },
  { key: "Completed", label: "Service Completed" },
];
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [booking, setBooking] = useState<CustomerBooking | null>(null);
  const [statusHistory, setStatusHistory] = useState<BookingStatusHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [rating, setRating] = useState(0);
const [reviewComment, setReviewComment] = useState("");
const [submittingReview, setSubmittingReview] = useState(false);
const [reviewSubmitted, setReviewSubmitted] = useState(false);
const [existingReview, setExistingReview] = useState<{
  id: number;
  bookingId: number;
  rating: number;
  comment: string | null;
  createdAt: string;
} | null>(null);
const [professionalRating, setProfessionalRating] = useState<{
  averageRating: number;
  totalReviews: number;
} | null>(null);
  const handleCancelBooking = () => {
  Alert.alert(
    "Cancel Booking",
    "Are you sure you want to cancel this booking?",
    [
      {
        text: "No",
        style: "cancel",
      },
      {
        text: "Yes, Cancel",
        style: "destructive",
        onPress: async () => {
          try {
            setCancelling(true);

            await cancelBooking(Number(id));

            setBooking((current) =>
              current
                ? { ...current, status: "Cancelled" }
                : null
            );

            Alert.alert(
              "Success",
              "Your booking has been cancelled successfully."
            );
          } catch (err) {
            Alert.alert(
              "Error",
              err instanceof Error
                ? err.message
                : "Unable to cancel booking."
            );
          } finally {
            setCancelling(false);
          }
        },
      },
    ]
  );
};

async function handleSubmitReview() {
  if (rating < 1 || rating > 5) {
    Alert.alert("Rating Required", "Please select a star rating.");
    return;
  }

  try {
    setSubmittingReview(true);

    await submitProfessionalReview({
      bookingId: Number(id),
      rating,
      comment: reviewComment.trim() || undefined,
    });

    setReviewSubmitted(true);

    Alert.alert("Thank You!", "Your review has been submitted.");
  } catch (err) {
    Alert.alert(
      "Review Failed",
      err instanceof Error ? err.message : "Unable to submit review."
    );
  } finally {
    setSubmittingReview(false);
  }
}

  useEffect(() => {
    async function loadBooking() {
      try {
        const result = await getBookingById(Number(id));
        setBooking(result);
        try {
  const history = await getBookingStatusHistory(Number(id));
  setStatusHistory(history);
} catch (historyError) {
  console.error("Unable to load booking status history:", historyError);
}
        if (result.professionalId) {
  try {
    const ratingData = await getProfessionalReviews(
      result.professionalId
    );

    setProfessionalRating({
      averageRating: ratingData.averageRating,
      totalReviews: ratingData.totalReviews,
    });
  } catch (ratingError) {
    console.error("Unable to load professional rating:", ratingError);
  }
}
        if (result.status === "Completed" && result.professionalId) {
  try {
    const reviewData = await getBookingReview(Number(id));

    if (reviewData.hasReview) {
      setExistingReview(reviewData.review);
    }
  } catch (reviewError) {
    console.error("Unable to check existing review:", reviewError);
  }
}
      } catch (err) {
        console.error("Booking details error:", err);
        setError(
          err instanceof Error ? err.message : "Unable to load booking."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) loadBooking();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#142B52" />
        <Text style={styles.loadingText}>Loading booking details...</Text>
      </View>
    );
  }

  if (error || !booking) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          {error || "Booking not found."}
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
  style={styles.container}
  contentContainerStyle={styles.contentContainer}
  showsVerticalScrollIndicator={true}
  nestedScrollEnabled={true}
>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Booking Details</Text>
        <Text style={styles.bookingNumber}>Booking #{booking.id}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Service Information</Text>
        <Text style={styles.serviceName}>{booking.serviceName}</Text>
        <Text style={styles.label}>Booking Status</Text>
       <Text style={styles.status}>{booking.status}</Text>

<View style={styles.divider} />

<Text style={styles.sectionTitle}>Booking Progress</Text>

{booking.status === "Cancelled" ? (
  <Text style={styles.cancelledText}>
    Your booking has been cancelled.
  </Text>
) : (
  bookingStages.map((stage, index) => {
  const currentIndex = bookingStages.findIndex(
    (item) => item.key === booking.status
  );

  const isCompleted = index <= currentIndex;
  const isCurrent = index === currentIndex;
  const isPast = index < currentIndex;

  return (
    <View key={stage.key} style={styles.timelineRow}>
      <View style={styles.timelineIndicator}>
        <View
          style={[
            styles.timelineDot,
            isCompleted && styles.timelineDotActive,
            isCurrent && styles.timelineDotCurrent,
          ]}
        >
          {isPast && (
            <Text style={styles.timelineCheck}>✓</Text>
          )}
        </View>

        {index !== bookingStages.length - 1 && (
          <View
            style={[
              styles.timelineLine,
              index < currentIndex && styles.timelineLineActive,
            ]}
          />
        )}
      </View>

     <View style={styles.timelineLabelContainer}>
  <View style={styles.timelineLabelRow}>
    <Text
      style={[
        styles.timelineText,
        isCompleted && styles.timelineTextActive,
      ]}
    >
      {stage.label}
    </Text>

    {isCurrent && (
      <Text style={styles.timelineCurrentBadge}>
        CURRENT
      </Text>
    )}
  </View>

  {(() => {
    const stageHistory = statusHistory.find(
      (item) => item.status === stage.key
    );

    return stageHistory ? (
      <Text style={styles.timelineTimestamp}>
        {new Date(stageHistory.changedAt).toLocaleString()}
      </Text>
    ) : null;
  })()}
</View>
    </View>
  );
})
)}

<View style={styles.divider} />

        <Text style={styles.sectionTitle}>Schedule</Text>
        <Text style={styles.value}>
          {new Date(booking.scheduledAt).toLocaleString()}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Service Address</Text>
        <Text style={styles.value}>
          {booking.addressLine}
          {"\n"}
          {booking.city} - {booking.postalCode}
        </Text>

        <View style={styles.divider} />

<Text style={styles.sectionTitle}>Professional</Text>

{booking.professionalName ? (
  <View style={styles.professionalContainer}>
    {booking.professionalProfileImageUrl ? (
      <Image
        source={{ uri: booking.professionalProfileImageUrl }}
        style={styles.professionalImage}
      />
    ) : null}

    <View style={styles.professionalInfo}>
  <TouchableOpacity
    onPress={() =>
      router.push({
        pathname: "/professional-profile/[id]",
        params: {
          id: String(booking.professionalId),
        },
      })
    }
  >
    <Text style={styles.value}>
      {booking.professionalName}
    </Text>

    <Text style={styles.professionalDetail}>
      View Professional Profile →
    </Text>
  </TouchableOpacity>

      {booking.professionalPhoneNumber ? (
        <Text style={styles.professionalDetail}>
          Phone: {booking.professionalPhoneNumber}
        </Text>
      ) : null}

      {booking.professionalExperienceYears !== null &&
      booking.professionalExperienceYears !== undefined ? (
        <Text style={styles.professionalDetail}>
          Experience: {booking.professionalExperienceYears} years
        </Text>
      ) : null}
      {professionalRating && (
  <TouchableOpacity
    onPress={() =>
      router.push({
        pathname: "/professional-reviews/[id]",
        params: {
          id: String(booking.professionalId),
        },
      })
    }
  >
    <Text style={styles.professionalRating}>
      ★ {professionalRating.averageRating.toFixed(1)} / 5
      {"  "}({professionalRating.totalReviews} reviews)
    </Text>
    <Text style={styles.professionalDetail}>
      Tap to view all reviews
    </Text>
  </TouchableOpacity>
)}
    </View>
  </View>
) : (
  <Text style={styles.value}>Not assigned yet</Text>
)}

<View style={styles.divider} />

        <Text style={styles.sectionTitle}>Payment Summary</Text>
        <View style={styles.priceRow}>
          <Text style={styles.label}>Service Amount</Text>
          <Text style={styles.price}>₹{booking.price}</Text>
        </View>

{booking.status === "Completed" && booking.professionalId ? (
  <>
    <View style={styles.divider} />

    <Text style={styles.sectionTitle}>Rate Your Professional</Text>

    {reviewSubmitted || existingReview ? (
  <View>
    <Text style={styles.reviewSuccess}>
      ✓ You have already submitted your review.
    </Text>

    {existingReview && (
      <>
        <Text style={styles.reviewSubtitle}>
          Your Rating
        </Text>

        <Text style={styles.ratingStar}>
          {"★".repeat(existingReview.rating)}
          {"☆".repeat(5 - existingReview.rating)}
        </Text>

        {existingReview.comment ? (
          <Text style={styles.value}>
            {existingReview.comment}
          </Text>
        ) : null}
      </>
    )}
  </View>
) : (
      <>
        <Text style={styles.reviewSubtitle}>
          How was your service experience?
        </Text>

        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => setRating(star)}
              disabled={submittingReview}
            >
              <Text style={styles.ratingStar}>
                {star <= rating ? "★" : "☆"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.reviewInput}
          placeholder="Write your experience (optional)"
          multiline
          maxLength={1000}
          value={reviewComment}
          onChangeText={setReviewComment}
        />

        <TouchableOpacity
          style={[
            styles.submitReviewButton,
            submittingReview && { opacity: 0.6 },
          ]}
          onPress={handleSubmitReview}
          disabled={submittingReview}
        >
          {submittingReview ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitReviewText}>
              Submit Review
            </Text>
          )}
        </TouchableOpacity>
      </>
    )}
  </>
) : null}

        <View style={styles.divider} />
        <Text style={styles.label}>Booking Created</Text>
        <Text style={styles.value}>
          {new Date(booking.createdAt).toLocaleString()}
        </Text>
        {(booking.status === "Pending" ||
  booking.status === "Confirmed") && (
  <TouchableOpacity
    style={[
      styles.cancelButton,
      cancelling && { opacity: 0.6 },
    ]}
    onPress={handleCancelBooking}
    disabled={cancelling}
  >
    <Text style={styles.cancelButtonText}>
      {cancelling ? "Cancelling..." : "Cancel Booking"}
    </Text>
  </TouchableOpacity>
)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  contentContainer: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F5F7FA",
  },
  header: {
    backgroundColor: "#142B52",
    padding: 24,
    paddingTop: 45,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  backText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginBottom: 18,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "bold",
  },
  bookingNumber: {
    color: "#D8E1EF",
    fontSize: 14,
    marginTop: 8,
  },
  card: {
    backgroundColor: "#FFFFFF",
    margin: 16,
    padding: 18,
    borderRadius: 14,
    elevation: 2,
  },
  sectionTitle: {
    color: "#142B52",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  serviceName: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#142B52",
    marginBottom: 14,
  },
  label: {
    color: "#777777",
    fontSize: 13,
    marginBottom: 6,
  },
  value: {
    color: "#333333",
    fontSize: 15,
    lineHeight: 23,
  },
  status: {
    color: "#D97706",
    fontSize: 15,
    fontWeight: "bold",
    textTransform: "capitalize",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 17,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    color: "#142B52",
    fontSize: 20,
    fontWeight: "bold",
  },
  loadingText: {
    marginTop: 12,
    color: "#555555",
  },
  errorText: {
    color: "#DC2626",
    textAlign: "center",
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#142B52",
    padding: 13,
    borderRadius: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  cancelButton: {
  backgroundColor: "#DC2626",
  padding: 15,
  borderRadius: 10,
  alignItems: "center",
  marginTop: 24,
},
cancelButtonText: {
  color: "#FFFFFF",
  fontSize: 16,
  fontWeight: "bold",
},
timelineRow: {
  flexDirection: "row",
  minHeight: 48,
},

timelineIndicator: {
  width: 28,
  alignItems: "center",
},

timelineDot: {
  width: 14,
  height: 14,
  borderRadius: 7,
  borderWidth: 2,
  borderColor: "#BFC7D5",
  backgroundColor: "#FFFFFF",
},

timelineDotActive: {
  backgroundColor: "#142B52",
  borderColor: "#142B52",
},

timelineDotCurrent: {
  width: 20,
  height: 20,
  borderRadius: 10,
  borderWidth: 3,
  borderColor: "#2563EB",
  backgroundColor: "#DBEAFE",
},

timelineCheck: {
  color: "#FFFFFF",
  fontSize: 10,
  fontWeight: "bold",
  textAlign: "center",
},

timelineLabelContainer: {
  flex: 1,
  marginLeft: 12,
  paddingBottom: 18,
},

timelineLabelRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

timelineTimestamp: {
  color: "#64748B",
  fontSize: 11,
  marginTop: 4,
},

timelineCurrentBadge: {
  color: "#2563EB",
  fontSize: 10,
  fontWeight: "bold",
  backgroundColor: "#DBEAFE",
  paddingHorizontal: 9,
  paddingVertical: 4,
  borderRadius: 12,
},

timelineLine: {
  width: 2,
  flex: 1,
  backgroundColor: "#D8DEE8",
  marginVertical: 3,
},

timelineLineActive: {
  backgroundColor: "#142B52",
},

timelineText: {
  color: "#999999",
  fontSize: 14,
  marginLeft: 12,
  paddingTop: 0,
},

timelineTextActive: {
  color: "#142B52",
  fontWeight: "bold",
},

cancelledText: {
  color: "#DC2626",
  fontSize: 15,
  fontWeight: "bold",
  marginVertical: 10,
},
professionalContainer: {
  flexDirection: "row",
  alignItems: "center",
  marginTop: 10,
},

professionalImage: {
  width: 65,
  height: 65,
  borderRadius: 35,
  marginRight: 15,
},

professionalInfo: {
  flex: 1,
},

professionalDetail: {
  fontSize: 13,
  color: "#666",
  marginTop: 5,
},


reviewSubtitle: {
  color: "#777777",
  fontSize: 14,
  marginBottom: 10,
},

ratingRow: {
  flexDirection: "row",
  gap: 12,
  marginBottom: 15,
},

ratingStar: {
  fontSize: 38,
  color: "#F5A623",
},

reviewInput: {
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#E0E5EC",
  borderRadius: 10,
  padding: 12,
  minHeight: 90,
  textAlignVertical: "top",
  fontSize: 14,
},

submitReviewButton: {
  backgroundColor: "#142B52",
  padding: 15,
  borderRadius: 10,
  alignItems: "center",
  marginTop: 15,
},

submitReviewText: {
  color: "#FFFFFF",
  fontSize: 16,
  fontWeight: "bold",
},

reviewSuccess: {
  color: "#15803D",
  fontSize: 15,
  fontWeight: "bold",
  marginVertical: 10,
},
professionalRating: {
  color: "#D97706",
  fontSize: 14,
  fontWeight: "bold",
  marginTop: 6,
},

});
