import { Task } from "@/types/taskType";
import { Text, View } from "react-native";
import TaskActionMenu from "../taskUICrud/TaskActionMenu";
import { TaskCard } from "./TaskCard";

type TaskListProp = {
  emptyMessage: string;
  allTask: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onToggleComplete: (id: number, completed: boolean) => void;
};

export function TaskList({
  emptyMessage,
  allTask,
  onEditTask,
  onDeleteTask,
  onToggleComplete,
}: TaskListProp) {
  if (allTask.length === 0) {
    return <Text>{emptyMessage}</Text>;
  }

  return (
    <View>
      <View>
        {allTask.map((task) => (
          <TaskActionMenu
            key={task.id}
            onEdit={() => onEditTask(task)}
            onDelete={() => onDeleteTask(task)}
          >
            <TaskCard {...task} onToggleComplete={onToggleComplete} />
          </TaskActionMenu>
        ))}
      </View>
    </View>
  );
}
