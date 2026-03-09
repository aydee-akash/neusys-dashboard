// ============================================
// NeuSys Dashboard — Main Application Script
// Demonstrates NeutralinoJS native APIs
// Built for GSoC 2026 — NeutralinoJS org
// ============================================

// Current file browser directory
let currentDir = 'C:\\';
let isFullscreen = false;

// ---- Utility: Show a toast notification in the UI ----
function showToast(message, isError = false) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast' + (isError ? ' error' : '');
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

// ---- Utility: Set status bar text ----
function setStatus(text) {
    document.getElementById('status-text').textContent = text;
}

// ---- Utility: Format bytes to human-readable ----
function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(1) + ' ' + sizes[i];
}

// ---- Utility: Create an info row HTML ----
function infoRow(label, value) {
    return `<div class="info-row">
        <span class="info-label">${label}</span>
        <span class="info-value">${value}</span>
    </div>`;
}

// ---- Utility: Re-trigger card stagger animations ----
function retriggerCardAnimations(pageEl) {
    const cards = pageEl.querySelectorAll('.card');
    cards.forEach((card, i) => {
        card.style.animation = 'none';
        card.offsetHeight; // force reflow
        card.style.animation = '';
        card.style.animationDelay = (i * 0.05 + 0.05) + 's';
    });
}

// ============================================
// NAVIGATION — Sidebar page switching
// ============================================
function setupNavigation() {
    const links = document.querySelectorAll('.nav-links li');
    links.forEach(link => {
        link.addEventListener('click', () => {
            // Update active nav link
            links.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Show the corresponding page
            const pageId = 'page-' + link.dataset.page;
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            const targetPage = document.getElementById(pageId);
            targetPage.classList.add('active');

            // Re-trigger stagger animations on page switch
            retriggerCardAnimations(targetPage);

            // Uses Neutralino.debug API — log navigation
            Neutralino.debug.log(`Navigated to: ${link.dataset.page}`, 'INFO');
            setStatus(`Viewing: ${link.querySelector('.nav-label').textContent}`);
        });
    });
}

// ============================================
// SYSTEM INFO PAGE
// Uses: Neutralino.computer, Neutralino.os
// ============================================
async function loadSystemInfo() {
    try {
        // --- Neutralino.computer.getOSInfo() ---
        const osInfo = await Neutralino.computer.getOSInfo();
        document.getElementById('os-info').innerHTML =
            infoRow('Name', osInfo.name || 'N/A') +
            infoRow('Description', osInfo.description || 'N/A') +
            infoRow('Version', osInfo.version || 'N/A');

        // --- Neutralino.computer.getCPUInfo() ---
        const cpuInfo = await Neutralino.computer.getCPUInfo();
        document.getElementById('cpu-info').innerHTML =
            infoRow('Vendor', cpuInfo.vendor || 'N/A') +
            infoRow('Model', cpuInfo.model || 'N/A') +
            infoRow('Frequency', (cpuInfo.frequency || 'N/A') + ' MHz') +
            infoRow('Cores', cpuInfo.logicalThreads || 'N/A');

        // --- Neutralino.computer.getMemoryInfo() ---
        const memInfo = await Neutralino.computer.getMemoryInfo();
        const usedMem = memInfo.physical.total - memInfo.physical.available;
        const memPercent = ((usedMem / memInfo.physical.total) * 100).toFixed(1);
        document.getElementById('memory-info').innerHTML =
            infoRow('Total', formatBytes(memInfo.physical.total)) +
            infoRow('Used', formatBytes(usedMem)) +
            infoRow('Available', formatBytes(memInfo.physical.available)) +
            infoRow('Usage', memPercent + '%') +
            `<div class="usage-bar"><div class="usage-bar-fill" style="width:${memPercent}%"></div></div>`;

        // --- Neutralino.computer.getKernelInfo() ---
        const kernelInfo = await Neutralino.computer.getKernelInfo();
        document.getElementById('kernel-info').innerHTML =
            infoRow('Variant', kernelInfo.variant || 'N/A') +
            infoRow('Version', kernelInfo.version || 'N/A');

        // --- Neutralino.computer.getArch() ---
        const arch = await Neutralino.computer.getArch();
        document.getElementById('arch-info').innerHTML =
            infoRow('Architecture', arch);

        // --- Neutralino.computer.getDisplays() ---
        const displays = await Neutralino.computer.getDisplays();
        let displayHtml = '';
        displays.forEach((d, i) => {
            displayHtml += infoRow(`Display ${i + 1}`,
                `${d.resolution.width}x${d.resolution.height}`);
        });
        document.getElementById('display-info').innerHTML = displayHtml || 'No display info';

        // --- Neutralino.os.getEnv() — environment variables ---
        const envVars = ['USERNAME', 'COMPUTERNAME', 'OS', 'PROCESSOR_ARCHITECTURE'];
        let envHtml = '';
        for (const key of envVars) {
            try {
                const val = await Neutralino.os.getEnv(key);
                envHtml += infoRow(key, val || 'N/A');
            } catch {
                envHtml += infoRow(key, 'N/A');
            }
        }
        document.getElementById('env-info').innerHTML = envHtml;

        // --- Neutralino.os.getPath() — system paths ---
        const pathNames = ['data', 'config', 'cache', 'documents', 'desktop', 'downloads'];
        let pathsHtml = '';
        for (const name of pathNames) {
            try {
                const p = await Neutralino.os.getPath(name);
                pathsHtml += infoRow(name, p);
            } catch {
                pathsHtml += infoRow(name, 'N/A');
            }
        }
        document.getElementById('paths-info').innerHTML = pathsHtml;

        Neutralino.debug.log('System info loaded successfully', 'INFO');
        setStatus('System info loaded');
    } catch (err) {
        console.error('Error loading system info:', err);
        Neutralino.debug.log('Error loading system info: ' + err.message, 'ERROR');
        showToast('Error loading system info', true);
    }
}

