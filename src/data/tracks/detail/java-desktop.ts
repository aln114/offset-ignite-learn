import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const javaDesktopLessons: Lesson[] = [
  {
    slug: "windows-and-drawing",
    title: "A window and drawing in it",
    summary: "Open a window with Swing, draw shapes, text and pictures, and learn the one rule about threads.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Swing is part of every Java installation, so you can make windows without a download. Business programs still use it, and it teaches how all user interfaces work."),
      heading("A short history"),
      text("AWT came first and used the buttons of the operating system. Swing draws its own parts, so they look the same everywhere. JavaFX came later and is a separate download today. Applets, small programs inside a web page, are gone: browsers no longer run them."),
      heading("The first window"),
      code("Hello window", `
import javax.swing.*;
import java.awt.*;

public class Hello {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame frame = new JFrame("Hello");
            frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            frame.add(new Drawing());
            frame.pack();
            frame.setLocationRelativeTo(null);
            frame.setVisible(true);
        });
    }
}`),
      text("All work with the interface happens on one thread, the event dispatch thread. `invokeLater` puts your code there. `pack` makes the window as large as its content wants. Without `EXIT_ON_CLOSE`, the program goes on after the window is closed."),
      heading("Drawing"),
      code("A component that paints itself", `
class Drawing extends JComponent {
    @Override public Dimension getPreferredSize() { return new Dimension(300, 200); }

    @Override protected void paintComponent(Graphics g) {
        Graphics2D g2 = (Graphics2D) g.create();
        g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g2.setPaint(new Color(36, 80, 200));
        g2.fill(new java.awt.geom.Ellipse2D.Double(20, 20, 120, 80));
        g2.setPaint(Color.BLACK);
        g2.draw(new java.awt.geom.Line2D.Double(20, 150, 280, 150));
        g2.setFont(new Font("SansSerif", Font.BOLD, 18));
        g2.drawString("Hello", 170, 65);
        g2.dispose();
    }
}`),
      text("The point 0, 0 is at the top left, and y grows downwards. Never call `paintComponent` yourself. Call `repaint()`, and the system calls it when it is time. It may be called at any moment, so only draw there and do not change data."),
      heading("Text in the right place"),
      text("`drawString` takes the baseline, the line on which letters stand. Ask for the size: `FontMetrics m = g2.getFontMetrics();` gives `m.stringWidth(text)`, `m.getAscent()` above the line and `m.getDescent()` below."),
      heading("Pictures"),
      text("`Image img = new ImageIcon(\"cat.png\").getImage();` loads a picture, and `g2.drawImage(img, x, y, null)` draws it. Read pictures inside the JAR with `getResource`."),
    ],
    check: {
      question: "Your drawing should change after a click. What do you call?",
      options: ["`paintComponent(g)`", "`repaint()`", "`pack()`", "`setVisible(true)`"],
      answer: 1,
      why: "`repaint` asks the system to paint at the next chance, on the right thread.",
    },
  },
  {
    slug: "events-and-actions",
    title: "Clicks, keys and actions",
    summary: "A program with windows waits for events. Connect clicks, keys and the mouse to your code.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A console program asks one question after another. A program with a window waits, and the user decides what happens next."),
      heading("Source, event, listener"),
      text("A button is a source. When it is pressed, it makes an event object and hands it to all listeners."),
      code("Three buttons, one method", `
JPanel panel = new JPanel();
void addColour(String name, Color colour) {
    JButton b = new JButton(name);
    b.addActionListener(event -> panel.setBackground(colour));
    panel.add(b);
}`),
      text("A lambda works because `ActionListener` has one method. `WindowListener` has seven. For such cases there are adapter classes with empty methods, and you override only what you need:"),
      code("Ask before closing", `
frame.setDefaultCloseOperation(JFrame.DO_NOTHING_ON_CLOSE);
frame.addWindowListener(new WindowAdapter() {
    @Override public void windowClosing(WindowEvent e) {
        int answer = JOptionPane.showConfirmDialog(frame, "Really quit?");
        if (answer == JOptionPane.YES_OPTION) System.exit(0);
    }
});`),
      heading("The mouse"),
      text("A `MouseAdapter` has `mousePressed`, `mouseReleased`, `mouseClicked`, `mouseEntered`, `mouseMoved` and `mouseDragged`. Add it with `addMouseListener`, and for moving and dragging also with `addMouseMotionListener`. `e.getPoint()` gives the place, `e.getClickCount()` tells a double click. `setCursor(Cursor.getPredefinedCursor(Cursor.CROSSHAIR_CURSOR))` changes the pointer."),
      heading("One action, many ways"),
      text("The same command often sits in a menu, on a button and on a key. Write it once as an `Action`."),
      code("An action with a key", `
Action save = new AbstractAction("Save") {
    @Override public void actionPerformed(ActionEvent e) { saveFile(); }
};
save.putValue(Action.SHORT_DESCRIPTION, "Save the file");
new JButton(save);
panel.getInputMap(JComponent.WHEN_ANCESTOR_OF_FOCUSED_COMPONENT).put(KeyStroke.getKeyStroke("ctrl S"), "save");
panel.getActionMap().put("save", save);`),
      text("`save.setEnabled(false)` switches it off everywhere at once. The input map leads from a key to a name, and the action map from the name to the action."),
      heading("The order of things"),
      text("Events wait in a queue and are handled one after another. While your listener works, the whole window stands still. So listeners must be quick."),
      note("The same pattern is known as Observer: the source does not know who listens."),
    ],
    check: {
      question: "Why use an `Action` and not three listeners?",
      options: ["It is faster", "Text, key, on and off are kept in one place", "Listeners are forbidden in menus", "Buttons need it"],
      answer: 1,
      why: "Everything that uses the action changes together.",
    },
  },
  {
    slug: "layouts",
    title: "Putting parts in their place",
    summary: "Layout managers place the parts of a window so that it still looks right with other sizes, fonts and languages.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("If you give each button a fixed place, the window breaks when the text gets longer. A layout manager calculates the places anew each time."),
      heading("Four simple ones"),
      list(
        "`FlowLayout`: in a row, then the next row. This is the standard for `JPanel`.",
        "`BorderLayout`: north, south, east, west and centre. The centre takes the space that is left. This is the standard for `JFrame`.",
        "`GridLayout(rows, columns, gapX, gapY)`: a table in which all cells are equally large. Good for a calculator.",
        "`BoxLayout`: one row or column that respects the sizes. `Box.createVerticalGlue()` takes up free space.",
      ),
      heading("Panels in panels"),
      text("Most windows are built by nesting."),
      code("A form with buttons at the bottom", `
JPanel buttons = new JPanel(new FlowLayout(FlowLayout.RIGHT));
buttons.add(cancel);
buttons.add(ok);
JPanel form = new JPanel(new BorderLayout(8, 8));
form.setBorder(BorderFactory.createEmptyBorder(12, 12, 12, 12));
form.add(fields, BorderLayout.CENTER);
form.add(buttons, BorderLayout.SOUTH);`),
      text("Only one part fits into each region. Adding two buttons to `SOUTH` shows only the second, so use a panel."),
      heading("The grid bag"),
      text("`GridBagLayout` is a table whose rows and columns may differ, and whose parts may cover several cells."),
      code("Label and text field", `
fields.setLayout(new GridBagLayout());
GridBagConstraints c = new GridBagConstraints();
c.insets = new Insets(4, 4, 4, 4);
c.gridx = 0; c.gridy = 0; c.weightx = 0; c.anchor = GridBagConstraints.EAST;
fields.add(new JLabel("Name"), c);
c.gridx = 1; c.weightx = 1; c.fill = GridBagConstraints.HORIZONTAL;
fields.add(nameField, c);`),
      list(
        "`gridx`, `gridy`: the cell. `gridwidth`, `gridheight`: how many cells.",
        "`weightx`, `weighty`: who gets extra space. With 0 everywhere, all sits in the middle.",
        "`fill`: whether the part grows inside its cell. `anchor`: where it sits if it does not.",
      ),
      text("Draw the form on paper first, with a table over it. Then read off the numbers."),
      text("`GroupLayout` is made for tools that let you draw a form. You can write your own manager with `LayoutManager`: it calculates the wished size and sets the bounds of each part."),
      heading("When something changes"),
      text("After you add or remove a part in an open window, call `revalidate()` and then `repaint()`."),
    ],
    check: {
      question: "You add two buttons to the south of a `BorderLayout`. What do you see?",
      options: ["Both, side by side", "Both, on top of each other", "Only the second one", "An exception"],
      answer: 2,
      why: "Each region holds one part. Put both in a panel first.",
    },
  },
  {
    slug: "fields-choices-and-lists",
    title: "Text fields, choices and lists",
    summary: "The parts that take input: text, passwords, boxes, buttons, sliders, tables and trees, and the model behind them.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Every Swing part has two sides: a model that holds the data, and a view that shows it."),
      heading("Model, view, controller"),
      text("A `JTextField` keeps its text in a `Document`. A `JList` reads from a `ListModel`. You change the model, and the view follows. The third side, the controller, reacts to the user. In Swing, view and controller are joined in one class."),
      heading("Text"),
      code("One line, a password, many lines", `
JTextField name = new JTextField(20);           // about 20 letters wide
JPasswordField secret = new JPasswordField(20);
JTextArea notes = new JTextArea(5, 30);
notes.setLineWrap(true);
notes.setWrapStyleWord(true);
form.add(new JScrollPane(notes));               // scroll bars when needed`),
      text("`secret.getPassword()` returns a `char[]` and not a `String`, so that you can overwrite it after use. To react to every change, add a `DocumentListener` to `name.getDocument()`. `JFormattedTextField` accepts only a certain form, such as a number or a date."),
      text("A `JLabel` names a field. Connect them with `label.setLabelFor(name)`, which also helps people who use a screen reader."),
      heading("Choices"),
      list(
        "`JCheckBox`: yes or no. Read it with `isSelected()`.",
        "`JRadioButton`: one of a few. Put them in a `ButtonGroup`, or all can be chosen. The group does not place them, so add each to a panel too.",
        "`JComboBox<String>`: one of many. `setEditable(true)` allows own text.",
        "`JSlider(min, max, start)`: a value by dragging. `setMajorTickSpacing`, `setPaintTicks` and `setPaintLabels` draw the scale. A `ChangeListener` reports each move, and `getValueIsAdjusting()` says whether the user is still dragging.",
        "`JSpinner`: a value with two small arrows.",
      ),
      text("A frame with a title shows what belongs together: `panel.setBorder(BorderFactory.createTitledBorder(\"Size\"))`."),
      heading("Lists, tables, trees"),
      text("`JTable` shows an `AbstractTableModel`. You write three methods:"),
      code("A table model", `
class BookTable extends AbstractTableModel {
    final List<Book> books = new ArrayList<>();
    public int getRowCount() { return books.size(); }
    public int getColumnCount() { return 2; }
    public Object getValueAt(int row, int col) { return col == 0 ? books.get(row).title() : books.get(row).year(); }
    @Override public String getColumnName(int col) { return col == 0 ? "Title" : "Year"; }
    void add(Book b) { books.add(b); fireTableRowsInserted(books.size() - 1, books.size() - 1); }
}`),
      text("`fireTable...` tells the view about the change. `JTree` shows branches with a `TreeModel`. A renderer decides how a cell looks."),
    ],
    check: {
      question: "Three radio buttons can all be chosen at once. What is missing?",
      options: ["A panel", "A listener", "A `ButtonGroup`", "A border"],
      answer: 2,
      why: "The group switches off the others when one is chosen.",
    },
  },
  {
    slug: "menus-toolbars-and-dialogs",
    title: "Menus, tool bars and dialogs",
    summary: "Give a program menus with keys, a tool bar, hints, questions to the user and a window to choose files.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("These parts make a window feel like a real program."),
      heading("Menus"),
      code("A menu bar", `
JMenuBar bar = new JMenuBar();
JMenu file = new JMenu("File");
file.setMnemonic('F');                      // Alt+F opens it
JMenuItem open = new JMenuItem("Open...");
open.setAccelerator(KeyStroke.getKeyStroke("ctrl O"));
open.addActionListener(e -> openFile());
file.add(open);
file.addSeparator();
file.add(new JCheckBoxMenuItem("Read only"));
bar.add(file);
frame.setJMenuBar(bar);`),
      text("A mnemonic is the underlined letter of an open menu. An accelerator works at any time without opening the menu. Adding a `JMenu` to a `JMenu` gives a submenu. Three dots after a name tell the user that a dialog follows."),
      text("Grey out what makes no sense now with `setEnabled(false)`. A `MenuListener` can check this just before the menu opens."),
      text("A menu at the mouse pointer: `component.setComponentPopupMenu(popup)`. The right button opens it on all systems."),
      heading("Tool bar and hints"),
      text("`JToolBar` holds buttons, usually made from actions, and can be dragged to another side. `button.setToolTipText(\"Save the file\")` shows a hint when the pointer rests. Pictures without words need such a hint."),
      heading("Quick dialogs"),
      code("Four ready-made dialogs", `
JOptionPane.showMessageDialog(frame, "Saved.");
int yes = JOptionPane.showConfirmDialog(frame, "Delete it?", "Question", JOptionPane.YES_NO_OPTION);
String name = JOptionPane.showInputDialog(frame, "Your name?");
int which = JOptionPane.showOptionDialog(frame, "Which one?", "Choice", JOptionPane.DEFAULT_OPTION,
        JOptionPane.QUESTION_MESSAGE, null, new String[] {"Small", "Large"}, "Small");`),
      text("The first argument is the window to which the dialog belongs. If the user closes the dialog, you get `CLOSED_OPTION` or `null`, so check for it."),
      heading("Your own dialog"),
      text("Extend `JDialog` and call `super(owner, \"Title\", true)`. `true` makes it modal: the rest of the program is blocked until it is closed, and `setVisible(true)` returns only then. Put the data in with a method before you show it, and read it out afterwards. Keep a flag that says whether the user pressed OK. `getRootPane().setDefaultButton(ok)` lets Enter press OK."),
      heading("Choosing files"),
      code("Open a picture", `
JFileChooser chooser = new JFileChooser();
chooser.setFileFilter(new FileNameExtensionFilter("Pictures", "png", "jpg"));
if (chooser.showOpenDialog(frame) == JFileChooser.APPROVE_OPTION) {
    load(chooser.getSelectedFile().toPath());
}`),
      text("`showSaveDialog` works the same way. It does not ask before replacing a file, so ask yourself. `setMultiSelectionEnabled(true)` allows several files, and `setAccessory` adds a preview."),
    ],
    check: {
      question: "What is the difference between a mnemonic and an accelerator?",
      options: ["None", "The first works in an open menu, the second at any time", "The first is only for Windows", "The second needs the mouse"],
      answer: 1,
      why: "Use accelerators for frequent commands and mnemonics for reaching everything by keyboard.",
    },
  },
  {
    slug: "long-work-settings-and-shipping",
    title: "Long work, settings and shipping",
    summary: "Keep a window alive during long work, remember settings, and hand your program to people without Java.",
    level: "advanced",
    minutes: 10,
    body: [
      text("The last steps make the difference between a trial and a program that people like to use."),
      heading("SwingWorker"),
      code("Load in the background, show progress", `
class Load extends SwingWorker<List<Book>, Integer> {
    @Override protected List<Book> doInBackground() throws Exception {
        List<Book> result = new ArrayList<>();
        for (int i = 0; i < files.size() && !isCancelled(); i++) {
            result.add(read(files.get(i)));
            publish((i + 1) * 100 / files.size());
        }
        return result;
    }
    @Override protected void process(List<Integer> values) {
        progressBar.setValue(values.get(values.size() - 1));
    }
    @Override protected void done() {
        try { if (!isCancelled()) table.show(get()); }
        catch (Exception e) { showProblem(e); }
    }
}`),
      text("`doInBackground` runs on another thread and must not touch the window. `process` and `done` run on the event dispatch thread. `publish` may collect several values before `process` is called. Start it with `execute()` and stop it with `cancel(true)`."),
      text("Two rules cover everything: no slow work on the event thread, and no Swing part touched from another thread."),
      heading("Settings"),
      text("`Preferences` stores small settings in the place that the system intends: the registry on Windows, a file elsewhere."),
      code("Remember the window", `
Preferences prefs = Preferences.userNodeForPackage(Main.class);
frame.setBounds(prefs.getInt("x", 100), prefs.getInt("y", 100), prefs.getInt("w", 600), prefs.getInt("h", 400));
// before closing
prefs.putInt("w", frame.getWidth());`),
      text("Every read needs a value for the case that nothing is stored. `Properties` with a file works too, if people should edit the settings by hand."),
      heading("Look and languages"),
      text("`UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName())` before the first window makes it look like the system. Put texts in a `ResourceBundle`, with one file for each language."),
      heading("Hand it over"),
      code("A program with its own Java", `
jpackage --name Library --input build/libs --main-jar library.jar --main-class app.Main`),
      text("This makes an installer for the system on which you run it. The user does not need Java."),
      heading("Swing or JavaFX?"),
      text("JavaFX describes windows in files (FXML), styles them with CSS, and binds values to each other so that a label follows a number by itself. New desktop programs often use it, or a web interface. For small tools and for existing programs, Swing is fine."),
    ],
    check: {
      question: "Where may you change a `JLabel`?",
      options: ["In `doInBackground`", "In `process`, `done` or a listener", "In any thread", "Only in `main`"],
      answer: 1,
      why: "These run on the event dispatch thread. Swing parts are not made for several threads.",
    },
  },
];
