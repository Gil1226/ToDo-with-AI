// src/services/notificationService.ts  (new file)
//
// Local reminders: the phone itself schedules each notification, so they fire
// even with no internet. No server is involved.

import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const CHANNEL_ID = "task-reminders";
const MINUTES_BEFORE = 60;

// Which time counts as the "deadline"?
//   "time"    = the task's start time
//   "endTime" = the task's end time
const DEADLINE_FIELD: "time" | "endTime" = "time";

// iOS only keeps about 64 scheduled notifications per app, so we schedule the
// soonest ones only. The rest are scheduled again next time the app opens.
const MAX_SCHEDULED = 60;

type ReminderTask = {
  id: number;
  title: string;
  date: string;
  time: string | null;
  endTime: string | null;
  completed?: boolean | number;
};

// Show the notification even while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const notificationId = (taskId: number) => `task-${taskId}`;

// Ask for permission (once). Call this when the app starts.
export async function setupNotifications(): Promise<boolean> {
  try {
    if (Platform.OS === "android") {
      // Android needs a channel before the permission prompt can appear.
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Task reminders",
        importance: Notifications.AndroidImportance.HIGH,
      });
    }

    const current = await Notifications.getPermissionsAsync();
    if (current.status === "granted") return true;

    const asked = await Notifications.requestPermissionsAsync();
    return asked.status === "granted";
  } catch (error) {
    console.warn("Notification setup failed:", error);
    return false;
  }
}

// "2026-11-20" + "15:30" -> a Date for 14:30 that day (one hour earlier), in the phone's local time.
function reminderDate(date: string, time: string | null): Date | null {
  if (!date || !time) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;

  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const deadline = new Date(year, month - 1, day, hours, minutes, 0, 0);

  return new Date(deadline.getTime() - MINUTES_BEFORE * 60 * 1000);
}

export async function cancelTaskReminder(taskId: number) {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId(taskId));
  } catch (error) {
    console.warn("Could not cancel reminder:", error);
  }
}

// Schedules (or re-schedules) the reminder for one task.
// Safe to call again after an edit: it removes the old reminder first.
export async function scheduleTaskReminder(task: ReminderTask) {
  try {
    await cancelTaskReminder(task.id);

    if (Number(task.completed) === 1) return;

    const at = reminderDate(task.date, task[DEADLINE_FIELD]);
    
    if (!at || at.getTime() <= Date.now()) return; // no time set, or already inside the last hour

    await Notifications.scheduleNotificationAsync({
      identifier: notificationId(task.id),
      content: {
        title: "Due in 1 hour",
        body: task.title,
        data: { taskId: task.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: CHANNEL_ID,
      },
    });
  } catch (error) {
    console.warn("Could not schedule reminder:", error);
  }
}

// Rebuilds every reminder from your task list. Run when the app starts so
// existing tasks get reminders and nothing stays out of date.
export async function syncTaskReminders(tasks: ReminderTask[]) {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const upcoming = tasks
      .filter((task) => !task.completed)
      .map((task) => ({ task, at: reminderDate(task.date, task[DEADLINE_FIELD]) }))
      .filter(
        (item): item is { task: ReminderTask; at: Date } =>
          item.at !== null && item.at.getTime() > Date.now(),
      )
      .sort((a, b) => a.at.getTime() - b.at.getTime())
      .slice(0, MAX_SCHEDULED);

    for (const { task } of upcoming) {
      await scheduleTaskReminder(task);
    }
  } catch (error) {
    console.warn("Could not sync reminders:", error);
  }
}