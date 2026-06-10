/**
 * SecureAccessX - Electron Main Process (Enhanced)
 * Handles window management, file vault, auto-launch, system tray, and dual-mode security
 */

const { app, BrowserWindow, Menu, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const AutoLaunch = require('auto-launch');

// Import Windows startup manager for system-level integration
const WindowsStartupManager = require('./backend/src/utils/windowsStartupManager');
const HiddenFileStorage = require('./backend/src/utils/hiddenFileStorage');

// Enable auto-launch on Windows startup
const autoLauncher = new AutoLaunch({
  name: 'SecureAccessX',
  path: app.getPath('exe'),
});

// Define secure vault path
const VAULT_DIR = path.join(os.homedir(), 'AppData', 'Local', 'SecureAccessX', 'vault');
const CONFIG_DIR = path.join(os.homedir(), 'AppData', 'Local', 'SecureAccessX');

let mainWindow;
let trayIcon;

/**
 * Initialize secure vault directory
 */
function initializeVault() {
  try {
    if (!fs.existsSync(CONFIG_DIR)) {
      fs.mkdirSync(CONFIG_DIR, { recursive: true });
    }
    if (!fs.existsSync(VAULT_DIR)) {
      fs.mkdirSync(VAULT_DIR, { recursive: true });
    }
    
    // Make vault hidden on Windows
    if (process.platform === 'win32') {
      const { execSync } = require('child_process');
      try {
        execSync(`attrib +h "${VAULT_DIR}"`, { stdio: 'pipe' });
      } catch (e) {
        console.log('Could not set hidden attribute on vault folder');
      }
    }
    
    console.log('✓ Vault initialized at:', VAULT_DIR);
    return true;
  } catch (error) {
    console.error('Error initializing vault:', error);
    return false;
  }
}

/**
 * Create main application window
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'electron-preload.js'),
    },
    show: false,
  });

  // Load the app
  const startUrl = process.env.ELECTRON_START_URL || `file://${path.join(__dirname, '../frontend/build/index.html')}`;
  mainWindow.loadURL(startUrl);

  // Show window when ready (unless started minimized)
  mainWindow.once('ready-to-show', () => {
    // Check if app should start minimized
    if (!process.argv.includes('--start-minimized')) {
      mainWindow.show();
    } else {
      // Start hidden in system tray
      mainWindow.hide();
    }
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Open DevTools in development
  if (process.env.REACT_APP_DEBUG === 'true') {
    mainWindow.webContents.openDevTools();
  }

  // Handle window minimize to tray
  mainWindow.on('minimize', (event) => {
    event.preventDefault();
    mainWindow.hide();
  });

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

/**
 * Create system tray icon
 */
function createTray() {
  const trayIconPath = path.join(__dirname, 'assets', 'tray-icon.png');
  trayIcon = require('electron').Menu.buildFromTemplate([
    {
      label: 'Show',
      click: () => {
        mainWindow.show();
      },
    },
    {
      label: 'Hide',
      click: () => {
        mainWindow.hide();
      },
    },
    { type: 'separator' },
    {
      label: 'Open Vault',
      click: () => {
        shell.openPath(VAULT_DIR);
      },
    },
    { type: 'separator' },
    {
      label: 'Auto-Launch: ON',
      enabled: false,
    },
    { type: 'separator' },
    {
      label: 'Exit',
      click: () => {
        app.isQuitting = true;
        app.quit();
      },
    },
  ]);

  const tray = new (require('electron').Tray)(trayIconPath || path.join(__dirname, 'assets', 'icon.png'));
  tray.setContextMenu(trayIcon);

  tray.on('click', () => {
    mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
  });

  tray.setToolTip('SecureAccessX - File Protection System');
}

/**
 * Setup IPC handlers for file operations
 */
function setupIPC() {
  // Move file to vault
  ipcMain.handle('move-to-vault', async (event, { filePath, fileName, encryption }) => {
    try {
      if (!fs.existsSync(filePath)) {
        return { success: false, error: 'File not found' };
      }

      const vaultFileName = `${crypto.randomBytes(8).toString('hex')}_${fileName}`;
      const vaultPath = path.join(VAULT_DIR, vaultFileName);

      // Read file
      const fileData = fs.readFileSync(filePath);

      // Encrypt if requested
      let encryptedData = fileData;
      let encryptionKey = null;
      let encryptionIV = null;

      if (encryption) {
        const key = crypto.randomBytes(32);
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

        encryptedData = Buffer.concat([
          cipher.update(fileData),
          cipher.final(),
          cipher.getAuthTag(),
        ]);

        encryptionKey = key.toString('hex');
        encryptionIV = iv.toString('hex');
      }

      // Write to vault
      fs.writeFileSync(vaultPath, encryptedData);

      // Delete original file
      fs.unlinkSync(filePath);

      // Hide vault folder
      if (process.platform === 'win32') {
        const { execSync } = require('child_process');
        try {
          execSync(`attrib +h "${VAULT_DIR}"`, { stdio: 'pipe' });
        } catch (e) {
          console.log('Could not set hidden attribute');
        }
      }

      return {
        success: true,
        vaultPath,
        originalPath: filePath,
        originalName: fileName,
        encryptionKey,
        encryptionIV,
        movedAt: new Date().toISOString(),
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Restore file from vault
  ipcMain.handle('restore-from-vault', async (event, { vaultPath, originalPath, encryptionKey, encryptionIV }) => {
    try {
      if (!fs.existsSync(vaultPath)) {
        return { success: false, error: 'File not found in vault' };
      }

      let fileData = fs.readFileSync(vaultPath);

      // Decrypt if encrypted
      if (encryptionKey && encryptionIV) {
        const key = Buffer.from(encryptionKey, 'hex');
        const iv = Buffer.from(encryptionIV, 'hex');
        const authTag = fileData.slice(-16);
        const encrypted = fileData.slice(0, -16);

        const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
        decipher.setAuthTag(authTag);

        fileData = Buffer.concat([decipher.update(encrypted), decipher.final()]);
      }

      // Ensure directory exists
      const dirPath = path.dirname(originalPath);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }

      // Write to original location
      fs.writeFileSync(originalPath, fileData);

      // Delete from vault
      fs.unlinkSync(vaultPath);

      return {
        success: true,
        originalPath,
        restoredAt: new Date().toISOString(),
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Get vault contents
  ipcMain.handle('get-vault-contents', async () => {
    try {
      if (!fs.existsSync(VAULT_DIR)) {
        return { success: true, files: [] };
      }

      const files = fs.readdirSync(VAULT_DIR).map((file) => {
        const filePath = path.join(VAULT_DIR, file);
        const stat = fs.statSync(filePath);
        return {
          name: file,
          path: filePath,
          size: stat.size,
          created: stat.birthtime,
          modified: stat.mtime,
        };
      });

      return { success: true, files };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Enable/disable auto-launch
  ipcMain.handle('set-auto-launch', async (event, enabled) => {
    try {
      if (enabled) {
        await autoLauncher.enable();
      } else {
        await autoLauncher.disable();
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Check auto-launch status
  ipcMain.handle('get-auto-launch', async () => {
    try {
      const isEnabled = await autoLauncher.isEnabled();
      return { success: true, enabled: isEnabled };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // ============================================================
  // SYSTEM-LEVEL STARTUP INTEGRATION (Windows Registry)
  // ============================================================

  // Enable system-level auto-start (Windows Registry)
  ipcMain.handle('enable-system-autostart', async () => {
    try {
      const result = WindowsStartupManager.setupAutoStart();
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Disable system-level auto-start
  ipcMain.handle('disable-system-autostart', async () => {
    try {
      const result = WindowsStartupManager.disableAutoStart();
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Check if system auto-start is enabled
  ipcMain.handle('check-system-autostart', async () => {
    try {
      const result = WindowsStartupManager.isAutoStartEnabled();
      const validation = WindowsStartupManager.validateAutoStart();
      return {
        success: true,
        enabled: result.enabled,
        valid: validation.valid,
        message: validation.message
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Get detailed system startup info
  ipcMain.handle('get-system-startup-info', async () => {
    try {
      const info = WindowsStartupManager.getRegistryInfo();
      const stats = HiddenFileStorage.prototype.getVaultStats || {};
      return {
        success: true,
        startup: info,
        platform: process.platform
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Enable minimized startup
  ipcMain.handle('enable-minimized-startup', async () => {
    try {
      const result = WindowsStartupManager.enableMinimizedStartup();
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // ============================================================
  // HIDDEN FILE VAULT OPERATIONS
  // ============================================================

  // Initialize hidden vault
  ipcMain.handle('initialize-hidden-vault', async () => {
    try {
      const storage = new HiddenFileStorage();
      const success = storage.initializeVault();
      const stats = storage.getVaultStats();
      return {
        success,
        vaultPath: storage.getVaultPath(),
        stats
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Get vault statistics
  ipcMain.handle('get-vault-stats', async () => {
    try {
      const storage = new HiddenFileStorage();
      const stats = storage.getVaultStats();
      return { success: true, stats };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // List hidden files in vault
  ipcMain.handle('list-hidden-files', async () => {
    try {
      const storage = new HiddenFileStorage();
      const files = storage.listHiddenFiles();
      return { success: true, files, count: files.length };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Open file dialog
  ipcMain.handle('select-file', async () => {
    try {
      const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile', 'multiSelections'],
      });
      return { success: true, paths: result.filePaths };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Open directory dialog
  ipcMain.handle('select-directory', async () => {
    try {
      const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory'],
      });
      return { success: true, path: result.filePaths[0] };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });
}

/**
 * App event handlers
 */
app.on('ready', () => {
  initializeVault();
  createWindow();
  createTray();
  setupIPC();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

console.log('✓ SecureAccessX Electron App Initialized');
