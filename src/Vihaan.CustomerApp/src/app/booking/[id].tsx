
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  createBooking,
  getMyAddresses,
  CustomerAddress,
} from "@/services/api";

export default function BookingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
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
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [bookingDate, setBookingDate] = useState(new Date());
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
const [useManualAddress, setUseManualAddress] = useState(false);
const [loadingAddresses, setLoadingAddresses] = useState(true);

useEffect(() => {
  async function loadAddresses() {
    try {
      const result = await getMyAddresses();

      console.log("BOOKING SAVED ADDRESSES:", result);

      setAddresses(result);

      const defaultAddress = result.find(a => a.isDefault);

      if (defaultAddress) {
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
   if (
  !fullName.trim() ||
  !phoneNumber.trim() ||
  !scheduledAt.trim()
) {
  Alert.alert("Required fields", "Please fill in all required fields.");
  return;
}

if (!useManualAddress && !selectedAddressId) {
  Alert.alert("Address required", "Please select a saved address or enter one manually.");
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

    const bookingDate = new Date(scheduledAt);

    if (Number.isNaN(bookingDate.getTime())) {
      Alert.alert(
        "Invalid date",
        "Please enter a valid date and time, for example: 2026-12-10T10:00:00"
      );
      return;
    }

    if (bookingDate <= new Date()) {
      Alert.alert("Invalid date", "Please select a future date and time.");
      return;
    }

    try {
      setLoading(true);

      const booking = await createBooking({
  serviceId: Number(id),
  scheduledAt: bookingDate.toISOString(),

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

  return (
    <ScrollView
  style={styles.container}
  contentContainerStyle={{ paddingBottom: 100 }}
  showsVerticalScrollIndicator={false}
  keyboardShouldPersistTaps="handled"
>
      <Text style={styles.title}>Book Your Service</Text>
      <Text style={styles.subtitle}>Service ID: {id}</Text>

      <Text style={styles.label}>Customer Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={fullName}
        onChangeText={setFullName}
      />

      <Text style={styles.label}>Phone Number *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter phone number"
        keyboardType="phone-pad"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter email address"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      
      

      <Text style={styles.label}>Service Address *</Text>

{loadingAddresses ? (
  <ActivityIndicator color="#102542" />
) : (
  <>
    {addresses.length > 0 && (
      <>
        {addresses.map((address) => (
          <TouchableOpacity
            key={address.id}
            style={{
              backgroundColor:
                selectedAddressId === address.id && !useManualAddress
                  ? "#EAF2FF"
                  : "white",
              borderWidth: 1,
              borderColor:
                selectedAddressId === address.id && !useManualAddress
                  ? "#102542"
                  : "#E0E5EC",
              borderRadius: 10,
              padding: 14,
              marginBottom: 10,
            }}
            onPress={() => {
              setSelectedAddressId(address.id);
              setUseManualAddress(false);
            }}
          >
            <Text style={{ fontWeight: "bold", color: "#102542" }}>
              {address.addressType} {address.isDefault ? "• Default" : ""}
            </Text>

            <Text style={{ color: "#555", marginTop: 5 }}>
              {address.houseNumber}, {address.addressLine}
            </Text>

            <Text style={{ color: "#777", marginTop: 3 }}>
              {address.city}, {address.state} - {address.pinCode}
            </Text>

            {address.landmark ? (
              <Text style={{ color: "#777", marginTop: 3 }}>
                Landmark: {address.landmark}
              </Text>
            ) : null}

            {selectedAddressId === address.id && !useManualAddress && (
              <Text style={{ color: "#16803C", marginTop: 6 }}>
                ✓ Selected
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </>
    )}

    <TouchableOpacity
      style={{
        padding: 14,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#102542",
        marginTop: 5,
        marginBottom: 10,
        backgroundColor: useManualAddress ? "#EAF2FF" : "white",
      }}
      onPress={() => {
        setUseManualAddress(true);
        setSelectedAddressId(null);
      }}
    >
      <Text style={{ color: "#102542", fontWeight: "600" }}>
        + Enter a different address manually
      </Text>
    </TouchableOpacity>
  </>
)}

{useManualAddress && (
  <>
    <Text style={styles.label}>Address *</Text>
    <TextInput
      style={styles.input}
      placeholder="House number, street, area"
      value={addressLine}
      onChangeText={setAddressLine}
    />

    <Text style={styles.label}>City *</Text>
    <TextInput
      style={styles.input}
      placeholder="Enter city"
      value={city}
      onChangeText={setCity}
    />

    <Text style={styles.label}>Postal Code *</Text>
    <TextInput
      style={styles.input}
      placeholder="Enter postal code"
      keyboardType="number-pad"
      value={postalCode}
      onChangeText={setPostalCode}
    />
  </>
)}

     <Text style={styles.label}>Preferred Date & Time *</Text>

<TouchableOpacity
  style={styles.input}
  onPress={() => setShowDatePicker(true)}
>
  <Text style={{ color: scheduledAt ? "#102542" : "#999" }}>
    {scheduledAt
      ? bookingDate.toLocaleString()
      : "Select date and time"}
  </Text>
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

      <Text style={styles.label}>Additional Notes</Text>
      <TextInput
        style={[styles.input, styles.notes]}
        placeholder="Any additional instructions?"
        multiline
        value={notes}
        onChangeText={setNotes}
      />

      <TouchableOpacity
        style={styles.submitButton}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.submitText}>Submit Booking</Text>
        )}
      </TouchableOpacity>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    padding: 20,
    paddingTop: 55,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#102542",
  },
  subtitle: {
    fontSize: 15,
    color: "#777",
    marginTop: 8,
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#102542",
    marginTop: 15,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E0E5EC",
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
  },
  notes: {
    height: 90,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: "#102542",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 30,
  },
  submitText: {
    color: "white",
    fontSize: 17,
    fontWeight: "bold",
  },
});
