/**
 * RSVP & Wishes Manager
 *
 * Complete solution for RSVP and wishes functionality with clean HTML template injection.
 * All logic is contained within this single file for maximum flexibility.
 *
 * Features:
 * - Complete RSVP form handling
 * - Wishes data management and rendering
 * - Human readable timestamps with dynamic timezone support
 * - "(diedit)" badge for edited wishes
 * - Template-based rendering for maximum flexibility
 * - Event-driven architecture
 *
 * Template Requirements:
 * - Element with id="rsvp-form" containing data-invitation-id attribute
 * - Element with id="wishes-list" for wishes container
 * - Element with id="wish-template" for wish item template
 * - Elements with ids: loading-wishes, no-wishes, error-wishes, retry-wishes-btn
 *
 * Global Data:
 * - window.wishesData: Array of wishes objects
 * - window.wishesLoading: Boolean loading state
 * - window.wishesError: Error object if any
 *
 * Global Functions:
 * - getWishesData(): Get current wishes array
 * - reloadWishes(invitationId): Reload wishes data
 * - isWishEdited(wish): Check if wish has been edited
 * - getHumanReadableTime(dateString): Convert timestamp to human readable
 */

// Global data store
window.wishesData = [];
window.wishesLoading = false;
window.wishesError = null;
window.wishesPage = 1;
window.wishesPerPage = 6;
window.wishesTotalLoaded = 0;
window.wishesHasMore = true;
window.wishesObserver = null;
window.wishesCache = []; // Cache all wishes data
window.wishesLastLoadTime = 0; // Debounce timer
window.wishTemplateCache = null; // Cache template for faster cloning

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeRSVP();
});

/**
 * Initialize RSVP functionality
 */
function initializeRSVP() {
    // Get form elements
    const rsvpForm = document.getElementById('rsvp-form');
    const guestsSection = document.getElementById('guests-section');

    if (!rsvpForm) return;

    // Get invitation ID
    const invitationId = rsvpForm.getAttribute('data-invitation-id');
    if (!invitationId) return;

    // Initialize wishes
    initializeWishes(invitationId);
    initializeWishesRendering();

    // Handle attendance status change
    const attendanceSelect = document.getElementById('rsvp-attendance-status');
    if (attendanceSelect) {
        attendanceSelect.addEventListener('change', function(e) {
            handleAttendanceStatusChange(e.target.value);
        });
    }

    // Handle form submission
    rsvpForm.addEventListener('submit', function(e) {
        handleRSVPSubmit(e, invitationId);
    });
}

/**
 * Handle attendance status change
 */
function handleAttendanceStatusChange(status) {
    const guestsSection = document.getElementById('guests-section');
    const numberGuestsInput = document.getElementById('rsvp-number-guests');

    if (status === 'confirmed') {
        if (guestsSection) guestsSection.style.display = 'block';
        if (numberGuestsInput) numberGuestsInput.required = true;
    } else {
        if (guestsSection) guestsSection.style.display = 'none';
        if (numberGuestsInput) numberGuestsInput.required = false;
    }
}

/**
 * Handle RSVP form submission
 */
