import { App, Modal, Setting } from "obsidian";
import type { Editor } from "obsidian";
import type LinearCalendarPlugin from "../main";

export class CreateTaskModal extends Modal {
  private title = "";
  private startDate = "";
  private startTime = "--:--";
  private dueDate = "";
  private dueTime = "--:--";
  private color = "#4f46e5";

  constructor(
    app: App,
    private editor: Editor,
    private plugin: LinearCalendarPlugin,
  ) {
    super(app);
  }

  onOpen(): void {
    const { contentEl } = this;

    contentEl.createEl("h2", { text: "New task" });

    new Setting(contentEl)
      .setName("Title")
      .addText((t) =>
        t.setPlaceholder("Task description").onChange((v) => (this.title = v)),
      );

    new Setting(contentEl)
      .setName("START")
      .setDesc("Optional start date")
      .addText((t) => {
        t.inputEl.type = "date";
        t.onChange((v) => (this.startDate = v));
      })
      .addText((t) => {
        t.inputEl.type = "time";
        t.setValue("--:--");
        t.onChange((v) => (this.startTime = v));
      });

    new Setting(contentEl)
      .setName("DUE")
      .setDesc("Optional due date")
      .addText((t) => {
        t.inputEl.type = "date";
        t.onChange((v) => (this.dueDate = v));
      })
      .addText((t) => {
        t.inputEl.type = "time";
        t.setValue("--:--");
        t.onChange((v) => (this.dueTime = v));
      });

    new Setting(contentEl)
      .setName("Color")
      .addText((t) => {
        t.inputEl.type = "color";
        t.setValue(this.color);
        t.onChange((v) => (this.color = v));
      });

    new Setting(contentEl).addButton((b) =>
      b.setButtonText("Create").setCta().onClick(() => this.submit()),
    );
  }

  onClose(): void {
    this.contentEl.empty();
  }

  private submit(): void {
    const title = this.title.trim();
    if (!title) return;

    const parts = [`- [ ] ${title}`];

    if (this.startDate) {
      const time = this.startTime !== "--:--" ? ` ${this.startTime}` : "";
      parts.push(`🛫 ${this.startDate}${time}`);
    }

    if (this.dueDate) {
      const time = this.dueTime !== "--:--" ? ` ${this.dueTime}` : "";
      parts.push(`📅 ${this.dueDate}${time}`);
    }

    if (this.color !== "#4f46e5") {
      parts.push(`\`${this.color}\``);
    }

    parts.push(this.plugin.settings.taskTag);

    const taskLine = parts.join(" ");
    this.insertAtTargetLine(taskLine);
    this.close();
  }

  private insertAtTargetLine(taskLine: string): void {
    const cursor = this.editor.getCursor();
    const lineCount = this.editor.lineCount();
    let targetLine = cursor.line;

    if (this.editor.getLine(targetLine).trim() !== "") {
      while (targetLine < lineCount) {
        if (this.editor.getLine(targetLine).trim() === "") break;
        targetLine++;
      }
    }

    if (targetLine >= lineCount) {
      const lastIdx = lineCount - 1;
      const lastContent = this.editor.getLine(lastIdx);
      this.editor.replaceRange("\n" + taskLine, {
        line: lastIdx,
        ch: lastContent.length,
      });
      this.editor.setCursor({ line: lastIdx + 1, ch: taskLine.length });
    } else {
      this.editor.setLine(targetLine, taskLine);
      this.editor.setCursor({ line: targetLine, ch: taskLine.length });
    }
  }
}
