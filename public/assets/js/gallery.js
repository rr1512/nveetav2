/**
 * Gallery Masonry Layout
 * Handles masonry layout for photo galleries
 */

/**
 * Adjust masonry item height based on image aspect ratio
 */
function adjustMasonryItem(img) {
    // Ensure image is loaded
    if (!img.complete || img.naturalWidth === 0) {
        // If image not loaded yet, wait for it
        img.addEventListener('load', function() {
            adjustMasonryItem(img);
        });
        return;
    }

    // Get image dimensions
    const aspectRatio = img.naturalWidth / img.naturalHeight;

    // Reset any previous styling
    img.style.height = 'auto';
    img.style.minHeight = '';
    img.style.maxHeight = '';

    // Adjust based on aspect ratio for better masonry layout
    if (aspectRatio < 0.6) {
        // Very tall images (portrait)
        img.style.minHeight = '250px';
    } else if (aspectRatio > 1.8) {
        // Very wide images (landscape)
        img.style.maxHeight = '200px';
    } else if (aspectRatio < 0.8) {
        // Tall images
        img.style.minHeight = '200px';
    } else if (aspectRatio > 1.2) {
        // Wide images
        img.style.maxHeight = '250px';
    }

    // Mark image as loaded for masonry tracking
    img.classList.add('loaded');
}

/**
 * Initialize masonry layout for all gallery sections
 */
function initializeMasonry() {
    // Handle responsive column count
    function updateColumnCount() {
        const masonryContainers = document.querySelectorAll('.gallery-foto-masonry');

        masonryContainers.forEach(container => {
            const width = container.offsetWidth;

            // Mobile: 2 columns, Desktop: 3 columns
            if (width < 768) {
                container.style.columnCount = '2';
                container.style.columnGap = '8px';
            } else {
                container.style.columnCount = '3';
                container.style.columnGap = '8px';
            }

            // Ensure bottom alignment with column-fill
            container.style.columnFill = 'balance';
        });
    }

    // Initial setup
    updateColumnCount();

    // Update on window resize
    let resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(updateColumnCount, 250);
    });

    // Process all images that are already loaded
    const allImages = document.querySelectorAll('.gallery-foto-masonry img');
    allImages.forEach(img => {
        if (img.complete && img.naturalWidth > 0) {
            adjustMasonryItem(img);
        } else if (!img.complete) {
            // Handle images that are still loading
            img.addEventListener('load', function() {
                adjustMasonryItem(img);
            });

            // Handle broken images
            img.addEventListener('error', function() {
                console.warn('Failed to load image:', img.src);
                img.style.display = 'none';
            });
        } else {
            // Image is already loaded but hasn't been processed
            adjustMasonryItem(img);
        }
    });

}

/**
 * Reinitialize masonry when new images are added
 */
function reinitializeMasonry() {
    initializeMasonry();
}

/**
 * Initialize on DOM load
 */
document.addEventListener('DOMContentLoaded', function() {
    initializeMasonry();
});

/**
 * Export functions for global use
 */
window.GalleryUtils = {
    initializeMasonry,
    reinitializeMasonry,
    adjustMasonryItem
};
