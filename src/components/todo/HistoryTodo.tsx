import { ScrollView, View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { Task } from "@/types/taskType";
import SearchBar from "./HistoryTodoComponent/SearchBar";
import CategoryFilter from "../taskWork/CategoryFilter";
import { TaskList } from "../taskWork/TaskList";
import { useHistoryTasks } from "@/context/taskContext";
import { useState } from "react";
import { handleDeleteTask } from "@/utility/deleteFunction";
import { handleEditTask } from "@/utility/updateFunction";
import { updateCompleted } from "@/database/taskFunction";

type TodayTaskProps = {
  setShowUpdateTaskForm: React.Dispatch<React.SetStateAction<boolean>>;
  setTask: React.Dispatch<React.SetStateAction<Task | null>>;
};


export default function HistoryTodo({ setShowUpdateTaskForm, setTask }: TodayTaskProps) {
    const { historyTasks, updateHistoryTask } = useHistoryTasks();
    const [activeCategory, setActiveCategory] = useState("All");

    const fetchedCategories = [...new Set(historyTasks.map((task) => task.category))];
    
    const filteredTasks = 
        activeCategory === "All"
        ? historyTasks
        : historyTasks.filter(
            (task) => task.category === activeCategory
            );
    const handleToggleComplete = async (id: number, completed: boolean) => {
        await updateCompleted(id, completed);
        await updateHistoryTask();
    };
    return(
        <ScrollView>
            <SearchBar/>
            <CategoryFilter fetchedCategories={fetchedCategories} onSelectCategory={setActiveCategory}/>
            <TaskList emptyMessage={"You don't have past Task"} 
                      allTask={filteredTasks}  
                      onEditTask={(task) => handleEditTask({ task, setShowUpdateTaskForm, setTask })} 
                      onDeleteTask={(task) => handleDeleteTask({ task, refresh:updateHistoryTask })}
                      onToggleComplete={handleToggleComplete}
            />
        </ScrollView>
    );
}

