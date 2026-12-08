import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { TaskProvider } from "../context/taskContext";
import { fetchAllTasks } from "@/database/taskFunction";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { setupNotifications, syncTaskReminders } from "@/services/notificationServices";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  
  useEffect(() => {
    let isActive = true;

    const initializeNotifications = async () => {
      try {
        const allowed = await setupNotifications();

        if (!allowed || !isActive) {
          return;
        }
        const tasks = await fetchAllTasks();

        if (!isActive) {
          return;
        }

        await syncTaskReminders(tasks);

        console.log("Notifications initialized successfully.");

      } catch (error) {
        console.error("Notification initialization failed:", error);
      }
    };

    initializeNotifications();

    return () => {
      isActive = false;
    };
  }, []);


  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TaskProvider>
        <Tabs
          screenOptions={{
            headerShown: true,

            headerTitleStyle: {
              fontSize: 17,
              fontWeight: "700",
              color: "#8B9A6E",
            },

            headerTintColor: "#8B9A6E",

            headerStyle: {
              backgroundColor: "#EAE2D6",
            },

            headerShadowVisible: false,

            tabBarActiveTintColor: "#8B9A6E",
            tabBarInactiveTintColor: "#9CA3AF",

            tabBarStyle: {
              height: 60 + insets.bottom,
              paddingTop: 6,
              paddingBottom: insets.bottom + 4,

              backgroundColor: "#EAE2D6",
              borderTopWidth: 1,
              borderTopColor: "#E5E7EB",
              elevation: 0,
              shadowOpacity: 0,
            },

            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: "600",
              marginTop: 2,
            },

            tabBarIconStyle: {
              marginBottom: 0,
            },
          }}
        >

          <Tabs.Screen
            name="index"
            options={{
              title: "Dashboard",

              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? "grid" : "grid-outline"}
                  size={23}
                  color={color as string}
                />
              ),
            }}
          />
          
          <Tabs.Screen
            name="todo"
            options={{
              title: "To-Do",

              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={
                    focused
                      ? "checkmark-circle"
                      : "checkmark-circle-outline"
                  }
                  size={24}
                  color={color as string}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="grocery"
            options={{
              title: "Grocery",

              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={
                    focused
                      ? "cart"
                      : "cart-outline"
                  }
                  size={24}
                  color={color as string}
                />
              ),
            }}
          />
        </Tabs>
      </TaskProvider>
    </GestureHandlerRootView>
    
  );
}