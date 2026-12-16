
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";

import { useCallback,useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useRouter, useLocalSearchParams } from "expo-router";

import {
  getMyAddresses,
  addMyAddress,
  updateMyAddress,
  deleteMyAddress,
  setDefaultAddress,
  CustomerAddress,
  SaveCustomerAddressRequest,
} from "../../services/api";

const emptyForm: SaveCustomerAddressRequest = {
  addressType: "Home",
  houseNumber: "",
  addressLine: "",
  landmark: "",
  city: "",
  state: "",
  pinCode: "",
};

export default function AddressesScreen() {
  const router = useRouter();

const {
  selectedLatitude,
  selectedLongitude,
  selectedHouseNumber,
  selectedAddressLine,
  selectedCity,
  selectedState,
  selectedPinCode,
} = useLocalSearchParams<{
  selectedLatitude?: string;
  selectedLongitude?: string;
  selectedHouseNumber?: string;
  selectedAddressLine?: string;
  selectedCity?: string;
  selectedState?: string;
  selectedPinCode?: string;
}>();
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<SaveCustomerAddressRequest>(emptyForm);

  useEffect(() => {
  if (!selectedLatitude || !selectedLongitude) return;

  setForm((previous) => ({
    ...previous,
    latitude: Number(selectedLatitude),
    longitude: Number(selectedLongitude),
    houseNumber: selectedHouseNumber || previous.houseNumber,
    addressLine: selectedAddressLine || previous.addressLine,
    city: selectedCity || previous.city,
    state: selectedState || previous.state,
    pinCode: selectedPinCode || previous.pinCode,
  }));

  setShowForm(true);

  // Clear returned parameters to prevent applying an old selection again.
  router.setParams({
    selectedLatitude: "",
    selectedLongitude: "",
    selectedHouseNumber: "",
    selectedAddressLine: "",
    selectedCity: "",
    selectedState: "",
    selectedPinCode: "",
  });
}, [
  selectedLatitude,
  selectedLongitude,
  selectedHouseNumber,
  selectedAddressLine,
  selectedCity,
  selectedState,
  selectedPinCode,
]);

  const loadAddresses = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getMyAddresses();
      setAddresses(result);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Unable to load addresses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAddresses();
    }, [loadAddresses])
  );

  function updateField(
    field: keyof SaveCustomerAddressRequest,
    value: string
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function startAdding() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowForm(true);
  }

  function startEditing(address: CustomerAddress) {
    setEditingId(address.id);
    setForm({
      addressType: address.addressType,
      houseNumber: address.houseNumber,
      addressLine: address.addressLine,
      landmark: address.landmark ?? "",
      city: address.city,
      state: address.state,
      pinCode: address.pinCode,
      latitude: address.latitude,
      longitude: address.longitude,
    });
    setShowForm(true);
  }

  async function saveAddress() {
    if (
      !form.houseNumber.trim() ||
      !form.addressLine.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.pinCode.trim()
    ) {
      Alert.alert("Required fields", "Please fill in all required fields.");
      return;
    }

    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      Alert.alert("Invalid PIN code", "Please enter a valid 6-digit PIN code.");
      return;
    }
