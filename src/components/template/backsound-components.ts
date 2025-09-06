/**
 * Backsound Player Components Module
 * Centralized backsound player components for template engine
 */

// Get centralized backsound player HTML component
export function getBacksoundPlayerHTML(data: Record<string, unknown>): string {
  const backsound = data.backsound;

  // Handle both object format and string format
  let backsoundUrl: string;
  let backsoundTitle: string;

  if (typeof backsound === 'string') {
    backsoundUrl = backsound;
    backsoundTitle = 'Wedding Backsound';
  } else if (backsound && typeof backsound === 'object' && 'url' in backsound) {
    backsoundUrl = (backsound as { url: string }).url;
    backsoundTitle = (backsound as { title?: string }).title || 'Wedding Backsound';
  } else {
    return '';
  }

  if (!backsoundUrl) {
    return '';
  }

  const html = `
    <!-- Backsound Player - Simple Style -->
    <div id="backsound-player" style="position: fixed; bottom: 20px; left: 20px; width: 60px; height: 60px; z-index: 10000; cursor: pointer; opacity: 0; transform: translateY(100px); transition: all 0.5s ease;">
      <!-- Simple Black Circle with Lines -->
      <div class="vinyl-record" style="width: 100%; height: 100%; border-radius: 50%; background: #000; position: relative; transition: all 0.3s ease; display: flex; align-items: center; justify-content: center; border: 1px solid #333;">

        <!-- Music Icon -->
        <div id="music-icon" style="font-size: 18px; color: #fff; position: relative; z-index: 2;">
          🎵
        </div>

        <!-- Decorative Curved Lines -->
        <svg style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 1;" viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="22" fill="none" stroke="#333" stroke-width="0.5" opacity="0.6"/>
          <circle cx="30" cy="30" r="18" fill="none" stroke="#333" stroke-width="0.5" opacity="0.4"/>
        </svg>
      </div>

      <!-- Hidden Audio Element -->
      <audio id="backsound-audio" loop preload="metadata">
        <source src="${backsoundUrl}" type="audio/mpeg">
        <source src="${backsoundUrl}" type="audio/wav">
        Your browser does not support the audio element.
      </audio>

      <style>
        #backsound-player {
          position: fixed !important;
          bottom: 20px !important;
          left: 20px !important;
          z-index: 10000 !important;
        }

        #backsound-player.show {
          opacity: 1 !important;
          transform: translateY(0) !important;
        }

        #backsound-player:hover {
          transform: scale(1.05) translateY(0) !important;
        }

        .vinyl-record {
          animation: spin 8s linear infinite;
          animation-play-state: paused;
        }

        #backsound-player.playing .vinyl-record {
          animation-play-state: running;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* No pulse animation for music icon */

        /* Mobile responsive */
        @media (max-width: 768px) {
          #backsound-player {
            width: 48px !important;
            height: 48px !important;
            bottom: 15px !important;
            left: 15px !important;
          }
        }
      </style>
    </div>
  `;

  return html;
}