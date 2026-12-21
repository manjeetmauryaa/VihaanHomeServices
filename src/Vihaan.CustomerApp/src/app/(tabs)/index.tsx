
import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";

import {
  Wrench,
  Lightbulb,
  Sparkles,
  Snowflake,
  House,
  MapPin,
ChevronDown,
Bell,
Search,
X,
Gift,
Wallet
} from "lucide-react-native";

import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";

import {
  getCategories,
  getServices,
  ServiceCategory,
  ServiceItem,
  getUnreadNotificationCount,
    testPushNotification,
} from "../../services/api";

import { useRouter } from "expo-router";

function getCategoryIcon(name: string, selected: boolean) {
  const color = selected ? "#B28A22" : "#102542";

  const props = {
    size: 28,
    color,
    strokeWidth: 2,
  };

  switch (name.toLowerCase()) {
    case "plumbing":
      return <Wrench {...props} />;

    case "electrical":
      return <Lightbulb {...props} />;

    case "home cleaning":
      return <Sparkles {...props} />;

    case "ac repair":
      return <Snowflake {...props} />;

    default:
      return <House {...props} />;
  }
}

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

export default function HomeScreen() {
  const router = useRouter();

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);

  const [error, setError] = useState("");
  const [serviceError, setServiceError] = useState("");

  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const [testingPush, setTestingPush] = useState(false);

const handleTestPush = async () => {
  try {
    setTestingPush(true);

    const message = await testPushNotification();

    Alert.alert("Success", message);
  } catch (error) {
    Alert.alert(
      "Push Notification Error",
      error instanceof Error ? error.message : "Something went wrong."
    );
  } finally {
    setTestingPush(false);
  }
};

  useFocusEffect(
  useCallback(() => {
    let isActive = true;

    async function loadUnreadCount() {
      try {
        const count = await getUnreadNotificationCount();

        if (isActive) {
          setUnreadCount(count);
        }
      } catch (error) {
        console.error("Unread notification count error:", error);
      }
    }

    loadUnreadCount();

    return () => {
      isActive = false;
    };
  }, [])
);

  useEffect(() => {
    async function loadCategories() {
      try {
        const result = await getCategories();
        setCategories(result);
        setError("");
      } catch (err) {
        console.error("Category API error:", err);
        setError("Unable to load categories. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    async function loadServices() {
      try {
        const result = await getServices();
        setServices(result);
        setServiceError("");
      } catch (err) {
        console.error("Service API error:", err);
        setServiceError("Unable to load services.");
      } finally {
        setLoadingServices(false);
      }
    }

    loadServices();
  }, []);

  const filteredServices = services.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchText.trim().toLowerCase());

    const matchesCategory =
      !selectedCategory ||
      item.categoryName.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* TOP HEADER */}
        <View style={styles.header}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.greeting}>Good Morning 👋</Text>
              <Text style={styles.customerName}>Welcome to Vihaan</Text>

              <TouchableOpacity style={styles.locationRow}>
                <Text style={styles.locationIcon}><MapPin size={16} color="#B28A22" />
<ChevronDown size={16} color="#102542" /></Text>
                <Text style={styles.location}>Lucknow, Uttar Pradesh</Text>
                <Text style={styles.locationArrow}>⌄</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.headerActions}>
             <TouchableOpacity
  style={styles.notificationButton}
  onPress={() => router.push("/notifications")}
>
  <Bell size={22} color="#102542" />

  {unreadCount > 0 && (
    <View style={styles.notificationBadge}>
      <Text style={styles.notificationBadgeText}>
        {unreadCount > 99 ? "99+" : unreadCount}
      </Text>
    </View>
  )}
</TouchableOpacity>

              <View style={styles.profileCircle}>
                <Text style={styles.profileText}>V</Text>
              </View>
            </View>
          </View>

          {/* SEARCH */}
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}><Search size={20} color="#888" /></Text>
            <TextInput
              placeholder="Search for services..."
              placeholderTextColor="#9299A5"
              style={styles.search}
              value={searchText}
              onChangeText={setSearchText}
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText("")}>
                <Text style={styles.clearSearch}><X size={18} color="#102542" /></Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.content}>
          {/* SPECIAL OFFER */}
          <View style={styles.offerBanner}>
            <View style={styles.offerContent}>
              <Text style={styles.offerLabel}>🔥 SPECIAL OFFER</Text>
              <Text style={styles.offerTitle}>20% OFF</Text>
              <Text style={styles.offerDescription}>
                on your first booking
              </Text>
              <Text style={styles.offerAction}>BOOK NOW →</Text>
            </View>

            <Text style={styles.giftIcon}><Gift size={30} color="#D4AF37" /></Text>
          </View>


