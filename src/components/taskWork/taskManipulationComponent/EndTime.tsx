// src/components/taskWork/taskManipulationComponent/EndTime.tsx  (replaces your file)
import { Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createTaskStyles } from "@/styles/createTaskStyles";
import TimePickerModal from "../TimePickerModal";

type TimeProps = {
  formData: {
    endTime: string;
  };
  updateForm: (field: string, value: string) => void;
  showEndTimePicker: boolean;
  setShowEndTimePicker: (value: boolean) => void;
};

export default function EndTime({
  formData,
  updateForm,
  showEndTimePicker,
  setShowEndTimePicker,
}: TimeProps) {
  return (
    <>
      <Pressable style={createTaskStyles.row} onPress={() => setShowEndTimePicker(true)}>
        <Ionicons name="time-outline" size={20} color="#8B9A6E" />

        <Text style={createTaskStyles.label}>End Time</Text>

        <Text style={createTaskStyles.value}>{formData.endTime || "Select time"}</Text>

        <Ionicons name="chevron-forward" size={18} color="#999" />
      </Pressable>

      <TimePickerModal
        visible={showEndTimePicker}
        value={formData.endTime}
        title="End time"
        onConfirm={(time) => {
          updateForm("endTime", time);
          setShowEndTimePicker(false);
        }}
        onClose={() => setShowEndTimePicker(false)}
      />
    </>
  );
}