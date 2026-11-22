// src/components/taskWork/taskManipulationComponent/TimePickerModal.tsx  (replaces the earlier version)
//
// One time picker for both platforms. It always gives you back "HH:mm" (24-hour),
// the same format your tasks are stored in.
//   - Android: a centered card in your app's colors (hour / minute steppers + AM/PM).
//   - iOS:     a bottom sheet with the native spinner and Cancel / Done buttons.

import { colors } from "@/styles/colors";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useRef, useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";

type TimePickerModalProps = {
  visible: boolean;
  value: string; // "HH:mm", or "" when no time is chosen yet
  title?: string;
  onConfirm: (time: string) => void; // receives "HH:mm"
  onClose: () => void;
};

// <helpers>
type Period = "AM" | "PM";

// "14:30" -> { hour: 2, minute: 30, period: "PM" }. Empty or invalid -> the current time.
function parseTime(value: string): { hour: number; minute: number; period: Period } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  const now = new Date();
  const h24 = match ? Number(match[1]) : now.getHours();
  const minute = match ? Number(match[2]) : now.getMinutes();
  return { hour: h24 % 12 || 12, minute, period: h24 >= 12 ? "PM" : "AM" };
}

// { hour: 2, minute: 30, period: "PM" } -> "14:30"
function formatTime(hour: number, minute: number, period: Period): string {
  const h24 = (hour % 12) + (period === "PM" ? 12 : 0);
  return `${String(h24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

// "14:30" -> a Date for today at 14:30 (used by the iOS spinner)
function toDate(value: string): Date {
  const date = new Date();
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (match) {
    date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  }
  return date;
}

// A Date -> "14:30"
function toTimeString(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
// </helpers>

export default function TimePickerModal(props: TimePickerModalProps) {
  if (Platform.OS === "android") {
    return <AndroidTimePicker {...props} />;
  }
  return <IosTimePicker {...props} />;
}

/* ---------------------------------- Android --------------------------------- */

function AndroidTimePicker({ visible, value, title, onConfirm, onClose }: TimePickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <AndroidCard value={value} title={title} onConfirm={onConfirm} onClose={onClose} />
    </Modal>
  );
}

const QUICK_MINUTES = [0, 15, 30, 45];

// Lives inside the Modal, so it starts fresh (from the saved time) every time it opens.
function AndroidCard({
  value,
  title = "Select time",
  onConfirm,
  onClose,
}: Pick<TimePickerModalProps, "value" | "title" | "onConfirm" | "onClose">) {
  const initial = parseTime(value);
  const [hour, setHour] = useState(initial.hour);
  const [minute, setMinute] = useState(initial.minute);
  const [period, setPeriod] = useState<Period>(initial.period);

  // Functional updates so holding a button down never uses an old value.
  const stepHour = (delta: number) => setHour((h) => ((h - 1 + delta + 12) % 12) + 1);
  const stepMinute = (delta: number) => setMinute((m) => (m + delta + 60) % 60);

  return (
    <View style={styles.overlay}>
      {/* Tap the dark area to close without saving */}
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{title.toUpperCase()}</Text>

        <View style={styles.timeRow}>
          {/* Hour */}
          <View style={styles.column}>
            <StepButton icon="chevron-up" label="Increase hour" onStep={() => stepHour(1)} />
            <View style={styles.numberBox}>
              <Text style={styles.number}>{String(hour).padStart(2, "0")}</Text>
            </View>
            <StepButton icon="chevron-down" label="Decrease hour" onStep={() => stepHour(-1)} />
          </View>

          <Text style={styles.colon}>:</Text>

          {/* Minute */}
          <View style={styles.column}>
            <StepButton icon="chevron-up" label="Increase minute" onStep={() => stepMinute(1)} />
            <View style={styles.numberBox}>
              <Text style={styles.number}>{String(minute).padStart(2, "0")}</Text>
            </View>
            <StepButton icon="chevron-down" label="Decrease minute" onStep={() => stepMinute(-1)} />
          </View>

          {/* AM / PM */}
          <View style={styles.periodColumn}>
            {(["AM", "PM"] as const).map((option) => {
              const selected = period === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => setPeriod(option)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.periodPill, selected && styles.periodPillSelected]}
                >
                  <Text style={[styles.periodText, selected && styles.periodTextSelected]}>
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Quick minute shortcuts */}
        <View style={styles.chipRow}>
          {QUICK_MINUTES.map((m) => {
            const selected = minute === m;
            return (
              <Pressable
                key={m}
                onPress={() => setMinute(m)}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  :{String(m).padStart(2, "0")}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Pressable onPress={onClose} hitSlop={8} style={styles.actionButton}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Pressable
            onPress={() => onConfirm(formatTime(hour, minute, period))}
            hitSlop={8}
            style={styles.actionButton}
          >
            <Text style={styles.ok}>OK</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// An arrow button. Tap = one step. Hold = keeps stepping.
function StepButton({
  icon,
  label,
  onStep,
}: {
  icon: "chevron-up" | "chevron-down";
  label: string;
  onStep: () => void;
}) {
  const onStepRef = useRef(onStep);
  const delayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    onStepRef.current = onStep;
  });

  // Stop repeating if the card closes while a button is held.
  useEffect(() => {
    return () => {
      if (delayRef.current) clearTimeout(delayRef.current);
      if (repeatRef.current) clearInterval(repeatRef.current);
    };
  }, []);

  const stop = () => {
    if (delayRef.current) clearTimeout(delayRef.current);
    if (repeatRef.current) clearInterval(repeatRef.current);
    delayRef.current = null;
    repeatRef.current = null;
  };

  const start = () => {
    stop();
    onStepRef.current();
    delayRef.current = setTimeout(() => {
      repeatRef.current = setInterval(() => onStepRef.current(), 90);
    }, 450);
  };

  return (
    <Pressable
      onPressIn={start}
      onPressOut={stop}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.stepButton}
    >
      <Ionicons name={icon} size={28} color={colors.primary} />
    </Pressable>
  );
}

/* ------------------------------------ iOS ----------------------------------- */

function IosTimePicker({ visible, value, title, onConfirm, onClose }: TimePickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <IosSheet value={value} title={title} onConfirm={onConfirm} onClose={onClose} />
    </Modal>
  );
}

// Lives inside the Modal, so it starts fresh (from the saved time) every time it opens.
function IosSheet({
  value,
  title = "Select time",
  onConfirm,
  onClose,
}: Pick<TimePickerModalProps, "value" | "title" | "onConfirm" | "onClose">) {
  const [draft, setDraft] = useState(() => toDate(value));

  return (
    <View style={styles.sheetOverlay}>
      {/* Tap the dark area to close without saving */}
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

      <View style={styles.sheet}>
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>

          <Text style={styles.title}>{title}</Text>

          <Pressable onPress={() => onConfirm(toTimeString(draft))} hitSlop={12}>
            <Text style={styles.done}>Done</Text>
          </Pressable>
        </View>

        <DateTimePicker
          value={draft}
          mode="time"
          display="spinner"
          themeVariant="light"
          onValueChange={(_event, selected) => setDraft(selected)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /* ---- Android card ---- */
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  card: {
    width: "88%",
    maxWidth: 360,
    backgroundColor: "#FBF8F3",
    borderRadius: 28,
    paddingTop: 24,
    paddingBottom: 12,
    paddingHorizontal: 20,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: colors.fontLight,
    marginBottom: 12,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  column: {
    alignItems: "center",
  },
  stepButton: {
    width: 56,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  numberBox: {
    width: 84,
    height: 84,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  number: {
    fontSize: 44,
    fontWeight: "700",
    color: colors.fontDark,
  },
  colon: {
    fontSize: 40,
    fontWeight: "700",
    color: colors.fontDark,
    marginHorizontal: 6,
  },
  periodColumn: {
    marginLeft: 14,
    gap: 8,
  },
  periodPill: {
    width: 54,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.primary,
  },
  periodPillSelected: {
    backgroundColor: colors.primary,
  },
  periodText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.primary,
  },
  periodTextSelected: {
    color: "#FFFFFF",
  },
  chipRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginTop: 18,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: colors.secondary,
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.fontDark,
  },
  chipTextSelected: {
    color: "#FFFFFF",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 14,
    gap: 4,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  ok: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },

  /* ---- iOS sheet ---- */
  sheetOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 28,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.fontDark,
  },
  cancel: {
    fontSize: 16,
    color: colors.fontLight,
  },
  done: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
});