{/* WALLET & REWARDS */}
<View style={styles.walletRewardsRow}>
  <TouchableOpacity
    style={styles.walletShortcut}
    onPress={() => router.push("/wallet")}
  >
    <Wallet size={25} color="#D4AF37" />
    <View>
      <Text style={styles.shortcutTitle}>My Wallet</Text>
      <Text style={styles.shortcutSubtitle}>Balance & History</Text>
    </View>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.rewardShortcut}
    onPress={() => router.push("/wallet")}
  >
    <Gift size={25} color="#D4AF37" />
    <View>
      <Text style={styles.shortcutTitle}>Rewards</Text>
      <Text style={styles.shortcutSubtitle}>Earn & Redeem Points</Text>
    </View>
  </TouchableOpacity>
</View>


          {/* CATEGORIES */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <TouchableOpacity
              onPress={() => setSelectedCategory(null)}
            >
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="#102542" />
          ) : error ? (
            <Text style={styles.error}>{error}</Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
            >
              {categories.map((item) => {
                const selected =
                  selectedCategory === item.name;

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.category,
                      selected && styles.selectedCategory,
                    ]}
                    onPress={() =>
                      setSelectedCategory(
                        selected ? null : item.name
                      )
                    }
                  >
                    <View style={styles.categoryIcon}>
  {getCategoryIcon(item.name, selected)}
</View>
                    <Text
                      style={[
                        styles.categoryName,
                        selected && styles.selectedCategoryName,
                      ]}
                    >
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {/* QUICK BOOK */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Book</Text>
            <TouchableOpacity
              onPress={() => {
                setSelectedCategory(null);
                setSearchText("");
              }}
            >
              <Text style={styles.viewAll}>See All</Text>
            </TouchableOpacity>
          </View>

          {loadingServices ? (
            <ActivityIndicator size="large" color="#102542" />
          ) : serviceError ? (
            <Text style={styles.error}>{serviceError}</Text>
          ) : filteredServices.length === 0 ? (
            <Text style={styles.emptyText}>
              No services found. Try another search.
            </Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.serviceList}
            >
              {filteredServices.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.serviceCard}
                  onPress={() =>
                    router.push({
                      pathname: "/service/[id]",
                      params: { id: String(item.id) },
                    })
                  }
                >
                 <View style={styles.serviceImage}>
  <Image
    source={getServiceImage(item.id)}
    style={styles.servicePhoto}
    resizeMode="cover"
  />
</View>

                  <Text
                    style={styles.serviceName}
                    numberOfLines={2}
                  >
                    {item.name}
                  </Text>

                  <Text style={styles.price}>
                    From ₹{item.price.toFixed(0)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {/* MEET OUR PROFESSIONALS */}
<TouchableOpacity
  style={{
    backgroundColor: "#102542",
    borderRadius: 16,
    padding: 20,
    marginTop: 24,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  }}
  onPress={() =>
  router.push({
    pathname: "/professionals" as any,
  })
}
  activeOpacity={0.85}
>
  <View style={{ flex: 1 }}>
    <Text
      style={{
        color: "#D4AF37",
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1,
      }}
    >
      TRUSTED HOME EXPERTS
    </Text>

    <Text
      style={{
        color: "#FFFFFF",
        fontSize: 19,
        fontWeight: "800",
        marginTop: 7,
      }}
    >
      Meet Our Professionals
    </Text>

    <Text
      style={{
        color: "#DCE3ED",
        fontSize: 12,
        marginTop: 5,
      }}
    >
      Explore experts and customer ratings
    </Text>
  </View>

  <Text style={{ color: "#D4AF37", fontSize: 28, marginLeft: 10 }}>
    →
  </Text>
</TouchableOpacity>

          <TouchableOpacity
  onPress={handleTestPush}
  disabled={testingPush}
  style={{
    backgroundColor: "#102542",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  }}
>
  {testingPush ? (
    <ActivityIndicator color="#FFFFFF" />
  ) : (
    <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
      Test Push Notification
    </Text>
  )}
</TouchableOpacity>

          <View style={styles.bottomNote}>
            <Text style={styles.bottomNoteText}>
              Your Home, Our Care. ✨
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    paddingBottom: 25,
  },
  header: {
     backgroundColor: "#FFFFFF",
  paddingHorizontal: 20,
  paddingTop: 55,
  paddingBottom: 20,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
     fontSize: 13,
  color: "#667085",
  fontWeight: "500",
  },
  customerName: {
   fontSize: 25,
  fontWeight: "bold",
  color: "#102542",
  marginTop: 3,
  },
  locationRow: {
    flexDirection: "row",
  alignItems: "center",
  marginTop: 9,
  },
  locationIcon: {
    fontSize: 13,
  },
  location: {
    fontSize: 12,
  color: "#596477",
  marginLeft: 5,
  fontWeight: "500",
  },
  locationArrow: {
    color: "#102542",
    marginLeft: 5,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  notificationButton: {
  width: 35,
  height: 35,
  alignItems: "center",
  justifyContent: "center",
  position: "relative",
},
notificationBadge: {
  position: "absolute",
  top: -5,
  right: -5,
  minWidth: 18,
  height: 18,
  borderRadius: 9,
  backgroundColor: "#D4AF37",
  borderWidth: 1,
  borderColor: "#FFFFFF",
  alignItems: "center",
  justifyContent: "center",
  paddingHorizontal: 4,
},
notificationBadgeText: {
  color: "#102542",
  fontSize: 10,
  fontWeight: "bold",
},
  notificationIcon: {
    fontSize: 25,
    color: "#102542",
  },
  notificationDot: {
    position: "absolute",
    right: 7,
    top: 5,
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#D4AF37",
  },
  profileCircle: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: "#102542",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#D4AF37",
  },
  profileText: {
    color: "#D4AF37",
    fontSize: 18,
    fontWeight: "bold",
  },
  searchContainer: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#F8F9FB",
  borderRadius: 14,
  paddingHorizontal: 14,
  marginTop: 20,
  height: 50,
  borderWidth: 1,
  borderColor: "#E8EBF0",
},
  searchIcon: {
    fontSize: 24,
    color: "#667085",
    marginRight: 9,
  },
  search: {
    flex: 1,
    fontSize: 14,
    color: "#102542",
  },
  clearSearch: {
    fontSize: 16,
    color: "#667085",
    padding: 5,
  },
  content: {
    paddingHorizontal: 20,
  },
  offerBanner: {
  backgroundColor: "#102542",
  borderRadius: 17,
  padding: 20,
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  minHeight: 150,
  overflow: "hidden",
  marginTop: 5,
  marginBottom: 27,
  borderWidth: 1,
  borderColor: "#C5A044",
},
  offerContent: {
    flex: 1,
  },
  offerLabel: {
    color: "#E9C96A",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1,
  },
 offerTitle: {
  color: "#FFFFFF",
  fontSize: 31,
  fontWeight: "bold",
  marginTop: 9,
},
  offerDescription: {
    color: "#E4E9F0",
    fontSize: 13,
    marginTop: 2,
  },
  offerAction: {
    color: "#E9C96A",
    fontWeight: "bold",
    fontSize: 11,
    marginTop: 12,
  },
  giftIcon: {
    fontSize: 54,
    marginRight: 5,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#102542",
  },
  viewAll: {
    fontSize: 12,
    fontWeight: "600",
    color: "#B28A22",
  },
  categoryList: {
    paddingBottom: 25,
    gap: 12,
  },
  category: {
  width: 82,
  minHeight: 95,
  backgroundColor: "#F8F9FC",
  borderRadius: 15,
  alignItems: "center",
  justifyContent: "center",
  padding: 9,
  borderWidth: 1,
  borderColor: "#E9ECF1",
},
selectedCategory: {
  backgroundColor: "#F5F0DF",
  borderColor: "#D4AF37",
},
  categoryIcon: {
  width: 36,
  height: 36,
  alignItems: "center",
  justifyContent: "center",
},
  categoryName: {
    marginTop: 8,
    fontSize: 10,
    fontWeight: "600",
    color: "#26364D",
    textAlign: "center",
  },
  selectedCategoryName: {
    color: "#102542",
    fontWeight: "bold",
  },
  serviceList: {
    gap: 13,
    paddingBottom: 15,
  },
  serviceCard: {
  width: 155,
  backgroundColor: "#FFFFFF",
  borderRadius: 15,
  overflow: "hidden",
  paddingBottom: 14,
  borderWidth: 1,
  borderColor: "#E8EBF0",
  elevation: 3,
},
 serviceImage: {
  height: 105,
  backgroundColor: "#E7ECF3",
  alignItems: "center",
  justifyContent: "center",
},
  serviceIcon: {
    fontSize: 43,
  },
  serviceName: {
  fontSize: 13,
  fontWeight: "bold",
  color: "#102542",
  marginHorizontal: 10,
  marginTop: 11,
  minHeight: 34,
},
  price: {
  fontSize: 13,
  color: "#A27A18",
  fontWeight: "bold",
  marginHorizontal: 10,
  marginTop: 5,
},
  error: {
    color: "#D32F2F",
    marginBottom: 20,
  },
  emptyText: {
    color: "#667085",
    marginBottom: 20,
  },
  bottomNote: {
    alignItems: "center",
    paddingVertical: 20,
  },
  bottomNoteText: {
    color: "#A27A18",
    fontSize: 13,
    fontWeight: "600",
  },
  servicePhoto: {
  width: "100%",
  height: "100%",
},


  walletRewardsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
    marginBottom: 20,
  },
  walletShortcut: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#102542",
    padding: 14,
    borderRadius: 14,
  },
  rewardShortcut: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#102542",
    padding: 14,
    borderRadius: 14,
  },
  shortcutTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  shortcutSubtitle: {
    color: "#D1D5DB",
    fontSize: 10,
    marginTop: 4,
  },

});