async function handleRSVPSubmit(e, invitationId) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const attendanceStatus = formData.get('attendance_status');

    if (!attendanceStatus) {
        alert('❌ Silakan pilih status kehadiran Anda');
        return;
    }

    // Prepare data
    const rsvpData = {
        guest_name: window.originalGuestName || 'Guest',
        form_guest_name: formData.get('guest_name'),
        attendance_status: attendanceStatus,
        number_of_guests: attendanceStatus === 'confirmed' ? (parseInt(formData.get('number_of_guests')) || 1) : 0,
        message: formData.get('message')
    };

    // Submit
    const submitButton = e.target.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;

    try {
        submitButton.textContent = '⏳ Mengirim...';
        submitButton.disabled = true;

        const response = await fetch(`/api/rsvp/${invitationId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rsvpData)
        });

        const result = await response.json();

        if (response.ok) {
            alert('✅ ' + result.message);
            e.target.reset();
            const guestsSection = document.getElementById('guests-section');
            if (guestsSection) guestsSection.style.display = 'none';
            // Reload wishes data
            loadWishes(invitationId);
        } else {
            alert('❌ ' + (result.error || 'Gagal mengirim RSVP'));
        }
    } catch (error) {
        alert('❌ Terjadi kesalahan saat mengirim RSVP');
    } finally {
        submitButton.textContent = originalText;
        submitButton.disabled = false;
    }
}

/**
 * Initialize wishes functionality
 */
function initializeWishes(invitationId) {
    loadWishes(invitationId);
}

/**
 * Load wishes from API with pagination support
 */
async function loadWishes(invitationId, loadMore = false) {
    if (window.wishesLoading) return;

    window.wishesLoading = true;
    window.wishesError = null;

    // Dispatch loading event
    window.dispatchEvent(new CustomEvent('wishesDataLoading'));

    try {
        // Use cache for loadMore, fetch API only for initial load
        let allWishes = window.wishesCache;

        if (!loadMore || allWishes.length === 0) {
            // Initial load: fetch from API
            const response = await fetch(`/api/wishes/${invitationId}`);
            const data = await response.json();

            if (data.wishes && data.wishes.length > 0) {
                // Sort by created_at (newest first) and cache
                allWishes = data.wishes.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                window.wishesCache = allWishes;
            } else {
                allWishes = [];
                window.wishesCache = [];
            }
        }

        if (allWishes.length > 0) {
            if (loadMore) {
                // Load more: append to existing data from cache
                const startIndex = window.wishesTotalLoaded;
                const endIndex = Math.min(startIndex + window.wishesPerPage, allWishes.length);
                const newWishes = allWishes.slice(startIndex, endIndex);

                window.wishesData = [...window.wishesData, ...newWishes];
                window.wishesTotalLoaded = endIndex;
                window.wishesHasMore = endIndex < allWishes.length;
            } else {
                // Initial load: load first page
                const endIndex = Math.min(window.wishesPerPage, allWishes.length);
                window.wishesData = allWishes.slice(0, endIndex);
                window.wishesTotalLoaded = endIndex;
                window.wishesHasMore = endIndex < allWishes.length;
                window.wishesPage = 1;

                // Reset observer for fresh start
                if (window.wishesObserver) {
                    window.wishesObserver.disconnect();
                    window.wishesObserver = null;
                }
            }
        } else {
            window.wishesData = [];
            window.wishesHasMore = false;
        }

        // Trigger custom event to notify template that data is ready
        window.dispatchEvent(new CustomEvent('wishesDataLoaded'));

    } catch (error) {
        console.error('Error loading wishes:', error);
        window.wishesError = error;
        window.wishesData = [];
        window.dispatchEvent(new CustomEvent('wishesDataError'));
    } finally {
        window.wishesLoading = false;
    }
}

/**
 * Load more wishes for infinite scroll
 */
async function loadMoreWishes(invitationId) {
    if (!window.wishesHasMore || window.wishesLoading) return;

    await loadWishes(invitationId, true);
}

/**
 * Utility functions for template use
 */

/**
 * Get current wishes data
 */
function getWishesData() {
    return window.wishesData || [];
}

/**
 * Get wishes loading state
 */
function isWishesLoading() {
    return window.wishesLoading;
}

/**
 * Get wishes error state
 */
function getWishesError() {
    return window.wishesError;
}

/**
 * Reload wishes data
 */
function reloadWishes(invitationId) {
    if (invitationId) {
        loadWishes(invitationId);
    }
}

/**
 * Check if wish has been edited
 */
function isWishEdited(wish) {
    return wish.updated_at && wish.updated_at !== wish.created_at;
}

// Make utility functions globally available for template use
window.getWishesData = getWishesData;
window.isWishesLoading = isWishesLoading;
window.getWishesError = getWishesError;
window.reloadWishes = reloadWishes;
window.isWishEdited = isWishEdited;
window.getHumanReadableTime = getHumanReadableTime;

// Wishes rendering functions
function initializeWishesRendering() {
    // Listen for wishes data loaded event
    window.addEventListener('wishesDataLoaded', function() {
        // Check if this is load more by comparing with initial load
        const isLoadMore = window.wishesTotalLoaded > window.wishesPerPage;
        injectWishesData(isLoadMore);
        hideWishesLoadingMore(); // Gabungkan logic hide loading
    });

    window.addEventListener('wishesDataError', function() {
        showWishesError();
        hideWishesLoadingMore();
    });

    window.addEventListener('wishesDataLoading', function() {
        // Show loading more indicator if we have existing wishes
        if (window.wishesData.length > 0) {
            showWishesLoadingMore();
        } else {
            showWishesLoading();
        }
    });

    // Remove duplicate event listener - logic sudah ada di atas

    // Handle retry button
    const retryBtn = document.getElementById('retry-wishes-btn');
    if (retryBtn) {
        retryBtn.addEventListener('click', function() {
            retryLoadWishes();
        });
    }

    // Initial state akan ditangani oleh event listener wishesDataLoaded
}

function injectWishesData(append = false) {
    const wishes = getWishesData();
    const wishesList = document.getElementById('wishes-list');

    if (!append) {
        // Clear existing wishes for initial load
        wishesList.innerHTML = '';
    }

    if (wishes.length === 0) {
        showNoWishes();
        return;
    }

    // Hide other states, show wishes list
    hideAllWishesStates();
    wishesList.style.display = 'grid';

    // Inject each wish using template with optimized DOM insertion
    const fragment = document.createDocumentFragment();
    wishes.forEach(wish => {
        injectSingleWish(wish, fragment);
    });
    wishesList.appendChild(fragment);

    // Setup infinite scroll after initial load
    if (!append) {
        setupInfiniteScroll();
    }
}

function injectSingleWish(wish, container) {
    // Cache template for better performance
    if (!window.wishTemplateCache) {
        const template = document.getElementById('wish-template');
        if (!template) return;
        window.wishTemplateCache = template;
    }

    const wishElement = window.wishTemplateCache.content.cloneNode(true);

    // Inject data into elements
    const avatarElement = wishElement.querySelector('.wish-avatar');
    const nameElement = wishElement.querySelector('.wish-name');
    const timeElement = wishElement.querySelector('.wish-time');
    const messageElement = wishElement.querySelector('.wish-message');

    if (avatarElement) {
        avatarElement.textContent = wish.guest_name.charAt(0).toUpperCase();
    }
    if (nameElement) {
        nameElement.textContent = wish.guest_name;
    }
    if (timeElement) {
        timeElement.textContent = getHumanReadableTime(wish.created_at);
    }
    if (messageElement) {
        messageElement.textContent = wish.message;
    }

    container.appendChild(wishElement);
}

function showWishesLoading() {
    hideAllWishesStates();
    document.getElementById('loading-wishes').style.display = 'block';
}

function showNoWishes() {
    hideAllWishesStates();
    document.getElementById('no-wishes').style.display = 'block';
}

function showWishesError() {
    hideAllWishesStates();
    document.getElementById('error-wishes').style.display = 'block';
}

function showWishesLoadingMore() {
    const loadingMore = document.getElementById('wishes-loading-more');
    if (loadingMore) {
        loadingMore.style.display = 'block';
    }
}

function hideWishesLoadingMore() {
    const loadingMore = document.getElementById('wishes-loading-more');
    if (loadingMore) {
        loadingMore.style.display = 'none';
    }
}

function hideAllWishesStates() {
    document.getElementById('loading-wishes').style.display = 'none';
    document.getElementById('no-wishes').style.display = 'none';
    document.getElementById('error-wishes').style.display = 'none';
    document.getElementById('wishes-list').style.display = 'none';
    hideWishesLoadingMore();
}

function retryLoadWishes() {
    const rsvpForm = document.getElementById('rsvp-form');
    if (rsvpForm) {
        const invitationId = rsvpForm.getAttribute('data-invitation-id');
        if (invitationId && window.reloadWishes) {
            window.reloadWishes(invitationId);
        }
    }
}

/**
 * Setup infinite scroll using Intersection Observer
 */
function setupInfiniteScroll() {
    // Disconnect existing observer
    if (window.wishesObserver) {
        window.wishesObserver.disconnect();
    }

    // Create sentinel element for intersection observer
    const sentinel = document.createElement('div');
    sentinel.id = 'wishes-sentinel';
    sentinel.style.height = '1px';
    sentinel.style.width = '100%';

    // Add sentinel to wishes list
    const wishesList = document.getElementById('wishes-list');
    if (wishesList) {
        wishesList.appendChild(sentinel);
    }

    // Create intersection observer with optimized settings and debouncing
    window.wishesObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && window.wishesHasMore && !window.wishesLoading) {
                    // Debounce: prevent rapid triggers within 500ms
                    const now = Date.now();
                    if (now - window.wishesLastLoadTime > 500) {
                        window.wishesLastLoadTime = now;
                        const rsvpForm = document.getElementById('rsvp-form');
                        if (rsvpForm) {
                            const invitationId = rsvpForm.getAttribute('data-invitation-id');
                            if (invitationId) {
                                loadMoreWishes(invitationId);
                            }
                        }
                    }
                }
            });
        },
        {
            rootMargin: '50px', // Kurangi dari 100px ke 50px
            threshold: 0.5   // Tingkatkan dari 0.1 ke 0.5 untuk kurangi sensitivitas
        }
    );

    // Observe sentinel element
    if (sentinel) {
        window.wishesObserver.observe(sentinel);
    }
}

/**
 * Convert date to human readable format
 */
function getHumanReadableTime(dateString) {
    try {
        const now = new Date();
        
        // Parse the date string - handle both UTC and timezone formats
        let targetDate;
        
        if (dateString.includes('+') || dateString.includes('Z')) {
            // Already in UTC format or has timezone info
            targetDate = new Date(dateString);
        } else {
            // Assume it's already in local time if no timezone info
            targetDate = new Date(dateString);
        }

        if (isNaN(targetDate.getTime())) {
            return 'waktu tidak valid';
        }

        // Calculate difference in milliseconds
        const diffMs = now.getTime() - targetDate.getTime();

        if (diffMs < 0) return 'waktu mendatang';

        // Human readable formats
        const diffSeconds = Math.floor(diffMs / 1000);
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const diffWeeks = Math.floor(diffDays / 7);

        if (diffSeconds < 60) return 'baru saja';
        if (diffMins < 60) return diffMins === 1 ? '1 menit yang lalu' : `${diffMins} menit yang lalu`;
        if (diffHours < 24) return diffHours === 1 ? '1 jam yang lalu' : `${diffHours} jam yang lalu`;
        if (diffDays < 7) return diffDays === 1 ? 'kemarin' : `${diffDays} hari yang lalu`;
        if (diffWeeks < 5) return diffWeeks === 1 ? '1 minggu yang lalu' : `${diffWeeks} minggu yang lalu`;

        // More than 4 weeks - show full date
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return targetDate.toLocaleString('id-ID', options);

    } catch (error) {
        console.error('Error parsing date:', error, 'Date string:', dateString);
        return 'waktu tidak tersedia';
    }
}
