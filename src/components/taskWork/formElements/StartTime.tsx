// src/components/taskWork/taskManipulationComponent/StartTime.tsx  (replaces your file)
import { Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createTaskStyles } from "@/styles/createTaskStyles";
import TimePickerModal from "../TimePickerModal";

type TimeProps = {
  formData: {
    time: string;
  };
  updateForm: (field: string, value: string) => void;
  showTimePicker: boolean;
  setShowTimePicker: (value: boolean) => void;
};

export default function StartTime({
  formData,
  updateForm,
  showTimePicker,
  setShowTimePicker,
}: TimeProps) {
  return (
    <>
      <Pressable style={createTaskStyles.row} onPress={() => setShowTimePicker(true)}>
        <Ionicons name="time-outline" size={20} color="#8B9A6E" />

        <Text style={createTaskStyles.label}>Start Time</Text>

        <Text style={createTaskStyles.value}>{formData.time || "Select time"}</Text>

        <Ionicons name="chevron-forward" size={18} color="#999" />
      </Pressable>

      <TimePickerModal
        visible={showTimePicker}
        value={formData.time}
        title="Start time"
        onConfirm={(time) => {
          updateForm("time", time);
          setShowTimePicker(false);
        }}
        onClose={() => setShowTimePicker(false)}
      />
    </>
  );
}