// Collect all system info as plain text (for clipboard copy)
function collectSystemInfoText() {
    const cards = document.querySelectorAll('#page-system-info .card');
    let text = '=== NeuSys Dashboard — System Information ===\n\n';
    cards.forEach(card => {
        const title = card.querySelector('h3')?.textContent || '';
        text += `--- ${title} ---\n`;
        const rows = card.querySelectorAll('.info-row');
        rows.forEach(row => {
            const label = row.querySelector('.info-label')?.textContent || '';
            const value = row.querySelector('.info-value')?.textContent || '';
            text += `  ${label}: ${value}\n`;
        });
        text += '\n';
    });
    return text;
}

// ============================================
// FILE BROWSER PAGE
// Uses: Neutralino.filesystem
// ============================================
async function loadDirectory(dirPath) {
    try {
        // --- Neutralino.filesystem.readDirectory() ---
        const entries = await Neutralino.filesystem.readDirectory(dirPath);
        currentDir = dirPath;
        document.getElementById('current-path').value = dirPath;

        const list = document.getElementById('file-list');
        list.innerHTML = '';

        // Sort: directories first, then files
        const sorted = entries
            .filter(e => e.entry !== '.')
            .sort((a, b) => {
                if (a.type === 'DIRECTORY' && b.type !== 'DIRECTORY') return -1;
                if (a.type !== 'DIRECTORY' && b.type === 'DIRECTORY') return 1;
                return a.entry.localeCompare(b.entry);
            });

        sorted.forEach((entry, index) => {
            const li = document.createElement('li');
            const isDir = entry.type === 'DIRECTORY';
            li.className = isDir ? 'dir' : 'file';

            // Use text-based icons instead of emoji for brutalist feel
            const icon = document.createElement('span');
            icon.className = 'file-icon';
            icon.textContent = isDir ? '>' : '-';

            const name = document.createElement('span');
            name.textContent = entry.entry;

            li.appendChild(icon);
            li.appendChild(name);

            // Stagger animation for file list items
            li.style.opacity = '0';
            li.style.transform = 'translateX(-8px)';
            setTimeout(() => {
                li.style.transition = 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)';
                li.style.opacity = '1';
                li.style.transform = 'translateX(0)';
            }, index * 15);

            li.addEventListener('click', () => {
                if (isDir) {
                    const newPath = dirPath.endsWith('\\')
                        ? dirPath + entry.entry
                        : dirPath + '\\' + entry.entry;
                    loadDirectory(newPath);
                } else {
                    const filePath = dirPath.endsWith('\\')
                        ? dirPath + entry.entry
                        : dirPath + '\\' + entry.entry;
                    previewFile(filePath);
                }
            });

            list.appendChild(li);
        });

        Neutralino.debug.log(`Browsed directory: ${dirPath}`, 'INFO');
        setStatus(`Browsing: ${dirPath}`);
    } catch (err) {
        console.error('Error reading directory:', err);
        document.getElementById('file-list').innerHTML =
            '<li>Error: access denied</li>';
        showToast('Cannot read directory', true);
    }
}

