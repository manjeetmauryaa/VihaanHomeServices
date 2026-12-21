
import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Wallet as WalletIcon,
  Gift,
  History,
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

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wallet</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#102542"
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
            <View style={styles.balanceCard}>
              <WalletIcon size={30} color="#D4AF37" />

              <Text style={styles.balanceLabel}>Available Balance</Text>

              <Text style={styles.balance}>
                ₹{(summary?.walletBalance ?? 0).toFixed(2)}
              </Text>

              <Text style={styles.balanceNote}>
                Your Vihaan Wallet
              </Text>
            </View>

            <View style={styles.rewardCard}>
              <View style={styles.rewardIcon}>
                <Gift size={25} color="#D4AF37" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.rewardTitle}>Reward Points</Text>
                <Text style={styles.rewardSubtitle}>
                  Earn points on completed bookings
                </Text>
              </View>

              <Text style={styles.points}>
                {summary?.rewardPoints ?? 0}
              </Text>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <History size={20} color="#102542" />
                <Text style={styles.sectionTitle}>
                  Wallet Transactions
                </Text>
              </View>

              {transactions.length === 0 ? (
                <Text style={styles.empty}>
                  No wallet transactions yet.
                </Text>
              ) : (
                transactions.map((item) => (
                  <View key={item.id} style={styles.transaction}>
                    <View style={styles.transactionIcon}>
                      <WalletIcon size={19} color="#102542" />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.transactionTitle}>
                        {item.description || item.transactionType}
                      </Text>
                      <Text style={styles.date}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </Text>
                    </View>

                    <Text style={styles.amount}>
                      ₹{item.amount.toFixed(2)}
                    </Text>
                  </View>
                ))
              )}
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Gift size={20} color="#102542" />
                <Text style={styles.sectionTitle}>
                  Rewards History
                </Text>
              </View>

              {rewards.length === 0 ? (
                <Text style={styles.empty}>
                  No reward activity yet.
                </Text>
              ) : (
                rewards.map((item) => (
                  <View key={item.id} style={styles.transaction}>
                    <View style={styles.transactionIcon}>
                      <Gift size={19} color="#D4AF37" />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.transactionTitle}>
                        {item.description || item.transactionType}
                      </Text>
                      <Text style={styles.date}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </Text>
                    </View>

                    <Text style={styles.points}>
                      {item.points > 0 ? "+" : ""}
                      {item.points} pts
                    </Text>
                  </View>
                ))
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
    backgroundColor: "#F5F6F8",
  },
  header: {
    backgroundColor: "#102542",
    padding: 20,
    paddingTop: 55,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },
  balanceCard: {
    backgroundColor: "#102542",
    margin: 18,
    padding: 25,
    borderRadius: 18,
  },
  balanceLabel: {
    color: "#D4D9E2",
    marginTop: 18,
    fontSize: 14,
  },
  balance: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "bold",
    marginTop: 8,
  },
  balanceNote: {
    color: "#D4AF37",
    marginTop: 8,
  },
  rewardCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 18,
    padding: 18,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rewardIcon: {
    backgroundColor: "#FFF8E5",
    padding: 12,
    borderRadius: 12,
  },
  rewardTitle: {
    color: "#102542",
    fontSize: 16,
    fontWeight: "700",
  },
  rewardSubtitle: {
    color: "#777777",
    fontSize: 12,
    marginTop: 4,
  },
  points: {
    color: "#B28A22",
    fontSize: 17,
    fontWeight: "bold",
  },
  section: {
    margin: 18,
    marginBottom: 5,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 15,
  },
  sectionTitle: {
    color: "#102542",
    fontSize: 17,
    fontWeight: "700",
  },
  transaction: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 12,
  },
  transactionIcon: {
    backgroundColor: "#F0F3F8",
    padding: 11,
    borderRadius: 10,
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
    color: "#102542",
    fontWeight: "700",
  },
  empty: {
    color: "#888888",
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    textAlign: "center",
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
