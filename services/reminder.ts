import * as Notifications from 'expo-notifications';
import { REMINDER_OFF } from '@/core/settings';

const CHANNEL = 'daily';

// Show a reminder even while Enough is open, so "Send a test reminder" is visible where you tapped it.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

// The channel has to exist before the permission prompt on Android 13 and later.
async function allowed(): Promise<boolean> {
  await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Daily reminder', importance: Notifications.AndroidImportance.DEFAULT });
  return (await Notifications.requestPermissionsAsync()).granted;
}

// One local reminder a day at an inexact time, no re-nags. Replaces whatever was scheduled before.
// Returns 'denied' when the phone refuses notifications, so the screen can say so.
export async function setReminder(minutes: number): Promise<'off' | 'on' | 'denied'> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (minutes === REMINDER_OFF) return 'off';
  if (!(await allowed())) return 'denied';
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Enough', body: 'Your set for today is ready.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: Math.floor(minutes / 60), minute: minutes % 60, channelId: CHANNEL },
  });
  return 'on';
}

// Sends one reminder in five seconds, to check that notifications reach you on this phone.
// It does not touch the daily reminder.
export async function sendTestReminder(): Promise<'sent' | 'denied'> {
  if (!(await allowed())) return 'denied';
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Enough', body: 'This is a test. Your daily reminder looks like this.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL },
  });
  return 'sent';
}
