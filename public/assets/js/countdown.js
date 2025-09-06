/**
 * Countdown Timer for Wedding Invitations - Webflow Compatible
 * This script handles the countdown functionality for main events
 * Can be easily customized from Webflow with data attributes
 */

// Initialize countdown when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeCountdown();
});

/**
 * Initialize countdown timer - supports multiple countdown instances
 */
function initializeCountdown() {
    // Find countdown data sources first
    const dataSources = document.querySelectorAll('[data-countdown]');
    const countdownTimers = document.querySelectorAll('.countdown-timer');


    dataSources.forEach((dataSource, index) => {
        const mainEventData = getMainEventData(dataSource);

        if (!mainEventData || !mainEventData.date || !mainEventData.start_time) {
            console.warn('Countdown data not found for data source:', dataSource);
            return;
        }

        // Find the corresponding countdown timer
        // Look for countdown elements in the document
        const countdownDays = document.querySelector('[data-countdown-days]');
        const countdownContainer = countdownDays ? countdownDays.closest('div') : dataSource;

        // Start countdown for this container
        startCountdown(countdownContainer, mainEventData.date, mainEventData.start_time, index);
    });

    // Fallback: if no data sources found, try legacy method
    if (dataSources.length === 0 && countdownTimers.length > 0) {
        countdownTimers.forEach((container, index) => {
            const mainEventData = getMainEventData();

            if (mainEventData && mainEventData.date && mainEventData.start_time) {
                startCountdown(container, mainEventData.date, mainEventData.start_time, index);
            }
        });
    }
}

/**
 * Get main event data from container or global sources
 */
function getMainEventData(container = null) {
    // Try to get data from container data attributes (Webflow friendly)
    if (container) {
        const eventDate = container.getAttribute('data-event-date') ||
                         container.getAttribute('data-countdown-date');
        const eventTime = container.getAttribute('data-event-time') ||
                         container.getAttribute('data-countdown-time');
        const eventTitle = container.getAttribute('data-event-title') ||
                          container.getAttribute('data-countdown-title');


        if (eventDate && eventTime) {
            return {
                date: eventDate,
                start_time: eventTime,
                title: eventTitle || 'Main Event'
            };
        }
    }

    // Try to get data from global window object (set by template)
    if (window.mainEventData) {
        return window.mainEventData;
    }

    // Try to get from data attributes on countdown section
    const countdownSection = document.querySelector('.countdown-section');
    if (countdownSection) {
        const eventDate = countdownSection.getAttribute('data-event-date');
        const eventTime = countdownSection.getAttribute('data-event-time');
        const eventTitle = countdownSection.getAttribute('data-event-title');

        if (eventDate && eventTime) {
            return {
                date: eventDate,
                start_time: eventTime,
                title: eventTitle || 'Main Event'
            };
        }
    }

    // Try to get from meta tags
    const eventDateMeta = document.querySelector('meta[name="event-date"]');
    const eventTimeMeta = document.querySelector('meta[name="event-time"]');
    const eventTitleMeta = document.querySelector('meta[name="event-title"]');

    if (eventDateMeta && eventTimeMeta) {
        return {
            date: eventDateMeta.getAttribute('content'),
            start_time: eventTimeMeta.getAttribute('content'),
            title: eventTitleMeta ? eventTitleMeta.getAttribute('content') : 'Main Event'
        };
    }

    return null;
}

/**
 * Start countdown timer for a specific container
 */
function startCountdown(container, eventDate, eventTime, index = 0) {
    // Find countdown elements within the container
    const countdownElement = container.querySelector('.countdown-timer') ||
                           container.querySelector('#countdown-timer') ||
                           container;

    // Support multiple element structures (Webflow friendly)
    // Look for countdown elements in the entire document since they might not be direct children
    const daysElement = document.querySelector('[data-countdown-days], #days, .days');
    const hoursElement = document.querySelector('[data-countdown-hours], #hours, .hours');
    const minutesElement = document.querySelector('[data-countdown-minutes], #minutes, .minutes');
    const secondsElement = document.querySelector('[data-countdown-seconds], #seconds, .seconds');


    if (!countdownElement) {
        console.error('Countdown container not found');
        return;
    }

    // Check if countdown elements exist
    if (!daysElement || !hoursElement || !minutesElement || !secondsElement) {
        console.error('Countdown display elements not found');
        countdownElement.innerHTML = '<div style="font-size: 1.2rem; color: #ff6b6b;">❌ Element countdown tidak ditemukan</div>';
        return;
    }


    // Ensure time format has seconds
    let timeString = eventTime;
    if (timeString.split(':').length === 2) {
        timeString += ':00'; // Add seconds if missing
    }

    // Create date object with proper timezone handling
    const eventDateTime = new Date(`${eventDate}T${timeString}`);

    // Validate date
    if (isNaN(eventDateTime.getTime())) {
        console.error('Invalid event date/time:', eventDate, eventTime, 'Combined:', `${eventDate}T${timeString}`);
        countdownElement.innerHTML = '<div style="font-size: 1.2rem; color: #ff6b6b;">❌ Tanggal tidak valid<br><small>' + eventDate + ' ' + eventTime + '</small></div>';
        return;
    }

    // Update countdown immediately
    updateCountdown(eventDateTime, daysElement, hoursElement, minutesElement, secondsElement, countdownElement);

    // Update every second
    const countdownInterval = setInterval(() => {
        const isActive = updateCountdown(eventDateTime, daysElement, hoursElement, minutesElement, secondsElement, countdownElement);

        // Stop countdown if event has passed
        if (!isActive) {
            clearInterval(countdownInterval);
        }
    }, 1000);
}

/**
 * Update countdown display
 */
function updateCountdown(eventDateTime, daysEl, hoursEl, minutesEl, secondsEl, containerEl) {
    const now = new Date();
    const timeLeft = eventDateTime - now;

    // Check if event has started
    if (timeLeft <= 0) {
        // Replace countdown numbers with "started" message
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';

        // Add a message above the countdown
        const messageEl = containerEl.querySelector('.countdown-message') || document.createElement('div');
        messageEl.className = 'countdown-message';
        messageEl.style.cssText = 'font-size: 1.2rem; color: #4CAF50; margin-bottom: 15px; font-weight: bold;';
        messageEl.textContent = '🎉 Acara Sudah Dimulai! 🎉';

        if (!containerEl.querySelector('.countdown-message')) {
            containerEl.insertBefore(messageEl, containerEl.firstChild);
        }

        return false; // Stop countdown
    }

    // Calculate time components
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

    // Update display with padding
    daysEl.textContent = days.toString().padStart(2, '0');
    hoursEl.textContent = hours.toString().padStart(2, '0');
    minutesEl.textContent = minutes.toString().padStart(2, '0');
    secondsEl.textContent = seconds.toString().padStart(2, '0');

    return true; // Continue countdown
}

/**
 * Utility function to format time display
 */
function formatTimeDisplay(timeString) {
    if (!timeString) return '';

    // Handle different time formats
    const timeParts = timeString.split(':');
    if (timeParts.length >= 2) {
        const hours = parseInt(timeParts[0]);
        const minutes = timeParts[1];

        // Convert to 12-hour format with AM/PM
        const period = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;

        return `${displayHours}:${minutes} ${period}`;
    }

    return timeString;
}

/**
 * Export functions for use in other scripts
 */
window.CountdownUtils = {
    initializeCountdown,
    getMainEventData,
    startCountdown,
    formatTimeDisplay
};