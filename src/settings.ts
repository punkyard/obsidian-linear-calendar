import { App, ColorComponent, PluginSettingTab, Setting, setIcon } from "obsidian";
import LinearCalendarPlugin from "./main";
import { LinearCalendarSettings } from "./types";

let laneCapDebounceTimer: number | null = null;

export const DEFAULT_SETTINGS: LinearCalendarSettings = {
	eventsFolder: "Lindar",
	defaultColor: "#4f46e5",
	motto: "",
	maxVisibleEventLanes: 0,
	adaptMonthLanesToEvents: false,
	highlightWeekends: true,
	highlightWednesdays: true,
	taskTag: "#lindar",
	categories: [
		{ name: "appointment", color: "#4f46e5", enabled: true },
		{ name: "call", color: "#0891b2", enabled: true },
		{ name: "meal", color: "#65a30d", enabled: true },
		{ name: "meeting", color: "#ca8a04", enabled: true },
		{ name: "travel", color: "#ea580c", enabled: true },
		{ name: "deadline", color: "#dc2626", enabled: true },
		{ name: "task", color: "#7c3aed", enabled: true },
		{ name: "reminder", color: "#0d9488", enabled: true },
		{ name: "other", color: "#78716c", enabled: true },
	],
};

export class LinearCalendarSettingTab extends PluginSettingTab {
	plugin: LinearCalendarPlugin;

