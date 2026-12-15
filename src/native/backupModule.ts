import { NativeModules } from 'react-native';

export interface BackupAdapter {
  exportJsonFile(suggestedFilename: string, content: string): Promise<boolean>;
  pickAndReadJsonFile(): Promise<string | null>;
}

export function isOversizedBackup(error: unknown): boolean {
  return (
    !!error &&
    typeof error === 'object' &&
    'code' in error &&
    error.code === 'backup_too_large'
  );
}

function getBackupModule(): BackupAdapter {
  const module = NativeModules.RowzaneBackupModule as BackupAdapter | undefined;
  if (!module) {
    throw new Error('Android backup module is unavailable');
  }
  return module;
}

export const nativeBackup: BackupAdapter = {
  exportJsonFile: async (suggestedFilename, content) =>
    getBackupModule().exportJsonFile(suggestedFilename, content),
  pickAndReadJsonFile: async () => getBackupModule().pickAndReadJsonFile(),
};
