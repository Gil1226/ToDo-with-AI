import { useHistoryTasks } from "@/context/taskContext";
import { updateCompleted } from "@/database/taskFunction";
import { Task } from "@/types/taskType";
import { handleDeleteTask } from "@/utility/deleteFunction";
import { handleEditTask } from "@/utility/updateFunction";
import { useState } from "react";
import { ScrollView } from "react-native";
import CategoryFilter from "../taskWork/CategoryFilter";
import { TaskList } from "../taskWork/taskUIValue/TaskList";
import SearchBar from "./HistoryTodoComponent/SearchBar";

type TodayTaskProps = {
  setShowUpdateTaskForm: React.Dispatch<React.SetStateAction<boolean>>;
  setTask: React.Dispatch<React.SetStateAction<Task | null>>;
};

export default function HistoryTodo({
  setShowUpdateTaskForm,
  setTask,
}: TodayTaskProps) {
  const { historyTasks, updateHistoryTask } = useHistoryTasks();
  const [activeCategory, setActiveCategory] = useState("All");

  const fetchedCategories = [
    ...new Set(historyTasks.map((task) => task.category)),
  ];

  const filteredTasks =
    activeCategory === "All"
      ? historyTasks
      : historyTasks.filter((task) => task.category === activeCategory);
  const handleToggleComplete = async (id: number, completed: boolean) => {
    await updateCompleted(id, completed);
    await updateHistoryTask();
  };
  return (
    <ScrollView>
      <SearchBar />
      <CategoryFilter
        fetchedCategories={fetchedCategories}
        onSelectCategory={setActiveCategory}
      />
      <TaskList
        emptyMessage={"You don't have past Task"}
        allTask={filteredTasks}
        onEditTask={(task) =>
          handleEditTask({ task, setShowUpdateTaskForm, setTask })
        }
        onDeleteTask={(task) =>
          handleDeleteTask({ task, refresh: updateHistoryTask })
        }
        onToggleComplete={handleToggleComplete}
      />
    </ScrollView>
  );
}