async function previewFile(filePath) {
    try {
        // --- Neutralino.filesystem.getStats() ---
        const stats = await Neutralino.filesystem.getStats(filePath);
        const statsEl = document.getElementById('file-stats');
        statsEl.innerHTML =
            `<strong>${filePath.split('\\').pop()}</strong><br>` +
            `Size: ${formatBytes(stats.size)} | ` +
            `Created: ${new Date(stats.createdAt * 1000).toLocaleDateString()} | ` +
            `Modified: ${new Date(stats.modifiedAt * 1000).toLocaleDateString()}`;

        // Only read text files under 1MB
        if (stats.size > 1048576) {
            document.getElementById('file-preview').textContent =
                'File too large to preview (>1MB)';
            return;
        }

        // --- Neutralino.filesystem.readFile() ---
        const content = await Neutralino.filesystem.readFile(filePath);
        document.getElementById('file-preview').textContent = content;
        Neutralino.debug.log(`Previewed file: ${filePath}`, 'INFO');
    } catch (err) {
        document.getElementById('file-preview').textContent =
            'Cannot preview (binary or access denied)';
        document.getElementById('file-stats').innerHTML = '';
    }
}

function navigateUp() {
    let parent = currentDir.replace(/\\$/, '');
    const lastSlash = parent.lastIndexOf('\\');
    if (lastSlash > 2) {
        parent = parent.substring(0, lastSlash);
    } else if (lastSlash >= 0) {
        parent = parent.substring(0, lastSlash + 1);
    }
    loadDirectory(parent);
}

async function createNoteFile() {
    try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const notePath = currentDir.endsWith('\\')
            ? currentDir + `neusys-note-${timestamp}.txt`
            : currentDir + `\\neusys-note-${timestamp}.txt`;

        const content = `NeuSys Dashboard Note\nCreated: ${new Date().toLocaleString()}\n\nThis file was created using Neutralino.filesystem.writeFile()`;

        // --- Neutralino.filesystem.writeFile() ---
        await Neutralino.filesystem.writeFile(notePath, content);
        showToast('Note file created');
        Neutralino.debug.log(`Created note: ${notePath}`, 'INFO');
        loadDirectory(currentDir);
    } catch (err) {
        showToast('Error creating note file', true);
        console.error(err);
    }
}

// ============================================
// CLIPBOARD PAGE
// Uses: Neutralino.clipboard
// ============================================
async function clipboardWrite() {
    try {
        const text = document.getElementById('clipboard-write').value;
        if (!text) {
            showToast('Enter some text first', true);
            return;
        }
        // --- Neutralino.clipboard.writeText() ---
        await Neutralino.clipboard.writeText(text);
        showToast('Copied to clipboard');
        Neutralino.debug.log('Text written to clipboard', 'INFO');
    } catch (err) {
        showToast('Error writing to clipboard', true);
    }
}

async function clipboardRead() {
    try {
        // --- Neutralino.clipboard.readText() ---
        const text = await Neutralino.clipboard.readText();
        document.getElementById('clipboard-read').textContent = text || '(clipboard empty)';
        Neutralino.debug.log('Text read from clipboard', 'INFO');
    } catch (err) {
        showToast('Error reading clipboard', true);
    }
}