	constructor(app: App, plugin: LinearCalendarPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("Event notes folder")
			.setDesc("Folder used to store calendar event notes.")
			.addText((text) =>
				text
					.setPlaceholder("Example: yearly-events")
					.setValue(this.plugin.settings.eventsFolder)
					.onChange(async (value) => {
						this.plugin.settings.eventsFolder = value.trim() || DEFAULT_SETTINGS.eventsFolder;
						await this.plugin.saveSettings();
					})
			);

		let colorPicker: ColorComponent | null = null;
		new Setting(containerEl)
			.setName("Default event color")
			.setDesc("Used as the default color when creating events.")
			.addExtraButton((button) => {
				button
					.setIcon("reset")
					.setTooltip("Reset default event color")
					.onClick(async () => {
						this.plugin.settings.defaultColor = DEFAULT_SETTINGS.defaultColor;
						await this.plugin.saveSettings();
						colorPicker?.setValue(DEFAULT_SETTINGS.defaultColor);
						this.plugin.refreshCalendar();
					});
			})
			.addColorPicker((color) => {
				colorPicker = color;
				color.setValue(this.plugin.settings.defaultColor).onChange(async (value) => {
					this.plugin.settings.defaultColor = value;
					await this.plugin.saveSettings();
					this.plugin.refreshCalendar();
				});
			});

		new Setting(containerEl)
			.setName("Motto")
			.setDesc("Message shown in the year view.")
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.motto)
					.setValue(this.plugin.settings.motto)
					.onChange(async (value) => {
						this.plugin.settings.motto = value.trim();
						await this.plugin.saveSettings();
						this.plugin.refreshCalendar();
					})
			);

		new Setting(containerEl)
			.setName("Highlight Wednesdays")
			.setDesc("Show Wednesday highlight in the calendar.")
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.highlightWednesdays).onChange(async (value) => {
					this.plugin.settings.highlightWednesdays = value;
					await this.plugin.saveSettings();
					this.plugin.refreshCalendar();
				})
			);

		new Setting(containerEl)
			.setName("Highlight weekends")
			.setDesc("Show weekend highlight in the calendar.")
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.highlightWeekends).onChange(async (value) => {
					this.plugin.settings.highlightWeekends = value;
					await this.plugin.saveSettings();
					this.plugin.refreshCalendar();
				})
			);

		new Setting(containerEl)
			.setName("Task tag")
			.setDesc("Tag used to identify tasks for calendar display.")
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.taskTag)
					.setValue(this.plugin.settings.taskTag)
					.onChange(async (value) => {
						this.plugin.settings.taskTag = value.trim() || DEFAULT_SETTINGS.taskTag;
						await this.plugin.saveSettings();
						this.plugin.refreshCalendar();
					})
			);

		let lanesSetting: Setting;

		new Setting(containerEl)
			.setName("Expand months to fit events")
			.setDesc("When enabled, each month expands to show all event lanes. When disabled, 'Visible event lanes per month' applies.")
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.adaptMonthLanesToEvents).onChange((value) => {
					void this.updateAdaptMonthLanesToEvents(value);
					lanesSetting?.settingEl.toggle(!value);
				})
			);

		lanesSetting = new Setting(containerEl)
			.setName("Visible event lanes per month")
			.setDesc("Choose how many event lanes are displayed (may require scroll). Keep 0 to evenly display month rows.")
			.addText((text) => {
				text
					.setPlaceholder(String(DEFAULT_SETTINGS.maxVisibleEventLanes))
					.setValue(String(this.plugin.settings.maxVisibleEventLanes))
					.onChange((value) => {
						const trimmed = value.trim();
						if (trimmed.length > 0 && !/^\d+$/.test(trimmed)) return;

						const newValue = trimmed.length === 0
							? DEFAULT_SETTINGS.maxVisibleEventLanes
							: Number.parseInt(trimmed, 10);
						if (!Number.isFinite(newValue) || newValue < 0) return;

						if (laneCapDebounceTimer) {
								window.clearTimeout(laneCapDebounceTimer);
							}

							laneCapDebounceTimer = window.setTimeout(() => {
							void this.updateMaxVisibleEventLanes(newValue);
						}, 500);
					});
			});

		lanesSetting.settingEl.toggle(!this.plugin.settings.adaptMonthLanesToEvents);

		containerEl.createEl("hr");

		new Setting(containerEl).setName("Categories").setHeading();

		const renderCategories = () => {
			const existing = containerEl.querySelector(".linear-calendar-categories");
			if (existing) existing.remove();

			const wrapper = containerEl.createDiv("linear-calendar-categories");
			const cats = this.plugin.settings.categories;

			cats.forEach((category, index) => {
				const row = wrapper.createDiv("linear-calendar-category-row");
				if (!category.enabled) {
					row.addClass("linear-calendar-category-disabled");
				}

				// Left group: ↑ ↓ name input color
				const left = row.createDiv("linear-calendar-category-left");

				const upBtn = left.createEl("button");
				upBtn.className = "clickable-icon";
				setIcon(upBtn, "chevron-up");
				upBtn.ariaLabel = "Move up";
				upBtn.disabled = index === 0;
				upBtn.addEventListener("click", () => {
					void (async () => {
						[cats[index - 1], cats[index]] = [cats[index]!, cats[index - 1]!];
						await this.plugin.saveSettings();
						renderCategories();
					})();
				});

				const downBtn = left.createEl("button");
				downBtn.className = "clickable-icon";
				setIcon(downBtn, "chevron-down");
				downBtn.ariaLabel = "Move down";
				downBtn.disabled = index === cats.length - 1;
				downBtn.addEventListener("click", () => {
					void (async () => {
						[cats[index + 1], cats[index]] = [cats[index]!, cats[index + 1]!];
						await this.plugin.saveSettings();
						renderCategories();
					})();
				});

				const nameInput = left.createEl("input", {
					attr: { type: "text", placeholder: "Category name" },
				});
				nameInput.value = category.name;
				nameInput.addEventListener("change", () => {
					void (async () => {
						cats[index]!.name = nameInput.value.trim();
						await this.plugin.saveSettings();
					})();
				});

				const colorInput = left.createEl("input", {
					attr: { type: "color" },
				});
				colorInput.value = category.color;
				colorInput.addEventListener("change", () => {
					void (async () => {
						cats[index]!.color = colorInput.value;
						await this.plugin.saveSettings();
					})();
				});

				// Right group: toggle trash
				const right = row.createDiv("linear-calendar-category-controls");
				new Setting(right)
					.setClass("linear-calendar-category-inline")
					.addToggle((toggle) =>
						toggle.setValue(category.enabled).onChange(async (value) => {
							cats[index]!.enabled = value;
							await this.plugin.saveSettings();
							renderCategories();
						})
					)
					.addExtraButton((button) =>
						button
							.setIcon("trash")
							.setTooltip("Delete category")
							.onClick(async () => {
								cats.splice(index, 1);
								await this.plugin.saveSettings();
								renderCategories();
							})
					);
			});

			new Setting(wrapper).addButton((button) =>
				button
					.setButtonText("+ Add category")
					.setCta()
					.onClick(async () => {
						cats.push({ name: "", color: "#4f46e5", enabled: true });
						await this.plugin.saveSettings();
						renderCategories();
					})
			);
		};

		renderCategories();
	}

	private async updateAdaptMonthLanesToEvents(value: boolean): Promise<void> {
		this.plugin.settings.adaptMonthLanesToEvents = value;
		await this.plugin.saveSettings();
		this.plugin.refreshCalendar();
	}

	private async updateMaxVisibleEventLanes(value: number): Promise<void> {
		this.plugin.settings.maxVisibleEventLanes = value;
		await this.plugin.saveSettings();
		this.plugin.refreshCalendar();
	}
}
