
import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { WebView } from "react-native-webview";
import * as Location from "expo-location";
import { useRouter } from "expo-router";

type Coordinates = {
  latitude: number;
  longitude: number;
};

function createMapHtml(location: Coordinates) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map {
      height: 100%;
      width: 100%;
      margin: 0;
      padding: 0;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const initial = [${location.latitude}, ${location.longitude}];

    const map = L.map('map').setView(initial, 17);

    L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }
    ).addTo(map);

    const marker = L.marker(initial, {
      draggable: true
    }).addTo(map);

    function sendLocation(latlng) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({
          latitude: latlng.lat,
          longitude: latlng.lng
        })
      );
    }

    marker.on('dragend', function(event) {
      sendLocation(event.target.getLatLng());
    });

    map.on('click', function(event) {
      marker.setLatLng(event.latlng);
      sendLocation(event.latlng);
    });

    sendLocation(marker.getLatLng());
  </script>
</body>
</html>
`;
}

export default function LocationPickerScreen() {
  const router = useRouter();

  const [pin, setPin] = useState<Coordinates | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    initializeLocation();
  }, []);

  async function initializeLocation() {
    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Location permission required",
          "Please allow location access to select your service location.",
          [{ text: "Go Back", onPress: () => router.back() }]
        );
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setPin({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });
    } catch {
      Alert.alert(
        "Location unavailable",
        "Unable to get your current location. Please try again."
      );
      router.back();
    } finally {
      setLoading(false);
    }
  }

  async function confirmLocation() {
    if (!pin) return;

    try {
      setConfirming(true);

      let address = {
        houseNumber: "",
        addressLine: "",
        city: "",
        state: "",
        pinCode: "",
      };

      try {
        const results = await Location.reverseGeocodeAsync(pin);
        const place = results[0];

        if (place) {
          address = {
            houseNumber: place.streetNumber ?? "",
            addressLine: [
              place.street,
              place.district,
              place.subregion,
            ]
              .filter(Boolean)
              .join(", "),
            city: place.city ?? place.subregion ?? "",
            state: place.region ?? "",
            pinCode: place.postalCode ?? "",
          };
        }
      } catch {
        // Coordinates can still be saved without address details.
      }

      router.replace({
        pathname: "/(tabs)/addresses",
        params: {
          selectedLatitude: String(pin.latitude),
          selectedLongitude: String(pin.longitude),
          selectedHouseNumber: address.houseNumber,
          selectedAddressLine: address.addressLine,
          selectedCity: address.city,
          selectedState: address.state,
          selectedPinCode: address.pinCode,
        },
      });
    } catch {
      Alert.alert("Error", "Unable to confirm the selected location.");
    } finally {
      setConfirming(false);
    }
  }

  if (loading || !pin) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#142B52" />
        <Text style={styles.message}>Getting your location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.instruction}>
        <Text style={styles.instructionTitle}>
          Select Your Exact Location
        </Text>
        <Text style={styles.instructionText}>
          Drag the pin or tap the map to select your house or building.
        </Text>
      </View>

      <WebView
        style={styles.map}
        originWhitelist={["*"]}
        source={{ html: createMapHtml(pin) }}
        javaScriptEnabled
        domStorageEnabled
        onMessage={(event) => {
          try {
            const coordinates = JSON.parse(event.nativeEvent.data);

            if (
              typeof coordinates.latitude === "number" &&
              typeof coordinates.longitude === "number"
            ) {
              setPin(coordinates);
            }
          } catch {
            // Ignore invalid map messages.
          }
        }}
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.confirmButton}
          onPress={confirmLocation}
          disabled={confirming}
        >
          {confirming ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.confirmText}>
              Confirm Location
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  map: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  message: {
    marginTop: 12,
    color: "#142B52",
  },
  instruction: {
    padding: 16,
    backgroundColor: "#FFFFFF",
  },
  instructionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#142B52",
  },
  instructionText: {
    marginTop: 5,
    color: "#666666",
  },
  footer: {
    padding: 16,
    backgroundColor: "#FFFFFF",
  },
  confirmButton: {
    backgroundColor: "#142B52",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  confirmText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
});
