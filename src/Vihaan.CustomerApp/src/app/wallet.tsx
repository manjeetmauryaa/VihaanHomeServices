import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Wallet,
  Gift,
  Plus,
  ReceiptText,
  Ticket,
  History,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react-native";
import {
  getWalletSummary,
  getWalletTransactions,
  getRewardTransactions,
  WalletSummary,
  WalletTransaction,
  RewardTransaction,
} from "../services/api";

export default function WalletScreen() {
  const router = useRouter();

  const [summary, setSummary] = useState<WalletSummary | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [rewards, setRewards] = useState<RewardTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadWallet();
  }, []);

  const loadWallet = async () => {
    try {
      setLoading(true);
      setError("");

      const [walletData, transactionData, rewardData] =
        await Promise.all([
          getWalletSummary(),
          getWalletTransactions(),
          getRewardTransactions(),
        ]);

      setSummary(walletData);
      setTransactions(transactionData);
      setRewards(rewardData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load wallet."
      );
    } finally {
      setLoading(false);
    }
  };

  const recentTransactions = [
    ...transactions.map((item) => ({
      id: `wallet-${item.id}`,
      title: item.description || item.transactionType,
      date: item.createdAt,
      amount: item.amount,
      type: item.transactionType,
      isReward: false,
    })),
    ...rewards.map((item) => ({
      id: `reward-${item.id}`,
      title: item.description || item.transactionType,
      date: item.createdAt,
      amount: item.points,
      type: item.transactionType,
      isReward: true,
    })),
  ].sort(
    (a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const isCredit = (type: string, amount: number) => {
    const value = type.toLowerCase();

    if (
      value.includes("debit") ||
      value.includes("spent") ||
      value.includes("used") ||
      value.includes("redeem") ||
      value.includes("withdraw")
    ) {
      return false;
    }

    return amount >= 0;
  };


  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content"/>

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ArrowLeft size={23} color="#102542" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Wallet & Rewards</Text>

        <View style={{ width: 35 }} />
      </View>

      <ScrollView
        
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#D4AF37"
            style={{ marginTop: 60 }}
          />
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>

            <TouchableOpacity onPress={loadWallet}>
              <Text style={styles.retry}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            
   {/* Balance Card */}
<View style={styles.balanceCard}>
  <View style={styles.balanceTop}>
    <View style={{ flex: 1 }}>
      <Text style={styles.balanceLabel}>Total Balance</Text>
      <Text style={styles.balance}>
        ₹{(summary?.walletBalance ?? 0).toFixed(2)}
      </Text>
    </View>

    <View style={styles.rewardBalance}>
      <Gift size={20} color="#FFFFFF" />
      <View>
        <Text style={styles.rewardBalanceLabel}>Reward Points</Text>
        <Text style={styles.rewardBalanceValue}>
          {summary?.rewardPoints ?? 0} pts
        </Text>
      </View>
    </View>

    <TouchableOpacity
      style={styles.addButton}
      onPress={() =>
        Alert.alert("Add Money", "Wallet top-up will be available soon.")
      }
    >
      <Plus size={21} color="#102542" />
    </TouchableOpacity>
  </View>
</View>

            {/* Shortcuts */}
            <View style={styles.shortcuts}>
              <TouchableOpacity
                style={styles.shortcut}
                onPress={() =>
                  Alert.alert(
                    "Add Money",
                    "Wallet top-up will be available soon."
                  )
                }
              >
                <View style={styles.shortcutIcon}>
                  <Plus size={22} color="#D4AF37" />
                </View>
                <Text style={styles.shortcutText}>Add Money</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.shortcut}
                onPress={() => {}}
              >
                <View style={styles.shortcutIcon}>
                  <ReceiptText size={22} color="#D4AF37" />
                </View>
                <Text style={styles.shortcutText}>Transactions</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.shortcut}
                onPress={() =>
                  Alert.alert(
                    "Coupons",
                    "Coupons will be available soon."
                  )
                }
              >
                <View style={styles.shortcutIcon}>
                  <Ticket size={22} color="#D4AF37" />
                </View>
                <Text style={styles.shortcutText}>Coupons</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.shortcut}
                onPress={() => {}}
              >
                <View style={styles.shortcutIcon}>
                  <History size={22} color="#D4AF37" />
                </View>
                <Text style={styles.shortcutText}>History</Text>
              </TouchableOpacity>
            </View>

            {/* Recent Transactions */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Recent Transactions
                </Text>

                <TouchableOpacity onPress={() => {}}>
                  <Text style={styles.viewAll}>View All</Text>
                </TouchableOpacity>
              </View>

              {recentTransactions.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <ReceiptText size={30} color="#B5BBC5" />
                  <Text style={styles.empty}>
                    No transactions yet.
                  </Text>
                </View>
              ) : (
                recentTransactions.map((item) => {
                  const credit = isCredit(item.type, item.amount);

                  return (
                    <View key={item.id} style={styles.transaction}>
                      <View
                        style={[
                          styles.transactionIcon,
                          item.isReward && styles.rewardTransactionIcon,
                        ]}
                      >
                        {item.isReward ? (
                          <Gift size={20} color="#D4AF37" />
                        ) : credit ? (
                          <ArrowDownLeft
                            size={20}
                            color="#249B62"
                          />
                        ) : (
                          <ArrowUpRight
                            size={20}
                            color="#E05252"
                          />
                        )}
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={styles.transactionTitle}>
                          {item.title}
                        </Text>

                        <Text style={styles.date}>
                          {new Date(item.date).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </Text>
                      </View>

                      <Text
                        style={[
                          styles.amount,
                          {
                            color: credit ? "#249B62" : "#E05252",
                          },
                        ]}
                      >
                        {credit ? "+" : "-"}
                        {item.isReward
                          ? `${Math.abs(item.amount)} pts`
                          : `₹${Math.abs(item.amount).toFixed(2)}`}
                      </Text>
                    </View>
                  );
                })
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FA",
  },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    paddingTop: 55,
    paddingBottom: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backButton: {
    width: 35,
    height: 35,
    justifyContent: "center",
  },
  headerTitle: {
    color: "#102542",
    fontSize: 19,
    fontWeight: "700",
  },
  balanceCard: {
    backgroundColor: "#C9A442",
    margin: 18,
    padding: 20,
    borderRadius: 18,
  },
  balanceTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
     gap: 12,
  },
  balanceLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  balance: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 7,
  },
  addButton: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  balanceDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.35)",
    marginVertical: 17,
  },
  rewardBalance: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flex: 1,
  },
  rewardBalanceLabel: {
    color: "#FFFFFF",
    fontSize: 12,
  },
  rewardBalanceValue: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
    marginTop: 3,
  },
  shortcuts: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginHorizontal: 12,
    marginTop: 5,
    marginBottom: 22,
  },
  shortcut: {
    alignItems: "center",
    width: "25%",
  },
  shortcutIcon: {
    width: 51,
    height: 51,
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    elevation: 2,
  },
  shortcutText: {
    color: "#102542",
    fontSize: 11,
    fontWeight: "600",
  },
  section: {
    marginHorizontal: 18,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    color: "#102542",
    fontSize: 17,
    fontWeight: "700",
  },
  viewAll: {
    color: "#B28A22",
    fontSize: 13,
    fontWeight: "700",
  },
  transaction: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 12,
  },
  transactionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#EAF7F0",
    alignItems: "center",
    justifyContent: "center",
  },
  rewardTransactionIcon: {
    backgroundColor: "#FFF8E5",
  },
  transactionTitle: {
    color: "#102542",
    fontWeight: "600",
    fontSize: 14,
  },
  date: {
    color: "#888888",
    fontSize: 12,
    marginTop: 5,
  },
  amount: {
    fontWeight: "700",
    fontSize: 14,
  },
  emptyContainer: {
    backgroundColor: "#FFFFFF",
    padding: 25,
    borderRadius: 13,
    alignItems: "center",
  },
  empty: {
    color: "#888888",
    marginTop: 10,
    fontSize: 13,
  },
  errorContainer: {
    padding: 25,
    alignItems: "center",
  },
  errorText: {
    color: "#D32F2F",
    textAlign: "center",
  },
  retry: {
    color: "#102542",
    fontWeight: "700",
    marginTop: 15,
  },
});
