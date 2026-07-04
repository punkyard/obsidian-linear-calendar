import { Plugin, TFile, WorkspaceLeaf } from "obsidian";
import { DEFAULT_SETTINGS, LinearCalendarSettingTab } from "./settings";
import type { LinearCalendarSettings } from "./types";
import { LinearCalendarYearView, VIEW_TYPE_LINEAR_CALENDAR } from "./ui/year-view";
import { CreateTaskModal } from "./ui/create-task-modal";
import { LindarSuggest } from "./ui/lindar-suggest";

export default class LinearCalendarPlugin extends Plugin {
	settings!: LinearCalendarSettings;
	private taskRefreshTimer: number | null = null;

	async onload(): Promise<void> {
		await this.loadSettings();

		this.registerView(VIEW_TYPE_LINEAR_CALENDAR, (leaf) => new LinearCalendarYearView(leaf, this));

		this.addRibbonIcon("calendar", "Lindar", () => {
			void this.activateView();
		});

		this.addCommand({
			id: "open-linear-view",
			name: "Open",
			callback: () => {
				void this.activateView();
			},
		});

		this.addCommand({
			id: "create-task",
			name: "Create task at cursor",
			editorCallback: (editor) => {
				new CreateTaskModal(this.app, editor, this).open();
			},
		});

		this.registerEditorSuggest(new LindarSuggest(this.app, this));

		this.addSettingTab(new LinearCalendarSettingTab(this.app, this));

		this.registerEvent(
			this.app.vault.on("modify", (file) => {
				if (file instanceof TFile && file.extension === "md") {
					this.scheduleTaskRefresh();
				}
			})
		);
		this.registerEvent(
			this.app.vault.on("create", (file) => {
				if (file instanceof TFile && file.extension === "md") {
					this.scheduleTaskRefresh();
				}
			})
		);
		this.registerEvent(
			this.app.vault.on("delete", (file) => {
				if (file instanceof TFile && file.extension === "md") {
					this.scheduleTaskRefresh();
				}
			})
		);
	}

	onunload(): void {}

	private scheduleTaskRefresh(): void {
		if (this.taskRefreshTimer !== null) {
			window.clearTimeout(this.taskRefreshTimer);
		}
		this.taskRefreshTimer = window.setTimeout(() => {
			this.taskRefreshTimer = null;
			this.refreshCalendar();
		}, 2000);
	}

	async activateView(): Promise<void> {
		const { workspace } = this.app;

		let leaf: WorkspaceLeaf | null = workspace.getLeavesOfType(VIEW_TYPE_LINEAR_CALENDAR)[0] ?? null;

		if (!leaf) {
			leaf = workspace.getLeaf(false);
			await leaf.setViewState({ type: VIEW_TYPE_LINEAR_CALENDAR, active: true });
		}

		if (leaf) {
			void workspace.revealLeaf(leaf);
		}
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) as Partial<LinearCalendarSettings>);
		// migration: ensure every category has `enabled` field
		this.settings.categories = this.settings.categories.map((c) => ({
			...c,
			enabled: c.enabled ?? true,
		}));
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	refreshCalendar(): void {
		this.app.workspace.getLeavesOfType(VIEW_TYPE_LINEAR_CALENDAR).forEach((leaf) => {
			if (leaf.view instanceof LinearCalendarYearView) {
				leaf.view.refresh();
			}
		});
	}
}
