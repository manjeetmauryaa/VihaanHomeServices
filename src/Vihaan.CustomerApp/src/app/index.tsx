
import { useEffect } from "react";
import { View, Image, StyleSheet, StatusBar } from "react-native";
import { useRouter } from "expo-router";
import {
  getAccessToken,
  removeAccessToken,
} from "../services/authStorage";
import { getMyProfile } from "../services/api";

export default function IndexScreen() {
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    const startApp = async () => {
      try {
        const token = await getAccessToken();
        console.log("STARTUP TOKEN EXISTS:", !!token);

        await new Promise((resolve) => setTimeout(resolve, 2200));

        if (!isMounted) return;

        if (!token) {
          router.replace("/welcome" as never);
          return;
        }

        try {
          await getMyProfile(token);

          if (isMounted) {
            router.replace("/(tabs)");
          }
        } catch (error) {
          console.log("Saved token is invalid:", error);

          await removeAccessToken();

          if (isMounted) {
            router.replace("/welcome" as never);
          }
        }
      } catch (error) {
        console.log("Startup error:", error);

        if (isMounted) {
          router.replace("/welcome" as never);
        }
      }
    };

    startApp();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <Image
        source={require("../../assets/images/splash-temporary.png")}
        style={styles.image}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
   backgroundColor: "#102542",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
