<p align="center">
  <img src="assets/icons/webretro.svg" width="88" alt="WebRetro computer icon">
</p>

<h1 align="center">WebRetro</h1>

<p align="center">
  A retro desktop in your browser, from the BIOS startup screen to the taskbar clock.
</p>

<p align="center">
  <strong><a href="https://eliasravnkilde.github.io/WebRetro/">Open WebRetro on GitHub Pages ↗</a></strong><br>
  <sub>Pending publication · <a href="#run-locally">Run locally</a> in the meantime</sub>
</p>

<p align="center">
  <a href="#apps">Apps</a> ·
  <a href="#desktop-controls">Desktop controls</a> ·
  <a href="#keyboard-shortcuts">Keyboard shortcuts</a> ·
  <a href="#saved-data">Saved data</a> ·
  <a href="#project-structure">Project structure</a>
</p>

---

## Apps

| | App | What you can do |
| :---: | :--- | :--- |
| <img src="assets/icons/notepad.svg" width="36" alt=""> | **Notepad** | Write a note that saves as you type. Choose **File → Download...** to export a text file. |
| <img src="assets/icons/calculator.svg" width="36" alt=""> | **Calculator** | Use the keypad or keyboard for basic arithmetic. Change the sign of a number with **+/−** or clear the current entry with **CE**. |
| <img src="assets/icons/paint.svg" width="36" alt=""> | **Paint** | Sketch with a brush or eraser in three stroke sizes. Use **Save PNG** to download your drawing before closing the window. |
| <img src="assets/icons/settings.svg" width="36" alt=""> | **Settings** | Pick a wallpaper, background color, accent color, and icon size. Select **Apply** to save your desktop preferences. |

## Desktop controls

Once the startup sequence finishes, open an app from **Start** or double-click its desktop icon. On a touchscreen, tap the icon once. With the keyboard, focus the icon and press <kbd>Enter</kbd> or <kbd>Space</kbd>.

| Action | Control |
| :--- | :--- |
| Move a window | Drag its title bar. |
| Maximize or restore | Double-click the title bar. |
| Switch windows | Select an app on the taskbar. |
| Minimize a window | Select the active window’s taskbar button. Select it again to restore the window. |
| Restart or shut down | Open **Start → Shut down**, choose an action, and select **OK**. After shutdown, select **Power On** to start again. |

## Keyboard shortcuts

| App | Shortcut | Action |
| :--- | :--- | :--- |
| Notepad | <kbd>Ctrl</kbd> + <kbd>N</kbd> | Start a new note and clear the current text after confirmation. |
| Notepad | <kbd>Ctrl</kbd> + <kbd>S</kbd> | Save the note in your browser. |
| Notepad | <kbd>Ctrl</kbd> + <kbd>A</kbd> | Select all text. |
| Calculator | <kbd>Enter</kbd> / <kbd>Esc</kbd> | Calculate / clear the calculation. |
| Calculator | <kbd>Backspace</kbd> / <kbd>Delete</kbd> | Remove the last digit / clear the current entry. |
| Paint | <kbd>B</kbd> / <kbd>E</kbd> | Switch to the brush / eraser. |
| Paint | <kbd>Ctrl</kbd> + <kbd>Z</kbd> / <kbd>Ctrl</kbd> + <kbd>Y</kbd> | Undo / redo. |
| Paint | <kbd>Ctrl</kbd> + <kbd>S</kbd> | Download the drawing as a PNG. |

## Saved data

WebRetro keeps one Notepad document and your desktop preferences in browser local storage. Use the same browser profile and site address to reopen them. The GitHub Pages site and your local copy each have their own storage.

To restore the original appearance, open **Settings** and select **Defaults → Apply**.

> [!WARNING]
> **Factory Reset** deletes your saved note and settings after confirmation. Download your note first if you want to keep a copy.

## Run locally

WebRetro uses HTML, CSS, and vanilla JavaScript. You can open [index.html](index.html) directly in a modern browser or serve the project locally with Python 3.

1. Open a terminal in the project root.
2. Start the server.

   ```sh
   python -m http.server 8000 --bind 127.0.0.1
   ```

3. Visit [http://127.0.0.1:8000/](http://127.0.0.1:8000/).

Press <kbd>Ctrl</kbd> + <kbd>C</kbd> in the terminal to stop the server.

## Project structure

| Path | Purpose |
| :--- | :--- |
| [`index.html`](index.html) | Desktop, Start menu, taskbar, and power screens |
| [`css/style.css`](css/style.css) | Desktop, window, and app styles |
| [`js/main.js`](js/main.js) | App shortcuts, Start menu, and clock |
| [`js/system.js`](js/system.js) | Startup, shutdown, and restart |
| [`js/window-manager.js`](js/window-manager.js) | Window movement, focus, and taskbar buttons |
| [`js/apps/`](js/apps/) | The four desktop applications |
| [`assets/icons/`](assets/icons/) | SVG icons for the desktop and Start menu |
