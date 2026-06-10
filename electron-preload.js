/**
 * SecureAccessX - Electron Preload Script
 * Safely exposes Electron IPC to React frontend
 */

const { contextBridge, ipcRenderer } = require('electron');

// Expose secure API to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // File vault operations
  moveToVault: (data) => ipcRenderer.invoke('move-to-vault', data),
  restoreFromVault: (data) => ipcRenderer.invoke('restore-from-vault', data),
  getVaultContents: () => ipcRenderer.invoke('get-vault-contents'),

  // Auto-launch operations
  setAutoLaunch: (enabled) => ipcRenderer.invoke('set-auto-launch', enabled),
  getAutoLaunch: () => ipcRenderer.invoke('get-auto-launch'),

  // File dialogs
  selectFile: () => ipcRenderer.invoke('select-file'),
  selectDirectory: () => ipcRenderer.invoke('select-directory'),

  // System info
  getVaultPath: () => require('os').homedir() + '/AppData/Local/SecureAccessX/vault',
});

console.log('✓ Electron preload script loaded');
