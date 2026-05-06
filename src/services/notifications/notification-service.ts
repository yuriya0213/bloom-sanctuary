import * as Notifications from 'expo-notifications';

type ScheduleNotificationInput = {
  title: string;
  body?: string;
  secondsFromNow?: number;
};

export async function scheduleNotification({
  title,
  body,
  secondsFromNow = 60,
}: ScheduleNotificationInput) {
  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: secondsFromNow,
    },
  });
}

export async function cancelNotification(identifier: string) {
  return Notifications.cancelScheduledNotificationAsync(identifier);
}
