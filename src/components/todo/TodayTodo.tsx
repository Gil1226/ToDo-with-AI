import { useTodayTasks } from "@/context/taskContext";
import { updateCompleted } from "@/database/taskFunction";
import { commonStyles } from "@/styles/common";
import { todo } from "@/styles/todoStyles";
import { Task } from "@/types/taskType";
import { handleDeleteTask } from "@/utility/deleteFunction";
import { handleEditTask } from "@/utility/updateFunction";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { TaskList } from "../taskWork/taskUIValue/TaskList";
import AllTasksModal from "./AllTaskModal";

type props = {
  activeCategory: string;
  setShowUpdateTaskForm: React.Dispatch<React.SetStateAction<boolean>>;
  setTask: React.Dispatch<React.SetStateAction<Task | null>>;
};

export default function TodayTodo({
  activeCategory,
  setShowUpdateTaskForm,
  setTask,
}: props) {
  const { todayTasks, updateTodayTask } = useTodayTasks();

  const [showAllToday, setShowAllToday] = useState(false);

  const seeAllHandler = () => {
    setShowAllToday(true);
  };

  const filteredTasks =
    activeCategory === "All"
      ? todayTasks
      : todayTasks.filter((task) => task.category === activeCategory);

  const handleToggleComplete = async (id: number, completed: boolean) => {
    await updateCompleted(id, completed);
    await updateTodayTask();
  };

  return (
    <>
      <ScrollView style={todo.taskSeparator}>
        <View style={[commonStyles.cardHeaderLayout, todo.headerLayout]}>
          <Text style={todo.title}>Today</Text>
          <Pressable onPress={seeAllHandler}>
            <Text style={todo.sellAllText}>See All</Text>
          </Pressable>
        </View>
        <View>
          <TaskList
            emptyMessage="No task today, Enjoy your rest!"
            allTask={filteredTasks.slice(0, 5)}
            onEditTask={(task) =>
              handleEditTask({ task, setShowUpdateTaskForm, setTask })
            }
            onDeleteTask={(task) =>
              handleDeleteTask({ task, refresh: updateTodayTask })
            }
            onToggleComplete={handleToggleComplete}
          />
        </View>
      </ScrollView>

      <AllTasksModal
        visible={showAllToday}
        onClose={() => setShowAllToday(false)}
        title="All Today tasks"
        emptyMessage="No more today task"
        tasks={filteredTasks}
        activeCategory={activeCategory}
        onEditTask={(task) =>
          handleEditTask({ task, setShowUpdateTaskForm, setTask })
        }
        onDeleteTask={(task) =>
          handleDeleteTask({ task, refresh: updateTodayTask })
        }
        onToggleComplete={handleToggleComplete}
      />
    </>
  );
}

const style = StyleSheet.create({
  bg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    elevation: 10,
    backgroundColor: "#ffffff",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 16,
  },
});
