/**
 * RSVP Components Module
 * Centralized RSVP components for template engine
 */

interface Guest {
  name?: string;
  [key: string]: unknown;
}

// Get RSVP form HTML component
export function getRSVPFormHTML(data: Record<string, unknown>): string {
  const invitationId = data.invitation_id || ''
  const guestName = (data.guest as Guest)?.name || ''

  // Simple styling - bisa dikustomisasi manual di template

  return `
    <div class="rsvp-section" style="width: 100%;">
      <form id="rsvp-form" data-invitation-id="${invitationId}">

        <!-- Guest Name -->
        <div style="margin-bottom: 20px;">
          <input
            type="text"
            id="rsvp-guest-name"
            name="guest_name"
            required
            placeholder="Nama Lengkap"
            value="${guestName}"
            style="width: 100%; padding: 16px; font-size: 14px; border: 1px solid #e1e5e9; border-radius: 4px; line-height: 1.4;"
          />
        </div>

        <!-- Attendance Status -->
        <div style="margin-bottom: 20px;">
          <select
            id="rsvp-attendance-status"
            name="attendance_status"
            required
            style="width: 100%; padding: 16px; font-size: 14px; background: white; border: 1px solid #e1e5e9; border-radius: 4px; line-height: 1.4;"
          >
            <option value="" disabled selected>Konfirmasi Kehadiran</option>
            <option value="confirmed">Akan Hadir</option>
            <option value="declined">Tidak Bisa Hadir</option>
            <option value="pending">Ragu-ragu</option>
          </select>
        </div>

        <!-- Number of Guests (hidden by default) -->
        <div id="guests-section" style="margin-bottom: 20px; display: none;">
          <select
            id="rsvp-number-guests"
            name="number_of_guests"
            style="width: 100%; padding: 16px; font-size: 14px; border: 1px solid #e1e5e9; border-radius: 4px; line-height: 1.4;"
          >
            <option value="1">1 orang</option>
            <option value="2">2 orang</option>
            <option value="3">3 orang</option>
            <option value="4">4 orang</option>
            <option value="5">5 orang</option>
          </select>
        </div>

        <!-- Message -->
        <div style="margin-bottom: 25px;">
          <textarea
            id="rsvp-message"
            name="message"
            rows="4"
            placeholder="Tuliskan ucapan atau doa untuk mempelai"
            style="width: 100%; padding: 16px; font-size: 14px; resize: none; border: 1px solid #e1e5e9; border-radius: 4px; min-height: 80px;"
          ></textarea>
        </div>

        <!-- Submit Button -->
        <div style="text-align: center;">
          <button
            type="submit"
            style="width: 100%; padding: 12px 30px; font-size: 16px; font-weight: bold; cursor: pointer; background: #000; color: #fff; border: none; border-radius: 4px;"
          >
            Kirim RSVP
          </button>
        </div>
      </form>
    </div>
  `
}