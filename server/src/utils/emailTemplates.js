const BRAND_NAME = "AtoZ KWT";
const BRAND_COLOR = "#6b3fa0";
const BRAND_COLOR_SOFT = "#f3edf9";

export const verificationEmailTemplate = ({ code, minutes = 10 }) => {
    const subject = `${code} is your ${BRAND_NAME} verification code`;

    const text = `Your ${BRAND_NAME} verification code is: ${code}

    This code expires in ${minutes} minutes.

    If you did not request this, you can safely ignore this email.

    - The ${BRAND_NAME} Team`;

        const html = `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="light" />
        <title>${subject}</title>
    </head>
    <body style="margin:0;padding:0;background-color:#f4f4f5;">
        
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
            Your verification code is ${code}. It expires in ${minutes} minutes.
        </div>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f4f5;padding:32px 12px;">
            <tr>
                <td align="center">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:480px;background-color:#ffffff;border-radius:16px;overflow:hidden;">

                        <!-- Header -->
                        <tr>
                            <td align="center" style="background-color:${BRAND_COLOR};padding:28px 24px;">
                                <span style="font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:700;letter-spacing:0.5px;color:#ffffff;">
                                    ${BRAND_NAME}
                                </span>
                            </td>
                        </tr>

                        <!-- Body -->
                        <tr>
                            <td style="padding:36px 32px 12px 32px;font-family:Arial,Helvetica,sans-serif;">
                                <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.3;color:#111827;">
                                    Verify your email
                                </h1>
                                <p style="margin:0;font-size:15px;line-height:1.6;color:#4b5563;">
                                    Enter this code on the website to finish signing in.
                                </p>
                            </td>
                        </tr>

                        <!-- Code box -->
                        <tr>
                            <td align="center" style="padding:20px 32px 8px 32px;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                    <tr>
                                        <td align="center" style="background-color:${BRAND_COLOR_SOFT};border:2px dashed ${BRAND_COLOR};border-radius:12px;padding:22px 8px;">
                                            <span style="display:inline-block;font-family:'Courier New',Courier,monospace;font-size:38px;line-height:1;font-weight:700;letter-spacing:10px;color:${BRAND_COLOR};-webkit-user-select:all;user-select:all;">${code}</span>
                                        </td>
                                    </tr>
                                </table>
                                <p style="margin:12px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#9ca3af;">
                                    Tap and hold the code to copy it
                                </p>
                            </td>
                        </tr>

                        <!-- Expiry -->
                        <tr>
                            <td style="padding:20px 32px 32px 32px;font-family:Arial,Helvetica,sans-serif;">
                                <p style="margin:0;font-size:14px;line-height:1.6;color:#4b5563;text-align:center;">
                                    This code expires in <strong style="color:#111827;">${minutes} minutes</strong>.
                                </p>
                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td style="border-top:1px solid #e5e7eb;padding:20px 32px;font-family:Arial,Helvetica,sans-serif;">
                                <p style="margin:0;font-size:12px;line-height:1.6;color:#9ca3af;text-align:center;">
                                    If you did not request this code, you can safely ignore this email. Never share this code with anyone.
                                </p>
                            </td>
                        </tr>
                    </table>

                    <p style="margin:16px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#9ca3af;">
                        &copy; ${new Date().getFullYear()} ${BRAND_NAME}
                    </p>
                </td>
            </tr>
        </table>
    </body>
    </html>`;

    return { subject, text, html };
};

