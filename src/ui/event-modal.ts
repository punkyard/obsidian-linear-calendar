import { App, Modal, TFile } from "obsidian";
import type { EventCategory, LinearCalendarEvent } from "../types";

export interface EventFormData {
	title: string;
	start: string;
	end: string;
	color: string;
	type: string;
	participants: string[];
	description: string;
}

export class EventModal extends Modal {
	private readonly initialDate: string;
	private readonly defaultColor: string;
	private readonly categories: EventCategory[];
	private readonly onSave: (data: EventFormData) => Promise<void> | void;
	private readonly onDelete?: () => Promise<void> | void;
	private readonly existingEvent?: LinearCalendarEvent;

	private _titleInput!: HTMLInputElement;
	private _startInput!: HTMLInputElement;
	private _endInput!: HTMLInputElement;
	private _colorInput!: HTMLInputElement;
	private _typeInput!: HTMLInputElement;
	private _participantsInput!: HTMLTextAreaElement;
	private _descriptionInput!: HTMLTextAreaElement;
	private _outsideClickHandler?: (e: MouseEvent) => void;

	constructor(
		app: App,
		initialDate: string,
		defaultColor: string,
		categories: EventCategory[],
		onSave: (data: EventFormData) => Promise<void> | void,
		existingEvent?: LinearCalendarEvent,
		onDelete?: () => Promise<void> | void
	) {
		super(app);
		this.initialDate = initialDate;
		this.defaultColor = defaultColor;
		this.categories = categories;
		this.onSave = onSave;
		this.existingEvent = existingEvent;
		this.onDelete = onDelete;
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.addClass("linear-calendar-event-modal");

		contentEl.createEl("h2", {
			text: this.existingEvent ? "Edit event" : "New event",
		});

		const form = contentEl.createEl("form");
		form.addEventListener("submit", (e) => {
			e.preventDefault();
			this.submit();
		});

		// Title
		const titleGroup = form.createDiv("linear-calendar-modal-field");
		titleGroup.createEl("label", {
			text: "Title",
			attr: { for: "linear-calendar-title" },
		});
		const titleInput = titleGroup.createEl("input", {
			attr: {
				type: "text",
				id: "linear-calendar-title",
				placeholder: "Event title",
				required: "true",
			},
		});
		titleInput.value = this.existingEvent?.title ?? "";
		this._titleInput = titleInput;

		// Start date
		const startGroup = form.createDiv("linear-calendar-modal-field");
		startGroup.createEl("label", {
			text: "Start",
			attr: { for: "linear-calendar-start" },
		});
		const startInput = startGroup.createEl("input", {
			attr: { type: "date", id: "linear-calendar-start", required: "true" },
		});
		startInput.value = this.existingEvent?.start ?? this.initialDate;
		this._startInput = startInput;

		// End date
		const endGroup = form.createDiv("linear-calendar-modal-field");
		endGroup.createEl("label", {
			text: "End",
			attr: { for: "linear-calendar-end" },
		});
		const endInput = endGroup.createEl("input", {
			attr: { type: "date", id: "linear-calendar-end", required: "true" },
		});
		endInput.value = this.existingEvent?.end ?? this.initialDate;
		this._endInput = endInput;

		// Keep end >= start
		startInput.addEventListener("change", () => {
			if (endInput.value < startInput.value) {
				endInput.value = startInput.value;
			}
		});

		// Color
		const colorGroup = form.createDiv(
			"linear-calendar-modal-field linear-calendar-modal-field-color"
		);
		colorGroup.createEl("label", {
			text: "Color",
			attr: { for: "linear-calendar-color" },
		});
		const colorInput = colorGroup.createEl("input", {
			attr: { type: "color", id: "linear-calendar-color" },
		});
		colorInput.value = this.existingEvent?.color ?? this.defaultColor;
		this._colorInput = colorInput;

		// Category — custom combobox
		const typeGroup = form.createDiv("linear-calendar-modal-field");
		typeGroup.createEl("label", {
			text: "Category",
			attr: { for: "linear-calendar-type" },
		});
		const comboboxEl = typeGroup.createDiv("linear-calendar-combobox");
		const typeInput = comboboxEl.createEl("input", {
			attr: {
				type: "text",
				id: "linear-calendar-type",
				placeholder: "Select or type a category",
				autocomplete: "off",
			},
		});
		typeInput.value = this.existingEvent?.type ?? "";
		this._typeInput = typeInput;

		const toggleBtn = comboboxEl.createEl("button", {
			attr: { type: "button", "aria-label": "Toggle categories" },
			text: "▾",
		});
		toggleBtn.addClass("linear-calendar-combobox-toggle");

		const listEl = comboboxEl.createEl("ul");
		listEl.addClass("linear-calendar-combobox-list");

		for (const cat of this.categories.filter((c) => c.enabled)) {
			const li = listEl.createEl("li", { text: cat.name });
			li.dataset.value = cat.name;
		}

		const openList = () => {
			listEl.addClass("linear-calendar-combobox-open");
			toggleBtn.textContent = "▴";
		};

		const closeList = () => {
			listEl.removeClass("linear-calendar-combobox-open");
			toggleBtn.textContent = "▾";
		};

		const filterList = (query: string) => {
			const q = query.toLowerCase();
			listEl.querySelectorAll("li").forEach((li) => {
				li.style.display = li.textContent?.toLowerCase().includes(q) ? "" : "none";
			});
		};

		listEl.addEventListener("mousedown", (e) => {
			const li = (e.target as HTMLElement).closest("li");
			if (!li) return;
			e.preventDefault();
			typeInput.value = li.dataset.value ?? li.textContent ?? "";
			const match = this.categories.find((c) => c.name === typeInput.value);
			if (match) colorInput.value = match.color;
			closeList();
			typeInput.focus();
		});

		typeInput.addEventListener("focus", () => {
			openList();
			filterList(typeInput.value);
		});

		typeInput.addEventListener("input", () => {
			filterList(typeInput.value);
			const match = this.categories.find(
				(c) => c.name.toLowerCase() === typeInput.value.toLowerCase()
			);
			if (match) colorInput.value = match.color;
			if (!listEl.hasClass("linear-calendar-combobox-open")) {
				openList();
			}
		});

		toggleBtn.addEventListener("click", () => {
			if (listEl.hasClass("linear-calendar-combobox-open")) {
				closeList();
			} else {
				openList();
				filterList(typeInput.value);
			}
		});

		this._outsideClickHandler = (e) => {
			if (!comboboxEl.contains(e.target as Node)) {
				closeList();
			}
		};
		activeDocument.addEventListener("mousedown", this._outsideClickHandler);

		typeInput.addEventListener("keydown", (e) => {
			if (e.key === "Escape") {
				closeList();
				return;
			}
			const items = Array.from(listEl.querySelectorAll("li")).filter(
				(li) => li.style.display !== "none"
			);
			if (!items.length) return;
			if (e.key === "ArrowDown" || e.key === "ArrowUp") {
				e.preventDefault();
				const idx = items.findIndex((li) =>
					li.hasClass("linear-calendar-combobox-selected")
				);
				const next =
					e.key === "ArrowDown"
						? idx < items.length - 1
							? idx + 1
							: 0
						: idx > 0
							? idx - 1
							: items.length - 1;
				items.forEach((li) => li.removeClass("linear-calendar-combobox-selected"));
				items[next]!.addClass("linear-calendar-combobox-selected");
				return;
			}
			if (e.key === "Enter") {
				const sel = listEl.querySelector<HTMLLIElement>(
					".linear-calendar-combobox-selected"
				);
				if (sel) {
					e.preventDefault();
					typeInput.value = sel.dataset.value ?? sel.textContent ?? "";
					const match = this.categories.find((c) => c.name === typeInput.value);
					if (match) colorInput.value = match.color;
					closeList();
				}
			}
		});

		// Participants
		const participantsGroup = form.createDiv("linear-calendar-modal-field");
		participantsGroup.createEl("label", {
			text: "Participants",
			attr: { for: "linear-calendar-participants" },
		});
		const participantsInput = participantsGroup.createEl("textarea", {
			attr: {
				id: "linear-calendar-participants",
				placeholder: "One participant per line",
				rows: "3",
			},
		});
		participantsInput.value = this.existingEvent?.participants?.join("\n") ?? "";
		this._participantsInput = participantsInput;

		// Description
		const descriptionGroup = form.createDiv("linear-calendar-modal-field");
		descriptionGroup.createEl("label", {
			text: "Description",
			attr: { for: "linear-calendar-description" },
		});
		const descriptionInput = descriptionGroup.createEl("textarea", {
			attr: {
				id: "linear-calendar-description",
				placeholder: "Optional description…",
				rows: "3",
			},
		});
		descriptionInput.value = this.existingEvent?.description ?? "";
		this._descriptionInput = descriptionInput;

		// Buttons
		const buttons = form.createDiv("linear-calendar-modal-buttons");
		const leftGroup = buttons.createDiv("linear-calendar-modal-buttons-left");

		const saveBtn = leftGroup.createEl("button", {
			text: this.existingEvent ? "Save" : "Create",
			attr: { type: "submit" },
		});
		saveBtn.addClass("mod-cta");

		const cancelBtn = leftGroup.createEl("button", {
			text: "Cancel",
			attr: { type: "button" },
		});
		cancelBtn.onclick = () => this.close();

		if (this.existingEvent && this.onDelete) {
			const deleteBtn = leftGroup.createEl("button", {
				text: "Delete",
				attr: { type: "button" },
			});
			deleteBtn.addClass("linear-calendar-delete-btn");
			deleteBtn.onclick = () => {
				void this.onDelete?.();
				this.close();
			};
		}

		if (this.existingEvent) {
			const rightGroup = buttons.createDiv("linear-calendar-modal-buttons-right");
			const openBtn = rightGroup.createEl("button", {
				text: "Open note",
				attr: { type: "button" },
			});
			openBtn.addClass("linear-calendar-open-btn");
			openBtn.onclick = () => {
				if (this.existingEvent?.filePath) {
					const file = this.app.vault.getAbstractFileByPath(this.existingEvent.filePath);
					if (file instanceof TFile) {
						void this.app.workspace.getLeaf().openFile(file);
					}
				}
				this.close();
			};
		}

		window.setTimeout(() => titleInput.focus(), 50);
	}

	private submit(): void {
		const title = this._titleInput.value.trim();
		if (!title) return;

		void this.onSave({
			title,
			start: this._startInput.value,
			end: this._endInput.value || this._startInput.value,
			color: this._colorInput.value,
			type: this._typeInput.value.trim(),
			participants: this._participantsInput.value
				.split(/\r?\n/)
				.map((participant) => participant.trim())
				.filter(Boolean),
			description: this._descriptionInput.value.trim(),
		});
		this.close();
	}

	onClose(): void {
		this.contentEl.empty();
		if (this._outsideClickHandler) {
			activeDocument.removeEventListener("mousedown", this._outsideClickHandler);
		}
	}
}
