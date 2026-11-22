import { Task } from "@/types/taskType";
import { getTodayDateSQL } from "@/utility/dateFormat";
import { db } from "./database";
import { scheduleTaskReminder, cancelTaskReminder } from "@/services/notificationServices";

export function fetchAllTasks() {
  const tasks = db.getAllSync<Task>(`SELECT * FROM tasks ORDER BY date ASC, time ASC`);
  return tasks; 
}

export function fetchToday() {
  const today = getTodayDateSQL();
  const tasks = db.getAllSync<Task>(
    `
      SELECT * FROM tasks WHERE date = ? ORDER BY time ASC
    `,
    today,
  );

  const convertTasks = tasks.map((task) => ({
    ...task,
    completed: Boolean(task.completed),
  }));
  return convertTasks;
}

export function fetchUpcomming() {
  const today = getTodayDateSQL();
  const tasks = db.getAllSync<Task>(
    `
      SELECT * FROM tasks WHERE date > ? ORDER BY date ASC, time ASC
    `,
    today,
  );

  const convertTasks = tasks.map((task) => ({
    ...task,
    completed: Boolean(task.completed),
  }));
  return convertTasks;
}

export function fetchHistory() {
  const today = getTodayDateSQL();
  const tasks = db.getAllSync<Task>(
    `SELECT * FROM tasks WHERE date < ? ORDER BY date ASC, time ASC`,
    today,
  );

  const convertTasks = tasks.map((task) => ({
    ...task,
    completed: Boolean(task.completed),
  }));
  return convertTasks;
}



export function createTask(
  title: string,
  time: string,
  endTime: string,
  date: string,
  category: string,
  isImportantValue: number
) {
  const result = db.runSync(
    `INSERT INTO tasks (title, time, endTime, date, category, isImportant) 
                VALUES (?, ?, ?, ?, ?, ?)`,
    title,
    time,
    endTime,
    date,
    category,
    isImportantValue,
  );
  console.log("Task created successfully.");

  void scheduleTaskReminder({
    id: result.lastInsertRowId,
    title,
    date,
    time,
    endTime,
    completed: 0,
  });
}


function rescheduleReminderFor(taskId: number) {
  const task = db.getFirstSync<Task>(
    `SELECT id, title, date, time, endTime, completed FROM tasks WHERE id = ?`,
    taskId,
  );
  if (task) void scheduleTaskReminder(task);
}

export function updateTask(date: string, time: string, endTime: string, taskId: number, isImportant: number) {
  const result = db.runSync(
    `UPDATE tasks SET date = ?, time = ?, endTime = ?, isImportant = ?
      WHERE id = ? AND completed = 0`,
    date,
    time,
    endTime,
    isImportant,
    taskId,
  );
  if (result.changes > 0) {
    rescheduleReminderFor(taskId);
  }
  return result;
} 

export function updateCompleted(id: number, completed: boolean) {
  db.runSync(
    `UPDATE tasks SET completed = ? WHERE id == ?`,
    completed ? 1 : 0,
    id,
  );

  if (completed) {
    void cancelTaskReminder(id);
  } else {
    rescheduleReminderFor(id);
  }
}


export function deleteTask(taskId: number) {
  db.runSync(`DELETE FROM tasks WHERE id = ?`, taskId);
  
}



type CategoryRow = {
  category: string;
};

export function distinctCategory() {
  const today = getTodayDateSQL();
  const categories = db.getAllSync<CategoryRow>(
    `SELECT DISTINCT category FROM tasks WHERE date >= ?`,
    today,
  );
  return categories.map((category) => category.category);
}

export function todayCount() {
  const today = getTodayDateSQL();
  const count = db.getFirstSync<{ count: number }>(
    `
      SELECT COUNT(*) as count
      FROM tasks
      WHERE date = ?
    `,
    today,
  );
  return count ? count.count : 0;
}