console.log("Coordinates before save:", {
  latitude: form.latitude,
  longitude: form.longitude,
});
    try {
      setSaving(true);

      if (editingId !== null) {
        await updateMyAddress(editingId, form);
      } else {
        await addMyAddress(form);
      }

      setShowForm(false);
      setForm({ ...emptyForm });
      setEditingId(null);
      await loadAddresses();

      Alert.alert("Success", "Address saved successfully.");
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Unable to save address."
      );
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(id: number) {
    Alert.alert(
      "Delete address",
      "Are you sure you want to delete this address?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMyAddress(id);
              await loadAddresses();
            } catch (error) {
              Alert.alert(
                "Error",
                error instanceof Error ? error.message : "Unable to delete."
              );
            }
          },
        },
      ]
    );
  }

  async function makeDefault(id: number) {
    try {
      await setDefaultAddress(id);
      await loadAddresses();
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Unable to update default."
      );
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>My Addresses</Text>
        <Text style={styles.subtitle}>
          Manage your home and service locations
        </Text>
      </View>

      {!showForm && (
        <TouchableOpacity style={styles.addButton} onPress={startAdding}>
          <Text style={styles.addButtonText}>＋ Add New Address</Text>
        </TouchableOpacity>
      )}

      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            {editingId !== null ? "Edit Address" : "Add New Address"}
          </Text>

          <Text style={styles.fieldLabel}>Address Type</Text>
          <View style={styles.typeRow}>
            {(["Home", "Office", "Other"] as const).map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeButton,
                  form.addressType === type && styles.typeButtonActive,
                ]}
                onPress={() => updateField("addressType", type)}
              >
                <Text
                  style={[
                    styles.typeText,
                    form.addressType === type && styles.typeTextActive,
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
                    <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push("/location-picker")}
          >
            <Text style={styles.addButtonText}>
              📍 Select Exact Location on Map
            </Text>
          </TouchableOpacity>

          {(
            [
              ["houseNumber", "House / Flat Number *"],
              ["addressLine", "Street / Area *"],
              ["landmark", "Landmark (Optional)"],
              ["city", "City *"],
              ["state", "State *"],
              ["pinCode", "PIN Code *"],
            ] as const
          ).map(([field, label]) => (
            <View key={field}>
              <Text style={styles.fieldLabel}>{label}</Text>
              <TextInput
                style={styles.input}
                value={form[field] ?? ""}
                onChangeText={(value) => updateField(field, value)}
                placeholder={label}
                placeholderTextColor="#999"
                keyboardType={field === "pinCode" ? "number-pad" : "default"}
                maxLength={field === "pinCode" ? 6 : undefined}
              />
            </View>
          ))}

          <TouchableOpacity
            style={styles.saveButton}
            onPress={saveAddress}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>
                {editingId !== null ? "Update Address" : "Save Address"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => {
              setShowForm(false);
              setEditingId(null);
              setForm({ ...emptyForm });
            }}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.sectionTitle}>Saved Addresses</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#142B52" />
      ) : addresses.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>📍</Text>
          <Text style={styles.emptyTitle}>No saved addresses</Text>
          <Text style={styles.emptyText}>
            Add an address to make booking services easier.
          </Text>
        </View>
      ) : (
        addresses.map((address) => (
          <View key={address.id} style={styles.addressCard}>
            <View style={styles.addressHeader}>
              <Text style={styles.addressType}>
                {address.addressType === "Home"
                  ? "🏠"
                  : address.addressType === "Office"
                    ? "🏢"
                    : "📍"}{" "}
                {address.addressType}
              </Text>

              {address.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultText}>DEFAULT</Text>
                </View>
              )}
            </View>

            <Text style={styles.addressText}>
              {address.houseNumber}, {address.addressLine}
              {address.landmark ? `, ${address.landmark}` : ""}
            </Text>

            <Text style={styles.addressLocation}>
              {address.city}, {address.state} - {address.pinCode}
            </Text>

            <View style={styles.actionRow}>
              {!address.isDefault && (
                <TouchableOpacity
                  onPress={() => makeDefault(address.id)}
                >
                  <Text style={styles.defaultAction}>Set Default</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity onPress={() => startEditing(address)}>
                <Text style={styles.editAction}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => confirmDelete(address.id)}>
                <Text style={styles.deleteAction}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 22,
    marginTop: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#142B52",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 5,
  },
  addButton: {
    backgroundColor: "#142B52",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 24,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#142B52",
    marginBottom: 14,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 14,
    marginBottom: 24,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#142B52",
    marginBottom: 18,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 7,
    marginTop: 12,
  },
  typeRow: {
    flexDirection: "row",
    gap: 10,
  },
  typeButton: {
    flex: 1,
    padding: 11,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
  },
  typeButtonActive: {
    backgroundColor: "#142B52",
    borderColor: "#142B52",
  },
  typeText: {
    color: "#475569",
    fontWeight: "600",
  },
  typeTextActive: {
    color: "#FFFFFF",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 9,
    padding: 12,
    fontSize: 15,
    color: "#142B52",
    backgroundColor: "#FFFFFF",
  },
  saveButton: {
    backgroundColor: "#142B52",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 22,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  cancelButton: {
    padding: 13,
    alignItems: "center",
    marginTop: 5,
  },
  cancelButtonText: {
    color: "#64748B",
    fontWeight: "600",
  },
  addressCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  addressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  addressType: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#142B52",
  },
  defaultBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  defaultText: {
    color: "#15803D",
    fontSize: 10,
    fontWeight: "bold",
  },
  addressText: {
    fontSize: 15,
    color: "#334155",
    lineHeight: 23,
  },
  addressLocation: {
    color: "#64748B",
    marginTop: 5,
    fontSize: 14,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 22,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    marginTop: 15,
    paddingTop: 14,
  },
  defaultAction: {
    color: "#2563EB",
    fontWeight: "600",
  },
  editAction: {
    color: "#142B52",
    fontWeight: "600",
  },
  deleteAction: {
    color: "#DC2626",
    fontWeight: "600",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 30,
    borderRadius: 14,
    alignItems: "center",
  },
  emptyIcon: {
    fontSize: 38,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#142B52",
  },
  emptyText: {
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },
});
