
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  StatusBar,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  BookingResponse,
  createPaymentOrder,
  createBooking,
  getMyAddresses,
  CustomerAddress,
  verifyRazorpayPayment,
} from "@/services/api";

type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayPaymentFailure = {
  error?: {
    description?: string;
  };
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  handler: (result: RazorpaySuccess) => void;
  modal: {
    ondismiss: () => void;
  };
};

type RazorpayCheckout = {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (failure: RazorpayPaymentFailure) => void
  ) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckout;
  }
}

function loadRazorpayCheckout(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay Checkout is available in a web browser."));
  }

  if (window.Razorpay) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) {
        resolve();
      } else {
        reject(new Error("Razorpay Checkout could not be initialized."));
      }
    };
    script.onerror = () => reject(new Error("Unable to load Razorpay Checkout."));
    document.body.appendChild(script);
  });
}

export default function BookingScreen() {
  const { id, customerAddressId } = useLocalSearchParams<{
  id: string;
  customerAddressId?: string;
}>();
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<1 | 2>(2);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [bookingDate, setBookingDate] = useState(new Date());
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] =
    useState<number | null>(null);
  const [useManualAddress, setUseManualAddress] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  function showBookingConfirmation(booking: BookingResponse) {
    router.replace({
      pathname: "/booking-confirmation",
      params: {
        bookingId: String(booking.id),
        serviceName: booking.serviceName,
        scheduledAt: booking.scheduledAt,
        addressLine: booking.addressLine,
        city: booking.city,
        postalCode: booking.postalCode,
        price: String(booking.price),
        status: booking.status,
      },
    });
  }

  async function openRazorpayCheckout(booking: BookingResponse) {
    const key = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID;
    if (!key) {
      throw new Error("Razorpay Checkout is not configured for the customer app.");
    }

    await loadRazorpayCheckout();
    const order = await createPaymentOrder(booking.id);

    if (!window.Razorpay) {
      throw new Error("Razorpay Checkout could not be initialized.");
    }

    const checkout = new window.Razorpay({
      key,
      amount: order.amount,
      currency: order.currency,
      name: "Vihaan Home Services",
      description: `Service booking #${booking.id}`,
      order_id: order.order_id,
      prefill: {
        name: fullName,
        email,
        contact: phoneNumber,
      },
      handler: async (result) => {
        try {
          await verifyRazorpayPayment({
            bookingId: booking.id,
            razorpay_order_id: result.razorpay_order_id,
            razorpay_payment_id: result.razorpay_payment_id,
            razorpay_signature: result.razorpay_signature,
          });
          showBookingConfirmation(booking);
        } catch (error) {
          console.error("Payment verification error:", error);
          Alert.alert(
            "Payment Verification Failed",
            error instanceof Error ? error.message : "We could not verify your payment."
          );
        }
      },
      modal: {
        ondismiss: () => {
          Alert.alert(
            "Payment Cancelled",
            "Your booking is saved, but payment was not completed."
          );
        },
      },
    });

    checkout.on("payment.failed", (failure) => {
      Alert.alert(
        "Payment Failed",
        failure.error?.description || "Please try again or choose another payment method."
      );
    });
    checkout.open();
  }

  useEffect(() => {
    async function loadAddresses() {
      try {
        const result = await getMyAddresses();
        setAddresses(result);

       const previousAddress = customerAddressId
  ? result.find((address) => address.id === Number(customerAddressId))
  : undefined;

const defaultAddress = result.find((a) => a.isDefault);

if (previousAddress) {
  setSelectedAddressId(previousAddress.id);
} else if (defaultAddress) {
  setSelectedAddressId(defaultAddress.id);
} else if (result.length > 0) {
  setSelectedAddressId(result[0].id);
} else {
  setUseManualAddress(true);
}
      } catch (error) {
        console.error("Address loading error:", error);
        Alert.alert(
          "Address Loading Error",
          error instanceof Error ? error.message : "Unable to load addresses"
        );
        setUseManualAddress(true);
      } finally {
        setLoadingAddresses(false);
      }
    }

    loadAddresses();
  }, []);

  async function handleSubmit() {
    if (paymentMethod === 1 && Platform.OS !== "web") {
      Alert.alert(
        "Web Checkout Required",
        "Online payment is currently available in the web version of the app."
      );
      return;
    }

    if (!fullName.trim() || !phoneNumber.trim() || !scheduledAt.trim()) {
      Alert.alert("Required fields", "Please fill in all required fields.");
      return;
    }

    if (!useManualAddress && !selectedAddressId) {
      Alert.alert(
        "Address required",
        "Please select a saved address or enter one manually."
      );
      return;
    }

    if (
      useManualAddress &&
      (!addressLine.trim() || !city.trim() || !postalCode.trim())
    ) {
      Alert.alert("Address required", "Please complete your address.");
      return;
    }

    if (useManualAddress && !/^\d{6}$/.test(postalCode.trim())) {
      Alert.alert("Invalid postal code", "Please enter a valid 6-digit PIN code.");
      return;
    }

    if (!/^\d+$/.test(id)) {
      Alert.alert("Error", "Invalid service ID.");
      return;
    }

    const selectedDate = new Date(scheduledAt);

    if (Number.isNaN(selectedDate.getTime())) {
      Alert.alert("Invalid date", "Please select a valid date and time.");
      return;
    }

    if (selectedDate <= new Date()) {
      Alert.alert("Invalid date", "Please select a future date and time.");
      return;
    }

    try {
      setLoading(true);
      const booking = await createBooking({
        
        serviceId: Number(id),
        paymentMethod,
        scheduledAt: selectedDate.toISOString(),

        ...(useManualAddress
          ? {
              addressLine: addressLine.trim(),
              city: city.trim(),
              postalCode: postalCode.trim(),
            }
          : {
              customerAddressId: selectedAddressId!,
            }),

        notes: notes.trim() || undefined,
      });

      if (paymentMethod === 1) {
        await openRazorpayCheckout(booking);
      } else {
        showBookingConfirmation(booking);
      }
    } catch (error) {
      console.error("Booking error:", error);
      Alert.alert(
        "Booking Failed",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const selectedAddress = addresses.find(
    (address) => address.id === selectedAddressId
  );

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={25} color="#102542" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Book Your Service</Text>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.intro}>
          <Text style={styles.eyebrow}>VIHAAN HOME SERVICES</Text>
          <Text style={styles.pageTitle}>Complete Your Booking</Text>
          <Text style={styles.subtitle}>
            Just a few details and your home service will be scheduled.
          </Text>
        </View>

        {/* CUSTOMER DETAILS */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <Ionicons name="person-outline" size={20} color="#D4AF37" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Contact Details</Text>
              <Text style={styles.sectionSubtitle}>
                Who should our professional contact?
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Customer Name *</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="person-outline" size={19} color="#8994A5" />
            <TextInput
              style={styles.textInput}
              placeholder="Enter your full name"
              placeholderTextColor="#A0A8B5"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          <Text style={styles.label}>Phone Number *</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="call-outline" size={19} color="#8994A5" />
            <TextInput
              style={styles.textInput}
              placeholder="Enter phone number"
              placeholderTextColor="#A0A8B5"
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
            />
          </View>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={19} color="#8994A5" />
            <TextInput
              style={styles.textInput}
              placeholder="Enter email address"
              placeholderTextColor="#A0A8B5"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>
        </View>

        {/* SERVICE ADDRESS */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <Ionicons name="location-outline" size={21} color="#D4AF37" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Service Location</Text>
              <Text style={styles.sectionSubtitle}>
                Where do you need the service?
              </Text>
            </View>
          </View>

          {loadingAddresses ? (
            <ActivityIndicator color="#102542" style={{ margin: 20 }} />
          ) : (
            <>
              {addresses.map((address) => {
                const isSelected =
                  selectedAddressId === address.id && !useManualAddress;

                return (
                  <TouchableOpacity
                    key={address.id}
                    style={[
                      styles.addressCard,
                      isSelected && styles.selectedAddressCard,
                    ]}
                    onPress={() => {
                      setSelectedAddressId(address.id);
                      setUseManualAddress(false);
                    }}
                  >
                    <View style={styles.addressTop}>
                      <View style={styles.addressType}>
                        <Ionicons
                          name={
                            address.addressType === "Home"
                              ? "home-outline"
                              : address.addressType === "Office"
                              ? "business-outline"
                              : "location-outline"
                          }
                          size={19}
                          color="#102542"
                        />
                        <Text style={styles.addressTypeText}>
                          {address.addressType}
                        </Text>
                        {address.isDefault && (
                          <Text style={styles.defaultBadge}>DEFAULT</Text>
                        )}
                      </View>

                      <Ionicons
                        name={
                          isSelected
                            ? "radio-button-on"
                            : "radio-button-off"
                        }
                        size={22}
                        color={isSelected ? "#102542" : "#AAB2BF"}
                      />
                    </View>

                    <Text style={styles.addressText}>
                      {address.houseNumber}, {address.addressLine}
                    </Text>

                    <Text style={styles.addressLocation}>
                      {address.city}, {address.state} - {address.pinCode}
                    </Text>

                    {address.landmark ? (
                      <Text style={styles.landmark}>
                        Landmark: {address.landmark}
                      </Text>
                    ) : null}

                    {isSelected && (
                      <Text style={styles.selectedText}>
                        <Ionicons name="checkmark-circle" size={14} color="#16803C" />
                        {"  "}Selected service location
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                style={[
                  styles.manualAddressButton,
                  useManualAddress && styles.manualAddressSelected,
                ]}
                onPress={() => {
                  setUseManualAddress(true);
                  setSelectedAddressId(null);
                }}
              >
                <Ionicons name="add-circle-outline" size={21} color="#102542" />
                <Text style={styles.manualAddressText}>
                  Enter a different address manually
                </Text>
                <Ionicons
                  name={
                    useManualAddress
                      ? "radio-button-on"
                      : "chevron-forward"
                  }
                  size={20}
                  color="#102542"
                />
              </TouchableOpacity>
            </>
          )}

          {useManualAddress && (
            <View style={styles.manualFields}>
              <Text style={styles.label}>Address *</Text>
              <TextInput
                style={styles.plainInput}
                placeholder="House number, street, area"
                placeholderTextColor="#A0A8B5"
                value={addressLine}
                onChangeText={setAddressLine}
              />

              <Text style={styles.label}>City *</Text>
              <TextInput
                style={styles.plainInput}
                placeholder="Enter city"
                placeholderTextColor="#A0A8B5"
                value={city}
                onChangeText={setCity}
              />

              <Text style={styles.label}>Postal Code *</Text>
              <TextInput
                style={styles.plainInput}
                placeholder="Enter 6-digit PIN code"
                placeholderTextColor="#A0A8B5"
                keyboardType="number-pad"
                maxLength={6}
                value={postalCode}
                onChangeText={setPostalCode}
              />
            </View>
          )}

          {selectedAddress && !useManualAddress && (
            <View style={styles.locationNote}>
              <Ionicons name="shield-checkmark-outline" size={17} color="#16803C" />
              <Text style={styles.locationNoteText}>
                Your professional will visit this saved address.
              </Text>
            </View>
          )}
        </View>

        {/* DATE AND TIME */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <Ionicons name="calendar-outline" size={20} color="#D4AF37" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Schedule Service</Text>
              <Text style={styles.sectionSubtitle}>
                Choose your preferred date and time.
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Preferred Date & Time *</Text>

          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <View style={styles.dateIcon}>
              <Ionicons name="calendar" size={22} color="#102542" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.dateCaption}>YOUR PREFERRED SLOT</Text>
              <Text
                style={[
                  styles.dateValue,
                  !scheduledAt && styles.placeholderText,
                ]}
              >
                {scheduledAt
                  ? bookingDate.toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })
                  : "Select date and time"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8994A5" />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={bookingDate}
              mode="date"
              display="default"
              minimumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);

                if (event.type === "set" && selectedDate) {
                  setBookingDate(selectedDate);
                  setShowTimePicker(true);
                }
              }}
            />
          )}

          {showTimePicker && (
            <DateTimePicker
              value={bookingDate}
              mode="time"
              display="default"
              onChange={(event, selectedTime) => {
                setShowTimePicker(false);

                if (event.type === "set" && selectedTime) {
                  const finalDate = new Date(bookingDate);

                  finalDate.setHours(
                    selectedTime.getHours(),
                    selectedTime.getMinutes(),
                    0,
                    0
                  );

                  setBookingDate(finalDate);
                  setScheduledAt(finalDate.toISOString());
                }
              }}
            />
          )}
        </View>

        {/* ADDITIONAL NOTES */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <Ionicons name="document-text-outline" size={20} color="#D4AF37" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Additional Instructions</Text>
              <Text style={styles.sectionSubtitle}>
                Anything else we should know?
              </Text>
            </View>
          </View>

          <TextInput
            style={styles.notesInput}
            placeholder="Share any specific requirements or instructions..."
            placeholderTextColor="#A0A8B5"
            multiline
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        {/* PAYMENT METHOD */}
<View style={styles.section}>
  <View style={styles.sectionHeading}>
    <View style={styles.sectionIcon}>
      <Ionicons name="wallet-outline" size={20} color="#D4AF37" />
    </View>

    <View>
      <Text style={styles.sectionTitle}>Payment Method</Text>
      <Text style={styles.sectionSubtitle}>
        Choose how you want to pay
      </Text>
    </View>
  </View>

  {Platform.OS === "web" && <TouchableOpacity
    style={[
      styles.paymentOption,
      paymentMethod === 1 && styles.selectedPaymentOption,
    ]}
    onPress={() => setPaymentMethod(1)}
  >
    <Ionicons
      name={paymentMethod === 1 ? "radio-button-on" : "radio-button-off"}
      size={22}
      color={paymentMethod === 1 ? "#D4AF37" : "#777"}
    />
    <View style={styles.paymentOptionText}>
      <Text style={styles.paymentOptionTitle}>UPI</Text>
      <Text style={styles.paymentOptionSubtitle}>
        Pay securely with Razorpay
      </Text>
    </View>
  </TouchableOpacity>}

  <TouchableOpacity
    style={[
      styles.paymentOption,
      paymentMethod === 2 && styles.selectedPaymentOption,
    ]}
    onPress={() => setPaymentMethod(2)}
  >
    <Ionicons
      name={paymentMethod === 2 ? "radio-button-on" : "radio-button-off"}
      size={22}
      color={paymentMethod === 2 ? "#D4AF37" : "#777"}
    />
    <View style={styles.paymentOptionText}>
      <Text style={styles.paymentOptionTitle}>Cash on Delivery</Text>
      <Text style={styles.paymentOptionSubtitle}>
        Pay after service completion
      </Text>
    </View>
  </TouchableOpacity>
</View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* FIXED BOOKING BUTTON */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomInfo}>
          <Ionicons name="shield-checkmark-outline" size={19} color="#D4AF37" />
          <Text style={styles.bottomInfoText}>Secure booking</Text>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.disabledButton]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.submitText}>
                {paymentMethod === 1 ? "Pay & Confirm Booking" : "Confirm Booking"}
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  header: {
    height: 58,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0F4",
  },
  backButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#102542",
  },
  headerRight: {
    width: 38,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
  },
  intro: {
    marginBottom: 20,
  },
  eyebrow: {
    color: "#B18B24",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.8,
    marginBottom: 7,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#102542",
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: "#7A8493",
    marginTop: 7,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EDF0F4",
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#102542",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#102542",
  },
  sectionSubtitle: {
    fontSize: 11,
    color: "#8994A5",
    marginTop: 3,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#26364C",
    marginTop: 13,
    marginBottom: 8,
  },
  inputWrapper: {
    minHeight: 49,
    borderWidth: 1,
    borderColor: "#E5E9EF",
    borderRadius: 11,
    backgroundColor: "#FAFBFD",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: "#102542",
    paddingVertical: 12,
    paddingLeft: 10,
  },
  addressCard: {
    borderWidth: 1,
    borderColor: "#E5E9EF",
    borderRadius: 13,
    padding: 14,
    marginBottom: 10,
    backgroundColor: "#FFFFFF",
  },
  selectedAddressCard: {
    borderColor: "#102542",
    borderWidth: 1.6,
    backgroundColor: "#F2F6FC",
  },
  addressTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  addressType: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  addressTypeText: {
    color: "#102542",
    fontSize: 14,
    fontWeight: "700",
  },
  defaultBadge: {
    color: "#9A7418",
    backgroundColor: "#FFF4D6",
    overflow: "hidden",
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 3,
    fontSize: 9,
    fontWeight: "800",
  },
  addressText: {
    color: "#38465A",
    fontSize: 13,
    lineHeight: 20,
  },
  addressLocation: {
    color: "#778294",
    fontSize: 12,
    marginTop: 4,
  },
  landmark: {
    color: "#8994A5",
    fontSize: 11,
    marginTop: 5,
  },
  selectedText: {
    color: "#16803C",
    fontSize: 11,
    fontWeight: "700",
    marginTop: 10,
  },
  manualAddressButton: {
    minHeight: 50,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#AAB5C4",
    borderRadius: 11,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 3,
  },
  manualAddressSelected: {
    backgroundColor: "#F2F6FC",
    borderColor: "#102542",
    borderStyle: "solid",
  },
  manualAddressText: {
    flex: 1,
    color: "#102542",
    fontSize: 12,
    fontWeight: "700",
  },
  manualFields: {
    marginTop: 8,
  },
  plainInput: {
    borderWidth: 1,
    borderColor: "#E5E9EF",
    borderRadius: 10,
    backgroundColor: "#FAFBFD",
    padding: 13,
    fontSize: 14,
    color: "#102542",
  },
  locationNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 12,
  },
  locationNoteText: {
    color: "#16803C",
    fontSize: 11,
    flex: 1,
  },
  dateButton: {
    minHeight: 70,
    borderWidth: 1,
    borderColor: "#E5E9EF",
    borderRadius: 12,
    backgroundColor: "#FAFBFD",
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 11,
  },
  dateIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: "#EAF0F8",
    alignItems: "center",
    justifyContent: "center",
  },
  dateCaption: {
    fontSize: 9,
    color: "#8994A5",
    fontWeight: "800",
    letterSpacing: 1,
  },
  dateValue: {
    fontSize: 14,
    color: "#102542",
    fontWeight: "700",
    marginTop: 5,
  },
  placeholderText: {
    color: "#A0A8B5",
    fontWeight: "500",
  },
  notesInput: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: "#E5E9EF",
    borderRadius: 11,
    backgroundColor: "#FAFBFD",
    padding: 13,
    fontSize: 13,
    color: "#102542",
    textAlignVertical: "top",
  },
  bottomSpace: {
    height: 20,
  },
  bottomBar: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    paddingTop: 11,
    paddingBottom: 15,
    borderTopWidth: 1,
    borderTopColor: "#E8EBF0",
  },
  bottomInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 9,
  },
  bottomInfoText: {
    color: "#778294",
    fontSize: 11,
    fontWeight: "600",
  },
  submitButton: {
    minHeight: 53,
    backgroundColor: "#102542",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  disabledButton: {
    opacity: 0.65,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  paymentOption: {
  flexDirection: "row",
  alignItems: "center",
  padding: 14,
  borderWidth: 1,
  borderColor: "#E5E7EB",
  borderRadius: 12,
  marginTop: 12,
  backgroundColor: "#FFFFFF",
},

selectedPaymentOption: {
  borderColor: "#D4AF37",
  backgroundColor: "#FFFCF3",
},

paymentOptionText: {
  marginLeft: 12,
  flex: 1,
},

paymentOptionTitle: {
  fontSize: 15,
  fontWeight: "600",
  color: "#102542",
},

paymentOptionSubtitle: {
  fontSize: 12,
  color: "#777777",
  marginTop: 3,
},
});
