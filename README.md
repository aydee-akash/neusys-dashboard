# NeuSys Dashboard

A NeutralinoJS sample app that demonstrates multiple native API namespaces through a system information dashboard.

## Screenshots

### System Info
![System Info](screenshots/screenshot.1773099364.jpg)

### File Browser
![File Browser](screenshots/screenshot.1773099414.jpg)

### Settings
![Settings](screenshots/screenshot.1773099425.jpg)

## APIs Demonstrated

| API Namespace | Usage in App |
|---|---|
| `Neutralino.computer` | Displays OS info, CPU details, memory usage, kernel version, architecture, and connected displays |
| `Neutralino.os` | Reads environment variables and system paths, shows native notifications and message boxes, runs shell commands |
| `Neutralino.filesystem` | Browses directories, reads file contents, shows file stats, creates note files |
| `Neutralino.clipboard` | Copies system info or custom text to clipboard, reads current clipboard contents |
| `Neutralino.storage` | Persists user preferences (theme, default directory) across sessions |
| `Neutralino.window` | Changes window title, reads window size, toggles fullscreen mode |
| `Neutralino.app` | Displays app configuration, exits the application |
| `Neutralino.events` | Handles `windowClose` and `serverOffline` events, dispatches a custom `appReady` event |
| `Neutralino.debug` | Logs every user action and API call to the Neutralino log file |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/)
- NeutralinoJS CLI:
  ```bash
  npm install -g @neutralinojs/neu
  ```

### Setup

```bash
neu create neusys-dashboard
cd neusys-dashboard
neu update
```

Then replace the files inside `resources/` with the ones from this repo.

### Run

```bash
neu run
```

## Project Structure

```
neusys-dashboard/
├── neutralino.config.json    # App config with all 9 API namespaces allowed
├── resources/
│   ├── index.html            # Single-page dashboard layout
│   ├── styles.css            # Dark/light theme styles
│   └── js/
│       ├── neutralino.js     # NeutralinoJS client (auto-generated)
│       └── main.js           # All application logic
```

## Features

- **System Info** — Live hardware and environment data displayed in cards
- **File Browser** — Navigate directories, preview text files, create notes
- **Clipboard** — Read from and write to the system clipboard
- **Settings** — Toggle dark/light theme, change window title, toggle fullscreen (persisted via storage API)
- **Shell** — Execute commands and see output directly in the app

## Built With

- [NeutralinoJS](https://neutralino.js.org/) — Lightweight cross-desktop framework
- Vanilla HTML, CSS, JavaScript — No build tools or frontend frameworks

## Author

**Akash Deep**

## License

[MIT](LICENSE)
