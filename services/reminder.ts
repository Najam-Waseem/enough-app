import * as Notifications from 'expo-notifications';
import { REMINDER_OFF } from '@/core/settings';

const CHANNEL = 'daily';

// One local reminder a day at an inexact time, no re-nags. Replaces whatever was scheduled before.
// Returns 'denied' when the phone refuses notifications, so the screen can say so.
export async function setReminder(minutes: number): Promise<'off' | 'on' | 'denied'> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (minutes === REMINDER_OFF) return 'off';
  // The channel has to exist before the permission prompt on Android 13 and later.
  await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Daily reminder', importance: Notifications.AndroidImportance.DEFAULT });
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return 'denied';
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Enough', body: 'Your set for today is ready.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: Math.floor(minutes / 60), minute: minutes % 60, channelId: CHANNEL },
  });
  return 'on';
}
