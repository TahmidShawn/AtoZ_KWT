import mongoose from "mongoose";
import Payment from "../models/payment.model.js";
import Order from "../models/order.model.js";
import Cart from "../models/cart.model.js";
import Cake from "../models/cake.model.js";
import logger from "../utils/logger.js";
import sendEmail from "../utils/sendEmail.js";
import { orderConfirmationEmailTemplate } from "../utils/emailTemplates.js";

const roundKwd = (value) => Math.round((value + Number.EPSILON) * 1000) / 1000;


export const markPaymentAsPaid = async ({ paymentId, transaction, amount }) => {
    const session = await mongoose.startSession();

    let result = "ignored";
    let transitionedToPaid = false;
    let confirmationEmailData = null;

    try {
        await session.withTransaction(async () => {
            const payment = await Payment.findById(paymentId).session(session);

            if (!payment) {
                throw new Error("Payment not found");
            }

            if (payment.status === "paid") {
                result = "already_paid";
                return;
            }

            if (payment.status !== "pending") {
                result = "ignored";
                return;
            }

            if (transaction?.Status !== "SUCCESS") {
                result = "ignored";
                return;
            }

            const order = await Order.findById(payment.order).session(session);

            if (!order) {
                throw new Error("Order not found");
            }

            const transactionAmount = Number(
                amount ?? transaction.Amount?.ValueInPayCurrency,
            );

            if (!Number.isFinite(transactionAmount)) {
                throw new Error("Payment amount is missing");
            }

            const expectedAmount = roundKwd(Number(payment.amount));
            const actualAmount = roundKwd(transactionAmount);
            const orderTotal = roundKwd(Number(order.totalPrice));

            // Amount mismatch is logged for investigation but does NOT block
            // payment completion. Any amount paid via MyFatoorah is accepted —
            // there is no minimum or exact-amount requirement.
            if (
                Math.abs(actualAmount - expectedAmount) > 0.001 ||
                Math.abs(orderTotal - expectedAmount) > 0.001
            ) {
                logger.warn(
                    {
                        paymentId,
                        orderId: order._id,
                        expectedAmount,
                        actualAmount,
                        orderTotal,
                        paymentAmount: payment.amount,
                        transactionAmount,
                    },
                    "[markPaymentAsPaid] amount mismatch — accepting payment anyway",
                );
            }

            if (transaction.PaymentId) {
                const existingTransactionIndex = payment.transactions.findIndex(
                    (item) => item.paymentId === transaction.PaymentId,
                );

                const transactionData = {
                    paymentId: transaction.PaymentId,
                    transactionId: transaction.Id,
                    referenceId: transaction.ReferenceId,
                    status: transaction.Status,
                    paymentMethod: transaction.PaymentMethod,
                    amount: transactionAmount,
                    errorCode: transaction.Error?.Code,
                    errorMessage: transaction.Error?.Message,
                    processedAt: transaction.TransactionDate
                        ? new Date(transaction.TransactionDate)
                        : new Date(),
                };

                if (existingTransactionIndex === -1) {
                    payment.transactions.push(transactionData);
                } else {
                    payment.transactions[existingTransactionIndex] =
                        transactionData;
                }
            }

            if (
                order.paymentStatus !== "pending" ||
                order.orderStatus !== "pending"
            ) {
                if (order.paymentStatus === "paid") {
                    payment.status = "paid";
                    payment.paidAt = payment.paidAt || new Date();

                    await payment.save({ session });

                    result = "already_paid";

                    return;
                }

                result = "ignored";
                return;
            }

            payment.status = "paid";
            payment.paidAt = payment.paidAt || new Date();

            order.paymentStatus = "paid";
            order.orderStatus = "confirmed";

            order.statusHistory.push({
                status: "confirmed",
                note: "Payment received, order confirmed",
            });

            await payment.save({ session });
            await order.save({ session });

            if (order.user) {
                await Cart.updateOne(
                    {
                        user: order.user,
                    },
                    {
                        $pull: {
                            items: {
                                cake: {
                                    $in: order.items.map((item) => item.cake),
                                },
                            },
                            addOns: {
                                addOn: {
                                    $in: order.addOns.map((item) => item.addOn),
                                },
                            },
                        },
                    },
                    { session },
                );
            }

            result = "paid";
            transitionedToPaid = true;
            confirmationEmailData = {
                email: order.customerEmail,
                orderNumber: order.orderNumber,
                orderId: order._id?.toString?.() || order._id,
                totalPrice: order.totalPrice,
                currency: "KWD",
                paymentMethod: order.paymentMethod,
                deliveryType: order.deliveryType,
                scheduledTimeSlot: order.scheduledTimeSlot,
                customerName: order.shippingAddress?.fullName,
            };
        });
    } finally {
        await session.endSession();
    }

    if (transitionedToPaid && confirmationEmailData?.email) {
        try {
            const { subject, text, html } = orderConfirmationEmailTemplate({
                orderNumber: confirmationEmailData.orderNumber,
                orderId: confirmationEmailData.orderId,
                totalPrice: confirmationEmailData.totalPrice,
                currency: confirmationEmailData.currency,
                paymentMethod: confirmationEmailData.paymentMethod,
                deliveryType: confirmationEmailData.deliveryType,
                scheduledTimeSlot: confirmationEmailData.scheduledTimeSlot,
                customerName: confirmationEmailData.customerName,
            });

            await sendEmail({
                email: confirmationEmailData.email,
                subject,
                message: text,
                html,
            });
        } catch (error) {
            logger.error(
                { err: error, orderId: confirmationEmailData.orderId },
                "Failed to send online order confirmation email",
            );
        }
    }

    return result;
};

export const releaseStockForExpiredPayment = async ({ paymentId, reason }) => {
    const session = await mongoose.startSession();

    let result = "ignored";

    try {
        await session.withTransaction(async () => {
            const payment = await Payment.findById(paymentId).session(session);

            if (!payment) {
                throw new Error("Payment not found");
            }

            if (payment.status !== "pending") {
                result = "ignored";
                return;
            }

            const order = await Order.findById(payment.order).session(session);

            if (!order) {
                throw new Error("Order not found");
            }

            if (
                order.paymentStatus !== "pending" ||
                order.orderStatus !== "pending"
            ) {
                result = "ignored";
                return;
            }

            for (const item of order.items) {
                const stockUpdate = await Cake.updateOne(
                    {
                        _id: item.cake,
                    },
                    {
                        $inc: {
                            stock: item.quantity,
                        },
                    },
                    { session },
                );

                if (stockUpdate.modifiedCount !== 1) {
                    throw new Error(
                        `Failed to restore stock for cake ${item.cake}`,
                    );
                }
            }

            payment.status = "expired";

            order.paymentStatus = "failed";
            order.orderStatus = "cancelled";
            order.cancelledAt = new Date();
            order.cancellationReason = reason || "Payment expired";

            order.statusHistory.push({
                status: "cancelled",
                note: "Order cancelled because payment expired",
            });

            await payment.save({ session });
            await order.save({ session });

            result = "expired";
        });
    } finally {
        await session.endSession();
    }

    return result;
};
