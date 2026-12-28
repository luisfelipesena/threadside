# Changelog

## 0.6.2

- Threadside checks the server's own npm registry for new builds on the same channel. Older servers still use GitHub releases.
- **Update T3 Code** checks again before it offers to restart. It uses the update method the server supports and cancels if you switch servers.
- New Threadside versions go to Open VSX after the build, tests and T3 Code Nightly compatibility check pass.

## 0.6.1

- A shortcut T3 Code does not use now reaches the editor from inside the chat, so your `keybindings.json` applies there as everywhere else: any command, its `when` clause, and in Remote-SSH windows too (for example ⇧⌘I bound to `workbench.action.toggleMaximizedAuxiliaryBar`). Before, only `threadside.chatShortcuts` and, in local windows only, rules for `threadside.*` commands did; that keybindings.json reader is gone. T3 Code's own shortcuts, text editing keys and ⌥ alone stay in the chat.

## 0.6.0

- Removed **Follow thread** (AI Trace) and `threadside.aiTraceAvailable`. The bar above the chat now holds only the Shift drop hint.
- Removed Threadside's own thread notifications (`threadside.notifications`) and the bridge that showed T3 Code's system notifications as editor notifications. Alerts are T3 Code's own in-app toasts, turned on once per chat; a "Thread notifications" value Threadside had forced on goes back to off, since a webview cannot show system notifications.

## 0.5.4

- Removed the chat's unused drag-type report. A drag from the editor still needs Shift: the editor blocks every extension view during its own drags until Shift is held, so no extension can show a drop style before that. Files from Finder are not blocked.

## 0.5.3

- A Shift-drag from the editor outlines the message box again, as before 0.4.4 and as Cline does, now following the box's rounded corners. The 0.4.4 overlay and the 0.5.2 stand-in for T3 Code's own frame are gone: neither showed reliably in a real editor drag, and the stand-in leaned on T3 Code internals. Files from Finder keep T3 Code's own frame, which needs no Shift.

## 0.5.2

- A Shift-drag from the editor shows T3 Code's own "Drop files to attach" frame, the one a file from Finder gets, instead of a separate overlay that did not match the chat. T3 Code draws that frame for file drags only, so Threadside hands it a stand-in; a T3 Code build that draws nothing gets the same frame from T3 Code's own classes.

## 0.5.1

- A window opens the chat the way you left it. Full screen is no longer forced on every new window (`threadside.startFullScreen` is gone): the editor restores the full-screen chat for a workspace closed or reloaded that way, and the docked chat otherwise.
- ⌘I (or whatever opens the chat) leaves the cursor in the message box. The composer was focused only if it had already mounted and before the editor focused the view; it now waits for both.
- Shortcuts follow your keybindings. Rules for `threadside.*` commands in keybindings.json also work while the chat has focus, picked up as soon as the file changes, so rebinding the chat's toggle needs no second setting. `threadside.chatShortcuts` still holds the defaults and any editor command you add.

## 0.5.0

- **Run T3 Code in the background**, opt-in, on macOS and Linux (Remote-SSH hosts included). The "T3 Code is not connected" page, **Connect…** and the command palette offer it: Threadside runs `t3 service install`, so the server starts at login and restarts if it stops, and the chat works without the desktop app. It explains first that the desktop app does not open while the service runs, refuses while the app or a terminal already runs a server on the same data, and **T3: Stop Running T3 Code in the Background** undoes it.

## 0.4.4

- Dropping files into the chat says how. The editor lets files into the chat only while Shift is held, and its own "hold Shift" hint shows only over editor groups, so a full-screen or docked chat never showed it. The bar above the chat now reads "⇧ Hold Shift to drop files" while it has nothing else to say, and a Shift-drag covers the chat with "Drop to add to your message" instead of a thin outline around the composer.

## 0.4.3

- With `t3 service` installed, Threadside issues its session with the service's own `t3` (the version the server runs). The desktop app's copy in `~/.t3/bin` stops updating once the app is no longer opened.

## 0.4.2

- ⌥⌘E toggles full screen from inside the chat too. On macOS ⌥ turns the E into a dead key, so the chat saw `mod+alt+dead` and let T3 Code have it; it only worked from the editor or the chat's header. Shortcuts held with ⌥ now name the physical key, as the editor does.
- A new window opens its chat full screen in the Secondary Side Bar, with the composer focused (`threadside.startFullScreen`, on by default; VS Code only, since Cursor has no full-screen command for that bar). ⌥⌘E goes back to the code.

