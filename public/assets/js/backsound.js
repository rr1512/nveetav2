/**
 * Centralized Backsound Player for Wedding Invitations
 * Handles auto-play, header animation, and toggle functionality
 */

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeBacksoundPlayer();
});

/**
 * Initialize backsound player and event listeners
 */
function initializeBacksoundPlayer() {
    const backsoundAudio = document.getElementById('backsound-audio');
    const backsoundPlayer = document.getElementById('backsound-player');
    const openInvitationButton = document.getElementById('open-invitation-button');
    const openInvitation = document.getElementById('open-invitation');

    // Setup backsound audio if exists
    if (backsoundAudio) {
        backsoundAudio.volume = 0.3; // Set volume to 30%
        backsoundAudio.addEventListener('play', () => updateBacksoundToggle(true));
        backsoundAudio.addEventListener('pause', () => updateBacksoundToggle(false));
        backsoundAudio.addEventListener('ended', () => updateBacksoundToggle(false));
    }

    // Show backsound player immediately
    if (backsoundPlayer) {
        backsoundPlayer.style.display = 'block';
        backsoundPlayer.style.opacity = '1';
    }

    // Setup backsound player click
    if (backsoundPlayer) {
        backsoundPlayer.addEventListener('click', toggleBacksound);

        // Immediately move to body for fixed positioning
        if (backsoundPlayer.parentElement !== document.body) {
            document.body.appendChild(backsoundPlayer);
        }
    }

    // Setup open invitation button for header animation and auto-play
    if (openInvitationButton && openInvitation) {
        openInvitationButton.addEventListener('click', function() {
            // Animate header slide up and hide
            openInvitation.style.transition = 'transform 0.8s ease-out, opacity 0.8s ease-out';
            openInvitation.style.transform = 'translateY(-100px)';
            openInvitation.style.opacity = '0';

            // Hide header after animation
            setTimeout(() => {
                openInvitation.style.display = 'none';
            }, 800);

            // Show invitation content
            const invitationContent = document.getElementById('invitation-content');
            if (invitationContent) {
                setTimeout(() => {
                    invitationContent.style.display = 'block';
                    invitationContent.style.opacity = '0';
                    invitationContent.style.transform = 'translateY(30px)';
                    invitationContent.style.transition = 'all 0.8s ease-out';

                    setTimeout(() => {
                        invitationContent.style.opacity = '1';
                        invitationContent.style.transform = 'translateY(0)';
                    }, 100);
                }, 500);
            }

            // Show backsound player after content animation
            setTimeout(() => {
                if (backsoundPlayer) {
                    backsoundPlayer.classList.add('show');

                    // Force fixed positioning
                    backsoundPlayer.style.position = 'fixed';
                    backsoundPlayer.style.bottom = '20px';
                    backsoundPlayer.style.left = '20px';
                    backsoundPlayer.style.zIndex = '99999';
                    backsoundPlayer.style.pointerEvents = 'auto';

                    // Override any conflicting CSS
                    backsoundPlayer.style.setProperty('position', 'fixed', 'important');
                    backsoundPlayer.style.setProperty('bottom', '20px', 'important');
                    backsoundPlayer.style.setProperty('left', '20px', 'important');
                    backsoundPlayer.style.setProperty('z-index', '99999', 'important');

                    // Move to body if needed
                    if (backsoundPlayer.parentElement !== document.body) {
                        document.body.appendChild(backsoundPlayer);
                    }
                }
            }, 1200);

            // Auto-play backsound after backsound player is shown
            setTimeout(() => {
                if (backsoundAudio && backsoundAudio.paused) {
                    const playPromise = backsoundAudio.play();
                    if (playPromise) {
                        playPromise.catch(error => {
                            console.warn('Auto-play failed:', error);
                        });
                    }
                }
            }, 1500);
        });
    }

    // Setup wedding music if exists (for backward compatibility)
    const weddingMusic = document.getElementById('wedding-music');
    if (weddingMusic) {
        weddingMusic.volume = 0.3; // Set volume to 30%
        weddingMusic.addEventListener('play', () => updateMusicIcon('▶️'));
        weddingMusic.addEventListener('pause', () => updateMusicIcon('⏸️'));
        weddingMusic.addEventListener('ended', () => updateMusicIcon('⏸️'));
    }
}

/**
 * Update backsound player state
 */
function updateBacksoundToggle(isPlaying) {
    const backsoundPlayer = document.getElementById('backsound-player');
    if (backsoundPlayer) {
        if (isPlaying) {
            backsoundPlayer.classList.add('playing');
        } else {
            backsoundPlayer.classList.remove('playing');
        }
    }
}

/**
 * Toggle backsound play/pause
 */
function toggleBacksound() {
    const backsoundAudio = document.getElementById('backsound-audio');

    if (backsoundAudio) {
        if (backsoundAudio.paused) {
            const playPromise = backsoundAudio.play();
            if (playPromise) {
                playPromise.catch(error => {
                    console.warn('Backsound play failed:', error);
                });
            }
        } else {
            backsoundAudio.pause();
        }
    }
}

/**
 * Update music button icon (for backward compatibility)
 */
function updateMusicIcon(icon) {
    const musicButton = document.getElementById('music-toggle');
    if (musicButton && musicButton.textContent !== icon) {
        musicButton.textContent = icon;
    }
}

// Legacy function for backward compatibility
window.toggleBacksound = toggleBacksound;

// Global toggle function for wedding music
window.toggleMusic = function() {
    const weddingMusic = document.getElementById('wedding-music');

    if (weddingMusic) {
        if (weddingMusic.paused) {
            const playPromise = weddingMusic.play();
            if (playPromise) {
                playPromise.catch(error => {
                    console.warn('Music play failed:', error);
                });
            }
        } else {
            weddingMusic.pause();
        }
    }
};