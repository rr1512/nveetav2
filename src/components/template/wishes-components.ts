/**
 * Wishes Components Module
 * Centralized wishes components for template engine
 */

// Get wishes list HTML component
export function getWishesListHTML(_data: Record<string, unknown>): string {

  return `
    <div class="wishes-section" style="width: 100%;">
      <!-- Wishes Container -->
      <div id="wishes-container">
        <!-- Loading State -->
        <div id="loading-wishes" style="text-align: center; padding: 20px; color: #666;">
          Memuat ucapan...
        </div>

        <!-- No Wishes State -->
        <div id="no-wishes" style="display: none; text-align: center; padding: 20px; color: #666;">
          Belum ada ucapan dari tamu undangan, Jadilah yang pertama!
        </div>

        <!-- Error State -->
        <div id="error-wishes" style="display: none; text-align: center; padding: 20px; color: #e74c3c;">
          Gagal memuat ucapan
          <br>
          <button id="retry-wishes-btn" style="margin-top: 10px; padding: 8px 16px; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">
            Coba Lagi
          </button>
        </div>

        <!-- Wishes List Container -->
        <div id="wishes-list" style="display: none; display: grid; grid-template-columns: 1fr; gap: 8px;">
          <!-- Wishes will be injected here -->
        </div>

        <!-- Loading indicator for infinite scroll -->
        <div id="wishes-loading-more" style="display: none; text-align: center; padding: 10px; color: #666; font-size: 14px;">
          Memuat lebih banyak...
        </div>

        <!-- Wish Template (hidden, used for cloning) -->
        <template id="wish-template">
          <div class="wish-item" style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-left: 3px solid #667eea;">
            <div class="wish-header" style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <div class="wish-avatar" style="width: 35px; height: 35px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 14px;">
                <!-- Avatar initial will be injected here -->
              </div>
              <div class="wish-info" style="flex: 1;">
                <div class="wish-name" style="font-weight: bold; color: #333; font-size: 14px;">
                  <!-- Guest name will be injected here -->
                </div>
                <div class="wish-meta" style="font-size: 11px; color: #666; display: flex; align-items: center; gap: 4px;">
                  <span class="wish-time-icon">🕐</span>
                  <span class="wish-time"><!-- Human readable time will be injected here --></span>
                  <span class="wish-edited" style="color: #888; font-size: 10px; display: none;">(diedit)</span>
                </div>
              </div>
            </div>
            <div class="wish-message" style="color: #555; line-height: 1.5; font-style: italic; font-size: 14px;">
              <!-- Wish message will be injected here -->
            </div>
          </div>
        </template>
      </div>
    </div>
  `
}