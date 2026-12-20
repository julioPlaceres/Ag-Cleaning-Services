const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const OWNER_EMAIL = import.meta.env.VITE_OWNER_EMAIL || 'cafecitocondios7@gmail.com';

export const isEmailJsConfigured = Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

/**
 * Non-blocking owner quote notification via EmailJS REST API.
 * Gracefully logs and resolves when EmailJS credentials are not configured.
 */
export async function sendQuoteNotificationToOwner(quote) {
  const payload = {
    to_email: OWNER_EMAIL,
    customer_name: quote.customerName || 'Customer',
    customer_email: quote.customerEmail || 'Not provided',
    customer_address: quote.customerAddress || 'Syracuse Area, NY',
    service_name: quote.serviceName,
    estimated_total: `$${quote.total}`,
    summary: quote.summaryText,
    submitted_at: new Date().toLocaleString(),
  };

  if (!isEmailJsConfigured) {
    console.info('[AG Cleaning EmailJS] Quote submitted in Firestore (EmailJS env vars not configured):', payload);
    return {
      ok: true,
      mode: 'saved',
      message: 'Quote submitted to owner dashboard.',
    };
  }

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        template_params: payload,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn('[EmailJS] Notification request returned non-OK:', errorText);
      return {
        ok: false,
        mode: 'live',
        message: 'Quote saved to Firestore, but email notification could not be delivered.',
      };
    }

    return {
      ok: true,
      mode: 'live',
      message: 'Quote submitted and owner notified via email.',
    };
  } catch (err) {
    console.warn('[EmailJS] Network error (quote remains saved in Firestore):', err);
    return {
      ok: false,
      mode: 'offline',
      message: 'Quote saved offline and will sync to Firestore when reconnected.',
    };
  }
}