## 0.4.1

- Reconnect when the T3 Code server comes back. When no server was running at the moment Threadside looked (the desktop app was closed or restarting, or `t3 service` was restarting it), Threadside stopped trying until the window was reloaded. It now checks for a local server every 2 s and connects as soon as one starts.
- README: run the server without the desktop app with `t3 service install`.

## 0.3.21

- A new window opens its chat in that window's project in Remote-SSH too. The chat reports ready before T3 Code has mounted, and through an SSH tunnel the composer could take more than the 5 s Threadside waited for it, so the new thread was never started and T3 Code's start page stayed on its first project. It now waits up to 30 s for the composer and 15 s for the project in the picker, logs which project it starts the draft in, and logs when either wait runs out.

## 0.3.20

- Media converts only where the editor needs it. The chat reports whether the editor decodes AAC: Cursor does, so its videos play as T3 Code sends them, with no ffmpeg; VS Code does not, so its MP4 and M4A media are converted. MOV files (usually HEVC from an iPhone) are converted in both.
- When media needs converting and the machine has no ffmpeg, the editor says so once, with the install command for that system (`brew install ffmpeg`, `winget install ffmpeg` or the distribution's package) and a button that copies it. ffmpeg is also found on Windows now.

## 0.3.19

- ⌘N in the chat is T3 Code's own again: it opens the project picker with the cursor in its search, so typing filters the projects and ⌘1-⌘9 pick one, as in T3 Code's app. Threadside no longer takes ⌘N in the chat to start a thread in the current project; ⌘' and the New Thread button still do. Before, the picker that Threadside opened left the keyboard outside its search, so ⌘1-⌘9 did nothing until you clicked it.

## 0.3.18

- ⌘1 to ⌘9, the arrows and Enter work in T3 Code's project picker when Threadside opens it (the New Thread button, ⌘N from the code, a new chat). The picker opened in the chat while the keyboard stayed with the editor, so ⌘1 and ⌘2 switched editor groups instead of picking a project. The chat now takes the keyboard whenever Threadside runs one of T3 Code's shortcuts in it.

## 0.3.17

- Videos and audio in the chat play with sound in VS Code. Its media library has no AAC, HEVC, Opus or WebM decoders, so an ordinary MP4 showed a frozen player with no sound. Threadside converts such media once with `ffmpeg` on the machine that runs it, copying H.264 video as it is and turning the sound into MP3, and serves the copy with seeking. Without `ffmpeg` the log says so and the media stays as T3 Code sends it.
- A file link without a line (an image, a PDF) opens in the editor's own viewer for it. Before, the editor tried to open it as text and the click did nothing.
- A video or audio the chat cannot play is reported in the log with the player's error.

## 0.3.16

- A notification about the thread already on screen is not shown: while the chat showing that thread is visible in the focused window, T3 Code's notifications and Threadside's own stay quiet for it. In another window, with the chat hidden, on another thread, or with the editor in the background, it still shows.

## 0.3.15

- Notifications follow the project filter of T3 Code's thread list in each window. A window filtered to its own project (the default) only notifies about that project; pick several projects or All projects in the list and it notifies about those. This applies to T3 Code's Thread notifications and to Threadside's own. The log notes each T3 Code notification and whether it was shown.
- ⌘+ (or ⌘=) and ⌘- zoom the chat in and out, and ⌘0 resets it, like T3 Code's desktop app. The zoom scales text, spacing and icons together and is kept per chat.
- A new thread started from the editor picks its project in T3 Code's project list with Enter on the highlighted row, the way a person does, and lets go of the list as soon as you click or type in it.

## 0.3.14

- T3 Code's Thread notifications turn on in chats that already ran 0.3.13. T3 Code saves its default "off" along with its other settings, and in the editor that "off" was never a choice (the permission could not be granted before 0.3.13), so each chat turns notifications on once more. A choice made in Settings afterwards stays.

## 0.3.13

- T3 Code's **Thread notifications** work in the editor. A webview cannot ask for the browser's notification permission, so T3 Code saw it denied and the setting stayed Off. The chat now gets a notification permission that is always granted and hands each notification to the editor, which shows it with **Open thread**; that opens the chat it came from on the thread, through T3 Code's own click handling. Each chat starts with notifications on once, and a later choice in Settings stays. Every open chat reports the same event, so it is shown once. While T3 Code's notifications are on, Threadside's own (`threadside.notifications`) stay quiet.

## 0.3.12

- ⌘I is a toggle: a docked chat on screen hides wherever the focus is, and a hidden one opens on the composer. Before, ⌘I from the code focused a visible chat, and in VS Code the focus did not reach the chat, so the next ⌘I never hid it.

## 0.3.11

- ⌘L adds the file (or the selected lines) only when the composer does not already hold it; pressing it again just focuses the composer.
- ⌘I hides the docked chat in a Remote-SSH window again: the editor reports the view hidden across the connection, which can take longer than the 150 ms Threadside waited, so it took the hide for a miss and showed the bar again. It now waits up to a second, and the log names the command that hid the chat.

## 0.3.10

- The chat comes back on startup when Cursor switches the Secondary Side Bar to its own agent a few seconds after a window opens. Cursor still reports the chat's view as visible behind its agent, so the chat's tab is brought forward at fixed points of startup, with the focus returned to the code; a chat you hide stays hidden.
- ⌥⌘E in VS Code maximizes the Secondary Side Bar in place when the chat is docked there. Cursor has no such command for extension views (its own maximize brings its agent back), so there the thread still opens in a full editor tab.

## 0.3.9

- In the chat, Ctrl+Tab and Ctrl+Shift+Tab move to the next and previous thread, like T3 Code's own ⇧⌘] and ⇧⌘[ (and following any remapping of those in T3 Code's keybindings).

