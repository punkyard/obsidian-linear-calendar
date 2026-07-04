import {
  App,
  Editor,
  EditorPosition,
  EditorSuggest,
  EditorSuggestContext,
  TFile,
} from "obsidian";
import type LinearCalendarPlugin from "../main";
import { CreateTaskModal } from "./create-task-modal";

export class LindarSuggest extends EditorSuggest<string> {
  private activeEditor: Editor | null = null;

  constructor(
    app: App,
    private plugin: LinearCalendarPlugin,
  ) {
    super(app);
  }

  onTrigger(
    cursor: EditorPosition,
    editor: Editor,
    _file: TFile,
  ): { start: EditorPosition; end: EditorPosition; query: string } | null {
    this.activeEditor = editor;
    const line = editor.getLine(cursor.line);
    const upToCursor = line.slice(0, cursor.ch);
    const match = upToCursor.match(/^(\s*)\/$/);
    if (!match) return null;

    return {
      start: { line: cursor.line, ch: match[1]!.length },
      end: cursor,
      query: "",
    };
  }

  getSuggestions(_context: EditorSuggestContext): string[] {
    return ["Lindar: Create task"];
  }

  renderSuggestion(suggestion: string, el: HTMLElement): void {
    el.setText(suggestion);
  }

  selectSuggestion(
    _suggestion: string,
    _event: KeyboardEvent | MouseEvent,
  ): void {
    const { start, end } = this.context!;
    this.activeEditor!.replaceRange("", start, end);
    new CreateTaskModal(this.app, this.activeEditor!, this.plugin).open();
  }
}
