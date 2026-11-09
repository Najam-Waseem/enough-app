import { Directory, File } from 'expo-file-system';

// Asks where to save, then writes the file there. Returns null if you backed out of the picker.
export async function saveBackupFile(json: string, name: string): Promise<string | null> {
  let dir: Directory;
  try {
    dir = await Directory.pickDirectoryAsync();
  } catch {
    return null;
  }
  const file = dir.createFile(name, 'application/json');
  file.write(json);
  return file.uri;
}

// Asks which file to read. Returns null if you backed out of the picker.
export async function readBackupFile(): Promise<string | null> {
  const picked = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', '*/*'] });
  if (picked.canceled) return null;
  return picked.result.text();
}
