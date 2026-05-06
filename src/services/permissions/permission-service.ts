import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';
import * as Notifications from 'expo-notifications';

export async function getMicrophonePermission() {
  return getRecordingPermissionsAsync();
}

export async function requestMicrophonePermission() {
  return requestRecordingPermissionsAsync();
}

export async function getNotificationPermission() {
  return Notifications.getPermissionsAsync();
}

export async function requestNotificationPermission() {
  return Notifications.requestPermissionsAsync();
}
