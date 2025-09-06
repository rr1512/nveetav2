/**
 * Countdown Components Module
 * Centralized countdown components for template engine
 */

interface MainEvent {
  date?: string;
  start_time?: string;
  title?: string;
  [key: string]: unknown;
}

// Get countdown HTML component - returns only data attributes for flexibility
export function getCountdownHTML(data: Record<string, unknown>): string {
  const mainEvent = data.main_event as MainEvent;
  if (!mainEvent) return '';

  return `
    <div data-countdown
         data-countdown-date="${mainEvent.date || ''}"
         data-countdown-time="${mainEvent.start_time || ''}"
         data-countdown-title="${mainEvent.title || ''}"
         style="display: none;">
    </div>
  `;
}