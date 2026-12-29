import type { Track } from "../types";
import { javaDesktopLessons } from "./detail/java-desktop";

export const javaDesktop: Track = {
  id: "java-desktop",
  title: "Java desktop windows",
  description: "Programs with windows, buttons, menus and drawings in plain Java, with Swing and without a browser.",
  lessons: javaDesktopLessons,
  questions: [
    { id: "java-desktop-1", question: "What is the event dispatch thread?", answer: ["One thread draws the window and runs all listeners. All Swing objects may be touched only from it.", "Start the window with `SwingUtilities.invokeLater`. Long work there freezes the program."], followUp: "How do you notice a violation?" },
    { id: "java-desktop-2", question: "How do you do long work without freezing the window?", answer: ["Use a `SwingWorker`: `doInBackground` runs in another thread, `process` and `done` in the event thread.", "Show progress, and offer a button that calls `cancel(true)`."], followUp: "Where do exceptions of the background work appear?" },
    { id: "java-desktop-3", question: "Why override `paintComponent` and not `paint`?", answer: ["`paint` also draws the border and the children. `paintComponent` is only for your own content.", "Call `super.paintComponent(g)` first, or old pixels remain. Ask for a new drawing with `repaint()`."], followUp: "Why must painting not change any data?" },
    { id: "java-desktop-4", question: "How do layout managers help?", answer: ["They calculate places and sizes, so the window works with other fonts, languages and screens.", "`BorderLayout` has five areas, `FlowLayout` a row, `GridLayout` equal cells, `GridBagLayout` flexible cells. Nest panels."], followUp: "When does a component keep its preferred size?" },
    { id: "java-desktop-5", question: "What does model-view-controller mean in Swing?", answer: ["A table or list has a model with the data. The view asks it and listens for changes.", "Change the model, and the view follows. Several views can share one model."], followUp: "What does a `TableModel` need?" },
    { id: "java-desktop-6", question: "What is an `Action`?", answer: ["One object for a command with name, icon, shortcut and state. A menu item, a button and a key can share it.", "Calling `setEnabled(false)` once greys out all of them."], followUp: "How do you bind a key to it?" },
    { id: "java-desktop-7", question: "What is the difference between a modal and a modeless dialog?", answer: ["A modal dialog blocks the other windows until it is closed. A modeless one lets the user go on working.", "Use modal ones seldom, for decisions that cannot wait."], followUp: "How does a dialog return its result?" },
    { id: "java-desktop-8", question: "How do you give a desktop program to users without Java?", answer: ["`jpackage` makes an installer that contains a small Java runtime from `jlink`.", "Build it on each target system, and sign it, or the system will warn the user."], followUp: "Where do you store the user's settings?" },
  ],
};
