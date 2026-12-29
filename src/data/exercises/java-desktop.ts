import type { ExerciseSet } from "../types";

export const javaDesktop: ExerciseSet = {
  "windows-and-drawing": [
    {
      task: "Draw a red square of 50 pixels in the middle of the component, whatever its size.",
      answer: "Calculate from `getWidth()` and `getHeight()` at each painting.",
      code: `
int x = (getWidth() - 50) / 2, y = (getHeight() - 50) / 2;
g2.setPaint(Color.RED);
g2.fillRect(x, y, 50, 50);`,
    },
    {
      task: "Centre the word \"Java\" horizontally.",
      answer: "`int x = (getWidth() - g2.getFontMetrics().stringWidth(\"Java\")) / 2;`.",
    },
  ],
  "events-and-actions": [
    {
      task: "Write a component that puts a small circle at every place you click.",
      answer: "Remember the points in a list and draw all of them.",
      code: `
List<Point> points = new ArrayList<>();
{ addMouseListener(new MouseAdapter() {
      @Override public void mousePressed(MouseEvent e) { points.add(e.getPoint()); repaint(); }
  }); }
@Override protected void paintComponent(Graphics g) {
    for (Point p : points) g.fillOval(p.x - 4, p.y - 4, 8, 8);
}`,
    },
    {
      task: "A click starts a download of ten seconds, and the window freezes. Explain.",
      answer: "The download runs on the event dispatch thread, so no other event is handled, not even painting. Move it to a `SwingWorker`.",
    },
  ],
  "layouts": [
    {
      task: "Which layout fits a chess board, and which a program with a tool bar, a big text and a status line?",
      answer: "`GridLayout(8, 8)` for the board. `BorderLayout` for the program: tool bar north, text in the centre, status line south.",
    },
    {
      task: "In a grid bag form, the text fields stay tiny when the window grows. What is missing?",
      answer: "`weightx = 1` for the column of the fields and `fill = HORIZONTAL`.",
    },
  ],
  "fields-choices-and-lists": [
    {
      task: "Show the length of a text field live in a label.",
      answer: "Listen to the document. All three methods do the same.",
      code: `
name.getDocument().addDocumentListener(new DocumentListener() {
    void show() { label.setText(name.getText().length() + " letters"); }
    public void insertUpdate(DocumentEvent e) { show(); }
    public void removeUpdate(DocumentEvent e) { show(); }
    public void changedUpdate(DocumentEvent e) { show(); }
});`,
    },
    {
      task: "Which part fits: country out of 200, newsletter yes or no, volume, one of three sizes?",
      answer: "Combo box, check box, slider, radio buttons.",
    },
  ],
  "menus-toolbars-and-dialogs": [
    {
      task: "Ask before an existing file is replaced.",
      answer: "Check with `Files.exists`, then ask.",
      code: `
if (Files.exists(path) && JOptionPane.showConfirmDialog(frame, "Replace " + path.getFileName() + "?",
        "Save", JOptionPane.YES_NO_OPTION) != JOptionPane.YES_OPTION) return;`,
    },
    {
      task: "Modal or not: a search window that stays open while you work on the text?",
      answer: "Not modal, because the user goes back and forth between both.",
    },
  ],
  "long-work-settings-and-shipping": [
    {
      task: "Why does this freeze: a listener calls `worker.execute()` and then `worker.get()`?",
      answer: "`get()` waits until the work is finished, and it waits on the event thread. Read the result in `done()`.",
    },
    {
      task: "Remember the last folder a user opened.",
      answer: "`prefs.put(\"folder\", file.getParent());` after choosing, and `new JFileChooser(prefs.get(\"folder\", null))` the next time.",
    },
  ],
};
