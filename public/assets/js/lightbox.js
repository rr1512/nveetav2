/**
 * Lightbox Gallery for Wedding Invitations
 * This script handles image gallery lightbox functionality
 */

let currentImageIndex = 0;
let galleryImages = [];

/**
 * Initialize gallery images array from data attributes
 */
function initializeGallery() {
    galleryImages = [];
    const galleryImagesEls = document.querySelectorAll('.gallery-image');

    galleryImagesEls.forEach((img, index) => {
        const src = img.getAttribute('data-src') || img.src;
        const title = img.getAttribute('data-title') || `Gallery Image ${index + 1}`;

        if (src) {
            galleryImages.push({
                url: src,
                title: title
            });
        }
    });

}

/**
 * Open lightbox for images
 */
function openLightbox(imageElement) {
    if (!imageElement) return;

    initializeGallery();

    const modal = document.getElementById('lightbox-modal');
    const imageContainer = document.getElementById('lightbox-image-container');
    const videoContainer = document.getElementById('lightbox-video-container');
    const img = document.getElementById('lightbox-image');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    if (!modal || !img) {
        console.error('Lightbox elements not found');
        return;
    }

    const imageUrl = imageElement.getAttribute('data-src') || imageElement.src;
    const title = imageElement.getAttribute('data-title') || 'Gallery Image';

    // Find index in gallery array
    const galleryIndex = galleryImages.findIndex(item => item.url === imageUrl);
    currentImageIndex = galleryIndex >= 0 ? galleryIndex : 0;

    // Show image container, hide video container
    if (imageContainer) imageContainer.style.display = 'block';
    if (videoContainer) videoContainer.style.display = 'none';

    // Set image
    img.src = imageUrl;

    // Show/hide navigation buttons
    if (prevBtn) prevBtn.style.display = galleryImages.length > 1 ? 'flex' : 'none';
    if (nextBtn) nextBtn.style.display = galleryImages.length > 1 ? 'flex' : 'none';

    // Show modal with animation
    modal.style.display = 'flex';
    setTimeout(() => {
        modal.style.opacity = '1';
    }, 10);

    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    // Add keyboard navigation
    document.addEventListener('keydown', handleKeyPress);

}

/**
 * Open lightbox for videos
 */
function openVideoLightbox(videoUrl) {
    if (!videoUrl) return;

    const modal = document.getElementById('lightbox-modal');
    const imageContainer = document.getElementById('lightbox-image-container');
    const videoContainer = document.getElementById('lightbox-video-container');
    const video = document.getElementById('lightbox-video');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    if (!modal || !video) {
        console.error('Lightbox video elements not found');
        return;
    }

    // Show video container, hide image container
    if (videoContainer) videoContainer.style.display = 'block';
    if (imageContainer) imageContainer.style.display = 'none';

    // Set video source
    video.src = videoUrl;

    // Hide navigation buttons for videos
    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';

    // Show modal
    modal.style.display = 'flex';
    setTimeout(() => {
        modal.style.opacity = '1';
    }, 10);

    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    // Add escape key handler
    document.addEventListener('keydown', handleKeyPress);

}

/**
 * Close lightbox
 */
function closeLightbox() {
    const modal = document.getElementById('lightbox-modal');
    const video = document.getElementById('lightbox-video');

    if (!modal) return;

    modal.style.opacity = '0';
    setTimeout(() => {
        modal.style.display = 'none';
        // Stop video when closing
        if (video) video.src = '';
    }, 300);

    // Restore body scroll
    document.body.style.overflow = 'auto';

    // Remove keyboard event listener
    document.removeEventListener('keydown', handleKeyPress);

}

/**
 * Navigate images
 */
function navigateImage(direction) {
    if (galleryImages.length === 0) return;

    currentImageIndex += direction;

    if (currentImageIndex < 0) {
        currentImageIndex = galleryImages.length - 1;
    } else if (currentImageIndex >= galleryImages.length) {
        currentImageIndex = 0;
    }

    const image = galleryImages[currentImageIndex];
    const img = document.getElementById('lightbox-image');

    if (img && image) {
        img.src = image.url;
    }

}

/**
 * Handle keyboard navigation
 */
function handleKeyPress(event) {
    switch(event.key) {
        case 'Escape':
            closeLightbox();
            break;
        case 'ArrowLeft':
            if (galleryImages.length > 1) navigateImage(-1);
            break;
        case 'ArrowRight':
            if (galleryImages.length > 1) navigateImage(1);
            break;
    }
}

/**
 * Initialize lightbox functionality
 */
document.addEventListener('DOMContentLoaded', function() {

    // Initialize gallery if exists
    if (typeof initializeGallery === 'function') {
        initializeGallery();
    }

    // Add click event listeners to gallery images
    document.addEventListener('click', function(event) {
        const target = event.target;
        if (target && target.classList.contains('gallery-image')) {
            event.preventDefault();
            openLightbox(target);
        }
    });

    // Add click event listener to close lightbox when clicking outside
    const modal = document.getElementById('lightbox-modal');
    if (modal) {
        modal.addEventListener('click', function(event) {
            if (event.target === this) {
                closeLightbox();
            }
        });
    }

});

/**
 * Export functions for use in other scripts
 */
window.LightboxUtils = {
    initializeGallery,
    openLightbox,
    openVideoLightbox,
    closeLightbox,
    navigateImage
};