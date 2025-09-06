/**
 * Lightbox Components Module
 * Centralized lightbox modal components for template engine
 */

// Get centralized lightbox modal HTML component
export function getLightboxModalHTML(): string {
  return `
    <!-- Centralized Lightbox Modal -->
    <div id="lightbox-modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); z-index: 10000; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s ease; padding: 20px; box-sizing: border-box;">
      <div id="lightbox-content" style="max-width: 100%; max-height: 100%; position: relative; display: flex; align-items: center; justify-content: center;">

        <!-- Close Button - Fixed di kanan atas layar -->
        <button onclick="closeLightbox()" style="position: fixed; top: 20px; right: 20px; background: rgba(255,255,255,0.2); color: white; border: none; width: 40px; height: 40px; border-radius: 50%; font-size: 24px; cursor: pointer; display: flex; align-items: center; justify-content: center; z-index: 10001;">×</button>

        <!-- Navigation Buttons - Mepet kiri dan kanan layar -->
        <button id="prev-btn" onclick="navigateImage(-1)" style="position: fixed; left: 20px; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,0.2); color: white; border: none; width: 50px; height: 50px; border-radius: 50%; font-size: 24px; cursor: pointer; display: flex; align-items: center; justify-content: center;">‹</button>
        <button id="next-btn" onclick="navigateImage(1)" style="position: fixed; right: 20px; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,0.2); color: white; border: none; width: 50px; height: 50px; border-radius: 50%; font-size: 24px; cursor: pointer; display: flex; align-items: center; justify-content: center;">›</button>

        <!-- Image Container -->
        <div id="lightbox-image-container" style="display: none; max-width: 100%; max-height: 100%;">
          <img id="lightbox-image" src="" alt="" style="max-width: calc(100vw - 40px); max-height: calc(100vh - 40px); width: auto; height: auto; object-fit: contain; border-radius: 8px; box-shadow: 0 10px 40px rgba(0,0,0,0.5);" />
        </div>

        <style>
          /* Lightbox responsive styles */
          #lightbox-modal {
            padding: 20px;
          }

          #lightbox-image {
            display: block;
            margin: 0 auto;
          }

          /* Mobile responsive */
          @media (max-width: 768px) {
            #lightbox-modal {
              padding: 10px;
            }

            #lightbox-image {
              max-width: calc(100vw - 20px);
              max-height: calc(100vh - 20px);
            }
          }
        </style>

        <!-- Video Container -->
        <div id="lightbox-video-container" style="display: none;">
          <div style="position: relative; width: 100%; height: 0; padding-bottom: 56.25%; background: black; border-radius: 8px; overflow: hidden;">
            <iframe id="lightbox-video" src="" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none;" allowfullscreen></iframe>
          </div>
        </div>
      </div>
    </div>
  `;
}