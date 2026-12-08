
import React, { memo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { formatMDY } from "@/utility/dateFormat";
import { Task } from "@/types/taskType";
import { colors } from "@/styles/colors";

type TaskCardProps = Task & {
  onToggleComplete: (id: number, completed: boolean) => void;
};

export const TaskCard = memo(function TaskCard({
  id,
  title,
  time,
  endTime,
  date,
  category,
  completed = false,
  isImportant = 0,
  onToggleComplete,
}: TaskCardProps) {
  const markDone = () => {
    onToggleComplete(id, !completed);
  };

  return (
    <View style={[styles.wholeContainer, styles.borderBottom]}>
      <Pressable
        style={[
          styles.checkbox,
          completed ? styles.taskDone : styles.taskUndone,
        ]}
        onPress={markDone}
      >
        {completed && (
          <Ionicons name="checkmark" size={12} color="white" />
        )}
      </Pressable>

      <View style={styles.content}>
        <Text
          style={[
            styles.title,
            completed ? styles.titleCompleted : styles.titleIncomplete,
          ]}
        >
          {title}
        </Text>

        <View style={styles.timeCatContainer}>
          <Text
            style={[
              styles.time,
              completed ? styles.timeCompleted : styles.timeIncomplete,
            ]}
          >
            {formatMDY(date)} ({time} - {endTime})
          </Text>

          <View
            style={[
              styles.category,
              completed
                ? styles.categoryCompleted
                : styles.categoryIncomplete,
              isImportant === 1 && {
                backgroundColor: colors.important,
              },
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                completed
                  ? { color: "#A5A9AD" }
                  : { color: "#172033" },
              ]}
            >
              {category}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  borderBottom: {
    borderBottomWidth: 0.5,
    borderBottomColor: "#E0E0E0",
    marginBottom: 3,
    paddingBottom: 3,
  },
  wholeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    marginRight: 12,
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    borderWidth: 1,
  },
  taskDone: {
    borderColor: "#B8CBB9",
    backgroundColor: "#B8CBB9",
  },
  taskUndone: {
    borderColor: "#B8C0CC",
    backgroundColor: "#FFFFFF",
  },
  content: {
    flex: 1,
    marginVertical: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
  },
  titleCompleted: {
    color: "#A5A9AD",
    textDecorationLine: "line-through",
  },
  titleIncomplete: {
    color: "#172033",
  },
  timeCatContainer: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  time: {
    fontSize: 11,
  },
  timeCompleted: {
    color: "#C2C5C8",
  },
  timeIncomplete: {
    color: "#8B95A5",
  },
  category: {
    marginLeft: 8,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  categoryCompleted: {
    backgroundColor: "#F5F5F5",
  },
  categoryIncomplete: {
    backgroundColor: "#F5F3F0",
  },
  categoryText: {
    fontSize: 10,
  },
});