// ============================================
// SETTINGS PAGE
// Uses: Neutralino.storage, Neutralino.window
// ============================================
async function loadSettings() {
    try {
        // --- Neutralino.storage.getData() — load saved preferences ---
        try {
            const theme = await Neutralino.storage.getData('theme');
            applyTheme(theme);
        } catch {
            // No saved theme — use default (dark)
        }

        try {
            const savedDir = await Neutralino.storage.getData('defaultDir');
            document.getElementById('input-default-dir').value = savedDir;
            currentDir = savedDir;
        } catch {
            // No saved directory — use default
        }

        // --- Neutralino.window.getSize() ---
        const size = await Neutralino.window.getSize();
        document.getElementById('window-size').textContent =
            `${size.width} x ${size.height}`;
        document.getElementById('status-window-size').textContent =
            `${size.width}x${size.height}`;
    } catch (err) {
        console.error('Error loading settings:', err);
    }
}

function applyTheme(theme) {
    if (theme === 'light') {
        document.body.className = 'light-theme';
        document.getElementById('btn-theme-dark').classList.remove('active');
        document.getElementById('btn-theme-light').classList.add('active');
    } else {
        document.body.className = 'dark-theme';
        document.getElementById('btn-theme-dark').classList.add('active');
        document.getElementById('btn-theme-light').classList.remove('active');
    }
}

async function setTheme(theme) {
    applyTheme(theme);
    try {
        // --- Neutralino.storage.setData() — save theme preference ---
        await Neutralino.storage.setData('theme', theme);
        Neutralino.debug.log(`Theme changed to: ${theme}`, 'INFO');
        showToast(`Theme: ${theme}`);
    } catch (err) {
        console.error('Error saving theme:', err);
    }
}

async function setWindowTitle() {
    try {
        const title = document.getElementById('input-title').value;
        // --- Neutralino.window.setTitle() ---
        await Neutralino.window.setTitle(title);
        showToast('Title updated');
        Neutralino.debug.log(`Window title set to: ${title}`, 'INFO');
    } catch (err) {
        showToast('Error setting title', true);
    }
}

async function toggleFullscreen() {
    try {
        isFullscreen = !isFullscreen;
        // --- Neutralino.window.setFullScreen() ---
        await Neutralino.window.setFullScreen(isFullscreen);
        Neutralino.debug.log(`Fullscreen: ${isFullscreen}`, 'INFO');
    } catch (err) {
        showToast('Error toggling fullscreen', true);
    }
}

async function saveDefaultDir() {
    try {
        const dir = document.getElementById('input-default-dir').value;
        // --- Neutralino.storage.setData() — save default directory ---
        await Neutralino.storage.setData('defaultDir', dir);
        currentDir = dir;
        showToast('Directory saved');
        Neutralino.debug.log(`Default directory saved: ${dir}`, 'INFO');
    } catch (err) {
        showToast('Error saving directory', true);
    }
}

// ============================================
// ABOUT PAGE
// Uses: Neutralino.app, Neutralino.os
// ============================================
async function loadAboutInfo() {
    try {
        // --- Neutralino.app.getConfig() ---
        const config = await Neutralino.app.getConfig();
        document.getElementById('app-config').textContent =
            JSON.stringify(config, null, 2);
        Neutralino.debug.log('App config loaded', 'INFO');
    } catch (err) {
        document.getElementById('app-config').textContent = 'Error loading config';
    }
}

async function runCommand() {
    const cmd = document.getElementById('input-command').value.trim();
    if (!cmd) {
        showToast('Enter a command first', true);
        return;
    }

    try {
        document.getElementById('cmd-output').textContent = 'Running...';
        // --- Neutralino.os.execCommand() ---
        const result = await Neutralino.os.execCommand(cmd);
        document.getElementById('cmd-output').textContent =
            result.stdOut || result.stdErr || '(NO OUTPUT)';
        Neutralino.debug.log(`Executed command: ${cmd}`, 'INFO');
    } catch (err) {
        document.getElementById('cmd-output').textContent = 'Error: ' + (err.message || err);
        showToast('Command failed', true);
    }
}