## 0.3.8

- A new window with no folder keeps Cursor's start page: the chat no longer opens there on its own (Cursor restores it with the layout, so it is hidden once). Windows with a folder still open the chat on its thread or a draft in the window's project.

## 0.3.7

- ⌘I hides the chat without opening Cursor's own chat. The chat docked in the Primary Side Bar (moved to the right) used to be hidden by toggling the Secondary Side Bar first, which showed Cursor's agent pane there; the bar that worked last time now goes first.
- A window on a repository T3 Code does not know yet adds it as a project (`threadside.createProjectForFolder`, on by default), so the chat starts there instead of in the last project T3 Code used.
- A docked chat restored on a thread from another project starts a draft in the window's project instead.
- The managed shortcut block unbinds Cursor's "Open Chat" (`composer.startComposerPrompt`) on ⌘I itself.

## 0.3.6

- T3 Code's Working section starts off in the chat, which has no room for it in a narrow docked list. Each chat keeps its own T3 Code settings; this is set once, so turning it back on in Settings stays.

## 0.3.5

- **T3: Update T3 Code** works from the editor. Sessions now include `environment:maintain`, the scope T3 Code requires for server updates; a local session without it is replaced on the next connect, and a paired one asks you to connect again.
- A new chat starts in the T3 project whose folder is the window's folder. A window on a folder that holds other projects (a `MetaCto` window with `MetaCto/nemo` open) stays in its own project instead of the open file's.
- The chat shows as soon as a window opens, while it connects, and again if Cursor's restore puts its agent pane back. Before, Cursor's pane stayed up until the connection finished.
- Thread search (⇧⌘H) keeps the most recent activity first while you type, across sections, instead of ranking by how well the title matches.

## 0.3.4

- ⌘, or ⌘. in the chat opens T3 Code's Settings, as ⌘, does in T3 Code's desktop app (its menu never sees the key inside the editor).
- A window that reopens brings back the thread its docked chat showed, never Settings or another page; those start over in the window's project.

## 0.3.3

