import { App, TFile } from "obsidian";
import type { LindarTask } from "../types";

const TASK_LINE_RE = /^- \[ \]\s+(.+)$/;
const FENCE_RE = /^(```|~~~)/;

const DUE_DATE_RE = /(?:📅|📆|🗓)\uFE0F? *(\d{4}-\d{2}-\d{2})(?!\S)/;
const SCHEDULED_DATE_RE = /(?:⏳|⌛)\uFE0F? *(\d{4}-\d{2}-\d{2})(?!\S)/;
const START_DATE_RE = /🛫\uFE0F? *(\d{4}-\d{2}-\d{2})(?!\S)/;
const COLOR_RE = /`#([0-9a-fA-F]{6})`/;

export async function loadTasks(app: App, taskTag: string): Promise<LindarTask[]> {
	const files = app.vault.getMarkdownFiles();
	const tasks: LindarTask[] = [];

	for (const file of files) {
		const content = await app.vault.cachedRead(file);
		const lines = content.split("\n");
		let inCodeBlock = false;

		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];
			if (!line) continue;

			if (FENCE_RE.test(line.trim())) {
				inCodeBlock = !inCodeBlock;
				continue;
			}
			if (inCodeBlock) continue;

			const taskMatch = line.match(TASK_LINE_RE);
			if (!taskMatch) continue;

			const task = parseTaskLine(taskMatch[1]!, file, i, taskTag);
			if (task) tasks.push(task);
		}
	}

	return tasks;
}

function stripMatch(s: string, match: RegExpMatchArray): string {
	return (s.slice(0, match.index) + s.slice(match.index! + match[0].length)).trim();
}

function parseTaskLine(text: string, file: TFile, lineIndex: number, taskTag: string): LindarTask | null {
	let rest = text.trim();
	let color = "#4f46e5";

	const colorMatch = rest.match(COLOR_RE);
	if (colorMatch) {
		color = `#${colorMatch[1]}`;
		rest = stripMatch(rest, colorMatch);
	}

	if (!rest.includes(taskTag)) return null;
	rest = rest.replace(new RegExp(`\\s*${escapeRegex(taskTag)}\\s*`, "g"), " ").trim();

	const startMatch = rest.match(START_DATE_RE);
	const dueMatch = rest.match(DUE_DATE_RE);
	const scheduledMatch = rest.match(SCHEDULED_DATE_RE);

	if (startMatch && dueMatch) {
		let title = stripMatch(rest, startMatch);
		title = stripMatch(title, title.match(DUE_DATE_RE)!);
		return {
			title: title || "Untitled",
			date: startMatch[1]!,
			endDate: dueMatch[1]!,
			color,
			filePath: file.path,
			line: lineIndex,
		};
	}

	if (startMatch) {
		return {
			title: stripMatch(rest, startMatch) || "Untitled",
			date: startMatch[1]!,
			color,
			filePath: file.path,
			line: lineIndex,
		};
	}

	if (dueMatch) {
		return {
			title: stripMatch(rest, dueMatch) || "Untitled",
			date: dueMatch[1]!,
			color,
			filePath: file.path,
			line: lineIndex,
		};
	}

	if (scheduledMatch) {
		return {
			title: stripMatch(rest, scheduledMatch) || "Untitled",
			date: scheduledMatch[1]!,
			color,
			filePath: file.path,
			line: lineIndex,
		};
	}

	return null;
}

function escapeRegex(s: string): string {
	return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
