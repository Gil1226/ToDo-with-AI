import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ProgressCard from "@/components/dashboard/ProgressCard";
import TodayTask from "@/components/dashboard/TodayTask";
import UpcomingTask from "@/components/dashboard/UpcomingTask";
import { UpdateTaskForm } from "@/components/taskWork/taskUICrud/UpdateTaskForm";
import { useTodayTasks, useUpcomingTasks } from "@/context/taskContext";
import { commonStyles } from "@/styles/common";
import { Task } from "@/types/taskType";
import { useState } from "react";
import { ScrollView } from "react-native";

export default function DashboardScreen() {
  const [showUpdateTaskForm, setShowUpdateTaskForm] = useState(false);
  const [task, setTask] = useState<Task | null>(null);
  const { todayTasks } = useTodayTasks();
  const { upcomingTasks } = useUpcomingTasks();

  return (
    <>
      <ScrollView style={commonStyles.container}>
        <DashboardHeader />
        <ProgressCard todayTasks={todayTasks} upcomingTasks={upcomingTasks} />
        <TodayTask
          setShowUpdateTaskForm={setShowUpdateTaskForm}
          setTask={setTask}
        />
        <UpcomingTask
          setShowUpdateTaskForm={setShowUpdateTaskForm}
          setTask={setTask}
        />
      </ScrollView>
      {showUpdateTaskForm && (
        <UpdateTaskForm
          setShowUpdateTaskForm={setShowUpdateTaskForm}
          task={task}
        />
      )}
    </>
  );
}
