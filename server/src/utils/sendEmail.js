import { Resend } from "resend";
import logger from "./logger.js";

let resendClient;

const getClient = () => {
    if (!resendClient) {
        resendClient = new Resend(process.env.RESEND_API_KEY);
    }
    return resendClient;
};

const sendEmail = async ({ email, subject, message, html }) => {
    try {
        const { error } = await getClient().emails.send({
            from: process.env.EMAIL_FROM,
            to: email,
            subject,
            text: message,
            html,
        });

        if (error) {
            throw new Error(error.message || "Resend API returned an error");
        }
    } catch (error) {
        logger.error({ err: error, to: email }, "Failed to send email");
        throw error;
    }
};

export default sendEmail;
