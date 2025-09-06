/**
 * Gallery Components Module
 * Modular gallery components for template engine
 */

interface GalleryPhoto {
  url?: string;
  title?: string;
  [key: string]: unknown;
}

interface GalleryVideo {
  url?: string;
  title?: string;
  [key: string]: unknown;
}

interface GalleryData {
  photos?: GalleryPhoto[];
  videos?: GalleryVideo[];
  [key: string]: unknown;
}

// Get gallery foto HTML component
export function getGalleryFotoHTML(data: Record<string, unknown>): string {
  const gallery = data.gallery as GalleryData;

  if (!gallery || !gallery.photos || gallery.photos.length === 0) {
    return '';
  }

  return `
    <div class="gallery-foto-section" style="margin: 8px 8px;">
      <div class="gallery-foto-masonry" style="column-count: 2; column-gap: 8px; column-fill: balance; opacity: 0; transition: opacity 0.5s ease;" data-gallery-photos='${JSON.stringify(gallery.photos || [])}'>
        ${gallery.photos.map((photo: GalleryPhoto, index: number) => `
          <div class="gallery-foto-item masonry-item" style="break-inside: avoid; margin-bottom: 8px; overflow: hidden; border-radius: 4px; cursor: pointer; transition: all 0.3s ease; position: relative; animation: fadeInUp 0.6s ease ${index * 0.1}s both;" onclick="openLightbox(this.querySelector('.gallery-image'))">
            <img
              src="${photo.url || photo}"
              alt="Gallery photo ${index + 1}"
              class="gallery-image"
              data-src="${photo.url || photo}"
              data-title="${photo.title || `Gallery Image ${index + 1}`}"
              data-index="${index}"
              style="width: 100%; display: block; border-radius: 4px; transition: all 0.3s ease;"
              onload="adjustMasonryItem(this)"
              onmouseover="this.style.transform='scale(1.02)'"
              onmouseout="this.style.transform='scale(1)'"
            />
            <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: linear-gradient(45deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.1) 100%); opacity: 0; transition: opacity 0.3s ease; border-radius: 4px; pointer-events: none;"></div>
          </div>
        `).join('')}
      </div>

      <style>
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .gallery-foto-masonry {
          opacity: 0;
          animation: masonryFadeIn 0.8s ease 0.2s forwards;
        }

        @keyframes masonryFadeIn {
          to { opacity: 1; }
        }

        /* Responsive masonry columns */
        @media (min-width: 768px) {
          .gallery-foto-masonry {
            column-count: 3 !important;
            column-gap: 8px !important;
          }
        }
      </style>

      <script>
        // Initialize masonry after images load
        document.addEventListener('DOMContentLoaded', function() {
          setTimeout(function() {
            if (typeof initializeMasonry === 'function') {
              initializeMasonry();
            }
          }, 100);
        });
      </script>
    </div>
  `;
}

// Get gallery video HTML component
export function getGalleryVideoHTML(data: Record<string, unknown>): string {
  const gallery = data.gallery as GalleryData;

  if (!gallery || !gallery.videos || gallery.videos.length === 0) {
    return '';
  }

  return `
    <div class="gallery-video-section" style="margin: 8px 8px;">
      <div class="gallery-video-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 8px;">
        ${gallery.videos.map((video: GalleryVideo, index: number) => `
          <div class="gallery-video-item" style="overflow: hidden; border-radius: 4px;">
            <div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden;">
              <iframe
                src="${video.url || video}"
                style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; border-radius: 4px;"
                allowfullscreen
                title="Gallery video ${index + 1}"
              ></iframe>
              <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.7); color: white; padding: 15px; border-radius: 50%; font-size: 20px; cursor: pointer;" onclick="openVideoLightbox('${video.url || video}')">
                ▶️
              </div>
            </div>
            ${video.title ? `<div style="padding: 10px; background: white;"><h4 style="margin: 0; font-size: 16px;">${video.title}</h4></div>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// Export all gallery components
export const galleryComponents = {
  getGalleryFotoHTML,
  getGalleryVideoHTML
};