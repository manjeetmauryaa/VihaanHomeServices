
import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import {
  ArrowLeft,
  Bell,
  CalendarCheck,
  CheckCircle,
  Info,
} from "lucide-react-native";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  CustomerNotification,
} from "../services/api";

export default function NotificationsScreen() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = async () => {
    try {
      setError("");
      const data = await getNotifications();
      setNotifications(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load notifications."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadNotifications();
  };

  const handleMarkAllAsRead = async () => {
  try {
    setMarkingAll(true);
    setError("");

    await markAllNotificationsAsRead();

    setNotifications((current) =>
      current.map((item) => ({
        ...item,
        isRead: true,
      }))
    );
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Unable to mark all notifications as read."
    );
  } finally {
    setMarkingAll(false);
  }
};

  const handleNotificationPress = async (item: CustomerNotification) => {
    if (!item.isRead) {
      try {
        await markNotificationAsRead(item.id);

        setNotifications((current) =>
          current.map((notification) =>
            notification.id === item.id
              ? { ...notification, isRead: true }
              : notification
          )
        );
      } catch {
        setError("Unable to update notification.");
        return;
      }
    }

    if (item.bookingId) {
      router.push({
  pathname: "/booking-details/[id]",
  params: {
    id: String(item.bookingId),
  },
});
    }
  };

  const formatTime = (date: string) => {
    const createdAt = new Date(date);

    if (Number.isNaN(createdAt.getTime())) {
      return "";
    }

    return createdAt.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#102542" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notifications</Text>

        <Bell size={23} color="#102542" />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
      >
        <Text style={styles.sectionTitle}>Recent Notifications</Text>

        {!loading && notifications.some((item) => !item.isRead) && (
  <TouchableOpacity
    onPress={handleMarkAllAsRead}
    disabled={markingAll}
    style={{
      alignSelf: "flex-end",
      paddingVertical: 10,
      paddingHorizontal: 14,
      marginBottom: 12,
      backgroundColor: "#EAF1FA",
      borderRadius: 8,
      opacity: markingAll ? 0.6 : 1,
    }}
  >
    {markingAll ? (
      <ActivityIndicator size="small" color="#142B52" />
    ) : (
      <Text style={{ color: "#142B52", fontWeight: "600" }}>
        Mark All as Read
      </Text>
    )}
  </TouchableOpacity>
)}

        {loading ? (
          <ActivityIndicator size="large" color="#102542" />
        ) : error ? (
          <View style={styles.emptyNote}>
            <Info size={20} color="#B28A22" />
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity onPress={loadNotifications}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Bell size={38} color="#B28A22" />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptyText}>
              Your booking and service updates will appear here.
            </Text>
          </View>
        ) : (
          notifications.map((item) => {
            const isRead = item.isRead;
            const Icon = item.type === "Booking" ? CalendarCheck : CheckCircle;
            const color = isRead ? "#777777" : "#16865C";

            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}
                onPress={() => handleNotificationPress(item)}
                style={[
                  styles.card,
                  !isRead && styles.unreadCard,
                ]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: `${color}15` },
                  ]}
                >
                  <Icon size={23} color={color} />
                </View>

                <View style={styles.messageContainer}>
                  <Text style={styles.title}>{item.title}</Text>

                  <Text style={styles.message}>{item.message}</Text>

                  <Text style={styles.time}>
                    {formatTime(item.createdAt)}
                  </Text>
                </View>

                {!isRead && <View style={styles.unreadDot} />}
              </TouchableOpacity>
            );
          })
        )}

        {!loading && notifications.length > 0 && (
          <View style={styles.emptyNote}>
            <Info size={18} color="#888" />
            <Text style={styles.emptyText}>
              Tap a notification to view its booking details, or use Mark All as Read to clear all unread notifications.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingVertical: 20,
    backgroundColor: "white",
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#102542",
  },
  content: {
    padding: 20,
    flexGrow: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#102542",
    marginBottom: 16,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "white",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    alignItems: "flex-start",
  },
  unreadCard: {
    borderLeftWidth: 3,
    borderLeftColor: "#B28A22",
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  messageContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#102542",
  },
  message: {
    fontSize: 13,
    color: "#777",
    marginTop: 5,
    lineHeight: 19,
  },
  time: {
    fontSize: 11,
    color: "#B28A22",
    marginTop: 8,
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#16865C",
    marginLeft: 8,
    marginTop: 5,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 55,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#102542",
    marginTop: 14,
  },
  emptyNote: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    gap: 8,
  },
  emptyText: {
    flex: 1,
    fontSize: 12,
    color: "#888",
  },
  retryText: {
    color: "#2463A6",
    fontWeight: "bold",
  },
});