- T3 Code updates from the editor, nightly included. Every 30 minutes Threadside compares the server's version with T3 Code's releases on the same channel; a newer build shows an up arrow in the status bar and one **Update** offer. **T3: Update T3 Code** updates the server with T3 Code's own update call (the desktop app installs and relaunches when it runs the server), warns when threads are working, and the chat reloads into the new UI once the server is back. `threadside.checkForUpdates` turns it off.
- ⌘W in the chat closes it, like any editor tab: an editor-tab chat closes, the docked chat hides. A terminal or the right panel open in T3 Code still closes first, as in T3 Code.
- A new chat starts in the right project. The project picker is answered only with the exact project of the file you are editing (or of the window's folder), after T3 Code's palette has settled; before, a fast palette could start the thread in the most recent project instead. A window with no T3 project keeps T3 Code's start page.
- A docked chat that held a draft starts over in the window's project when the window reopens; threads still come back as they were.
- The chat shows when a window starts, in place of the agent pane Cursor reopens on every start (Cursor has no setting for that pane). The code keeps the focus. `threadside.openChatOnStartup` turns it off.

## 0.3.2

- The chat sees the editor. Each message you send carries a chip with the file in focus, the cursor or selected lines, what is on screen, the other open files and the Problems the editor shows (errors first, with their source and code). Ask "what error is the editor showing?" and the agent knows. It is read when you press Enter, so it is never stale, and attached again in a thread only after it changes. An open `@` or `/` menu still takes Enter. `threadside.sendEditorContext` turns it off.

## 0.3.1

- Thread search (⇧⌘H) groups threads the way T3 Code does: Pinned, Active, Snoozed and Settled, each with a count. Settled threads carry a check icon and say "Settled".
- Each row has a Settle button (Unsettle on a settled thread) next to Open in New Tab. The list stays open and updates in place.
- ⌘T opens the highlighted thread in a new editor tab. Cursor hands the Enter key to extensions without its modifiers, so ⌘↵ cannot be told apart from ↵; the managed shortcut block puts ⌘T ahead of any other ⌘T while the list is open.

## 0.3.0

- The chat docks on the right, in the Secondary Side Bar next to Cursor's agent, and stays there. ⌘I shows or hides it; its title bar has New Thread, Search Threads and Open in Editor Tab. `threadside.chatLocation` still opens it as an editor tab instead.
- Several threads at once: Open Thread in Editor Tab, or a middle click on a thread in T3 Code's list, opens it as its own editor tab.
- T3 Code's thread list starts filtered to the projects open in the window.
- ⌘V pastes text and images into the chat; ⌘C, ⌘X, ⌘A and ⌘Z work there; copy buttons no longer fail with "Failed to copy".
- T3: Side Chat waits for the chat to take focus before typing `/btw`.
- Threadside now always runs where the code is (the remote side of an SSH window), so a remote window uses that machine's T3 Code server.
- A chat that is not connected shows Connect and Show Log instead of a blank page.
- New icon, legible at 16 px; editor tabs for a new thread read "New Thread".

## 0.2.1

- File links open the right file when the agent wrote a bare or partial path (`observability.py:10`): Threadside searches the thread's worktree, the open workspace and the project for it, opens a single match at its line and asks when several files match.
- The T3 icon is back in the activity bar as a launcher: clicking it opens the chat beside the code, focused on the composer, and its view holds quick actions (new thread, search, review, connect). No second thread list.

## 0.2.0

- One thread list: T3 Code's own. The activity-bar list is gone, and the narrow chat starts with T3 Code's sidebar closed (⌘B brings it back).
- The chat column stays locked, so opened and dropped files go to the code column instead of splitting it.
- ⌘L adds the current file when nothing is selected; Add to T3 Chat works on several Explorer files and on editor tabs; Shift-dragging files onto the chat adds them as chips.
- Shortcuts inside the chat run editor commands from `threadside.chatShortcuts` (⌘I, ⌘N, ⇧⌘H, ⌘⇧P, ⌘P…). ⌘N in the chat starts a thread in the same repository.
- Fixed: messages from the editor to the chat were dropped (Settings opened blank, ⌘N did nothing).
- A chat that does not load says why, with Reload and Show Log; page errors go to the log.
- T3 Code's sidebar state persists inside the editor; each window keeps its own stable chat origin.
- New drawn icon.

## 0.1.1

- Windows of one editor that connect at the same moment share one T3 Code session instead of leaving an extra one behind.

## 0.1.0

First release.

- T3 Code's own chat in editor tabs beside the code, any number at once, restored after reloads, in the editor's colors and fonts.
- Zero-setup connection to a T3 Code server on the same machine, including the remote side of Remote-SSH windows; pairing links for other machines. Sessions stay in the OS keychain.
- File links open in the editor at their line, resolved against the thread's worktree.
- Selection and files become native composer chips (⌘L, Explorer menu, Shift-drag).
- Review a thread's uncommitted work or whole branch in the editor's multi-file diff.
- Thread list in the activity bar (pinned, active, snoozed, settled) with settle, snooze, wake, pin, stop and open-worktree actions.
- Thread search, new thread in the current repository, side chat (`/btw`), full-screen chat, status bar with working and waiting counts, native notifications.
- Optional takeover of Cursor's chat shortcuts (⌘I, ⌘L, ⇧⌘H, ⌘') with one managed, removable block in keybindings.json.
- Daily contract check against the newest T3 Code nightly.