export const orderConfirmationEmailTemplate = ({
    orderNumber,
    orderId,
    totalPrice,
    currency = "KWD",
    paymentMethod,
    deliveryType,
    scheduledDate,
    scheduledTimeSlot,
    customerName,
}) => {
    const displayOrderId = orderNumber || orderId || "N/A";
    const paymentLabel =
        paymentMethod === "cash_on_delivery"
            ? "Cash on delivery"
            : paymentMethod === "online"
              ? "Online payment"
              : "Payment";

    const deliveryLabel =
        deliveryType === "scheduled"
            ? `Scheduled delivery${scheduledDate ? ` on ${scheduledDate}` : ""}${scheduledTimeSlot ? ` (${scheduledTimeSlot})` : ""}`
            : "Deliver as soon as possible";

    const totalLabel =
        typeof totalPrice === "number" && Number.isFinite(totalPrice)
            ? `${totalPrice.toFixed(3)} ${currency}`
            : null;

    const subject = `Order confirmation - ${displayOrderId} | ${BRAND_NAME}`;

    const text = `Thank you for your order${customerName ? `, ${customerName}` : ""}.

Your order has been received successfully.

Order ID: ${displayOrderId}
${totalLabel ? `Total: ${totalLabel}\n` : ""}Payment method: ${paymentLabel}
Delivery: ${deliveryLabel}

We will keep you updated on the status of your order.

- The ${BRAND_NAME} Team`;

    const html = `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="light" />
        <title>${subject}</title>
    </head>
    <body style="margin:0;padding:0;background-color:#f4f4f5;">
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
            Your ${BRAND_NAME} order ${displayOrderId} has been received.
        </div>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f4f5;padding:32px 12px;">
            <tr>
                <td align="center">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;">
                        <tr>
                            <td align="center" style="background-color:${BRAND_COLOR};padding:28px 24px;">
                                <span style="font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:700;letter-spacing:0.5px;color:#ffffff;">
                                    ${BRAND_NAME}
                                </span>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:36px 32px 16px 32px;font-family:Arial,Helvetica,sans-serif;">
                                <h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.3;color:#111827;">
                                    Order confirmed
                                </h1>
                                <p style="margin:0;font-size:15px;line-height:1.7;color:#4b5563;">
                                    Thank you${customerName ? `, <strong style="color:#111827;">${customerName}</strong>` : ""}. We’ve received your order successfully and it is now being processed.
                                </p>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:8px 32px 8px 32px;font-family:Arial,Helvetica,sans-serif;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${BRAND_COLOR_SOFT};border:1px solid #f3d5d1;border-radius:12px;">
                                    <tr>
                                        <td style="padding:18px 20px;">
                                            <p style="margin:0 0 6px 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#6b7280;">
                                                Order ID
                                            </p>
                                            <p style="margin:0;font-size:24px;line-height:1.2;font-weight:700;color:${BRAND_COLOR};font-family:'Courier New',Courier,monospace;">
                                                ${displayOrderId}
                                            </p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:16px 32px 28px 32px;font-family:Arial,Helvetica,sans-serif;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #e5e7eb;border-radius:12px;">
                                    ${totalLabel ? `
                                    <tr>
                                        <td style="padding:14px 16px;font-size:14px;color:#6b7280;border-bottom:1px solid #e5e7eb;">Total</td>
                                        <td align="right" style="padding:14px 16px;font-size:14px;font-weight:700;color:#111827;border-bottom:1px solid #e5e7eb;">${totalLabel}</td>
                                    </tr>` : ""}
                                    <tr>
                                        <td style="padding:14px 16px;font-size:14px;color:#6b7280;border-bottom:1px solid #e5e7eb;">Payment method</td>
                                        <td align="right" style="padding:14px 16px;font-size:14px;font-weight:600;color:#111827;border-bottom:1px solid #e5e7eb;">${paymentLabel}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding:14px 16px;font-size:14px;color:#6b7280;">Delivery</td>
                                        <td align="right" style="padding:14px 16px;font-size:14px;font-weight:600;color:#111827;">${deliveryLabel}</td>
                                    </tr>
                                </table>
                                <p style="margin:18px 0 0 0;font-size:14px;line-height:1.7;color:#4b5563;">
                                    Please keep this Order ID for your reference. If you need help with your order, contact us and share this ID so we can assist you quickly.
                                </p>
                            </td>
                        </tr>

                        <tr>
                            <td style="border-top:1px solid #e5e7eb;padding:20px 32px;font-family:Arial,Helvetica,sans-serif;">
                                <p style="margin:0;font-size:12px;line-height:1.6;color:#9ca3af;text-align:center;">
                                    This is an automated confirmation email from ${BRAND_NAME}.
                                </p>
                            </td>
                        </tr>
                    </table>

                    <p style="margin:16px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#9ca3af;">
                        &copy; ${new Date().getFullYear()} ${BRAND_NAME}
                    </p>
                </td>
            </tr>
        </table>
    </body>
    </html>`;

    return { subject, text, html };
};