// ============================================
// SYSTEM INFO PAGE — Additional Actions
// Uses: Neutralino.clipboard, Neutralino.os
// ============================================
async function copySysInfoToClipboard() {
    try {
        const text = collectSystemInfoText();
        // --- Neutralino.clipboard.writeText() ---
        await Neutralino.clipboard.writeText(text);
        showToast('System info copied');
        Neutralino.debug.log('System info copied to clipboard', 'INFO');
    } catch (err) {
        showToast('Error copying to clipboard', true);
    }
}

async function showNotification() {
    try {
        // --- Neutralino.os.showNotification() ---
        await Neutralino.os.showNotification(
            'NeuSys Dashboard',
            'Hello from NeutralinoJS! This notification was triggered via the os.showNotification() API.'
        );
        Neutralino.debug.log('Notification shown', 'INFO');
    } catch (err) {
        showToast('Error showing notification', true);
    }
}

async function showMessageBox() {
    try {
        // --- Neutralino.os.showMessageBox() ---
        const result = await Neutralino.os.showMessageBox(
            'NeuSys Dashboard',
            'This message box was triggered using Neutralino.os.showMessageBox() API.\n\nPretty cool, right?',
            'OK_CANCEL',
            'INFO'
        );
        Neutralino.debug.log(`Message box result: ${result}`, 'INFO');
    } catch (err) {
        showToast('Error showing message box', true);
    }
}

// ============================================
// EVENT LISTENERS & BUTTON BINDINGS
// ============================================
function setupButtons() {
    // System Info actions
    document.getElementById('btn-copy-sysinfo').addEventListener('click', copySysInfoToClipboard);
    document.getElementById('btn-notify').addEventListener('click', showNotification);
    document.getElementById('btn-msgbox').addEventListener('click', showMessageBox);

    // File Browser
    document.getElementById('btn-parent-dir').addEventListener('click', navigateUp);
    document.getElementById('btn-create-note').addEventListener('click', createNoteFile);

    // Clipboard
    document.getElementById('btn-clipboard-write').addEventListener('click', clipboardWrite);
    document.getElementById('btn-clipboard-read').addEventListener('click', clipboardRead);

    // Settings
    document.getElementById('btn-theme-dark').addEventListener('click', () => setTheme('dark'));
    document.getElementById('btn-theme-light').addEventListener('click', () => setTheme('light'));
    document.getElementById('btn-set-title').addEventListener('click', setWindowTitle);
    document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);
    document.getElementById('btn-save-dir').addEventListener('click', saveDefaultDir);

    // About — Run command
    document.getElementById('btn-run-cmd').addEventListener('click', runCommand);
    document.getElementById('input-command').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') runCommand();
    });

    // Exit button — Uses Neutralino.app.exit()
    document.getElementById('btn-exit').addEventListener('click', async () => {
        await Neutralino.app.exit();
    });
}

// ============================================
// EVENTS SETUP
// Uses: Neutralino.events
// ============================================
function setupEvents() {
    // --- Neutralino.events.on('windowClose') — handle window close ---
    Neutralino.events.on('windowClose', () => {
        Neutralino.app.exit();
    });

    // --- Neutralino.events.on('serverOffline') — handle server disconnect ---
    Neutralino.events.on('serverOffline', () => {
        console.error('NeutralinoJS server went offline');
    });

    // --- Custom event example ---
    Neutralino.events.on('appReady', () => {
        Neutralino.debug.log('Custom event: appReady fired', 'INFO');
    });
}

// ============================================
// APP INITIALIZATION
// ============================================
async function initApp() {
    setStatus('Initializing...');

    setupNavigation();
    setupButtons();
    setupEvents();

    // Load data for all pages
    await loadSettings();
    await loadSystemInfo();
    loadDirectory(currentDir);
    loadAboutInfo();

    // Dispatch custom event to signal app is ready
    // --- Neutralino.events.dispatch() ---
    await Neutralino.events.dispatch('appReady');

    setStatus('Ready');
    Neutralino.debug.log('NeuSys Dashboard initialized', 'INFO');
}

// --- Initialize NeutralinoJS framework ---
Neutralino.init();

// --- Start the app once DOM is ready ---
initApp();
