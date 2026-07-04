export interface EventCategory {
	name: string;
	color: string;
	enabled: boolean;
}

export interface LinearCalendarEvent {
	id: string;
	title: string;
	start: string;
	end: string;
	color: string;
	type?: string;
	participants?: string[];
	description?: string;
	filePath?: string;
}

export interface LindarTask {
	title: string;
	date: string;
	endDate?: string;
	color: string;
	filePath: string;
	line: number;
}

export interface LinearCalendarSettings {
	eventsFolder: string;
	defaultColor: string;
	motto: string;
	maxVisibleEventLanes: number;
	adaptMonthLanesToEvents: boolean;
	highlightWeekends: boolean;
	highlightWednesdays: boolean;
	categories: EventCategory[];
	taskTag: string;
}
