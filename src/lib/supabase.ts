// src/lib/supabase.ts  (new file)
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

// These two values are SAFE to put in the app. They are not secrets:
// the publishable key only identifies your project, and the real protection
// is the sign-in token plus the rules on the server.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    // Remembers the anonymous "pass" on the phone between app launches.
    ...(Platform.OS !== "web" ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Gives this phone a hidden pass (anonymous user) the first time it is needed.
// If it already has one, this does nothing.
export async function ensureSignedIn() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) return;

  const { error } = await supabase.auth.signInAnonymously();
  if (error) {
    throw new Error("Could not start a secure session. Check your connection.");
  }
}