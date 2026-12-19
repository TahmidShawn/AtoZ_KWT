import { z } from "zod";
import { couponCodeSchema } from "./coupon.validation.js";

const KUWAIT_OFFSET_MS = 3 * 60 * 60 * 1000;
const MAX_SCHEDULE_DAYS = 60;


const KUWAIT_LOCATIONS = {
    Ahmadi: [
        "Ahmadi",
        "Abu Halifa",
        "Al-Fintas",
        "Al-Maqwa",
        "Ali Sabah Al-Salem - Umm Al Hayman",
        "Dhaher",
        "East Al Ahmadi",
        "Eqaila",
        "Fahad Al-Ahmad",
        "Fahaheel",
        "Hadiya",
        "Jaber Al-Ali",
        "Mahboula",
        "Mangaf",
        "Middle of Ahmadi",
        "Mina Abdullah",
        "North Ahmadi",
        "Riqqa",
        "Sabah Al Ahmad 5",
        "Sabah Al Ahmad 6",
        "Sabah Al Ahmad Investment",
        "Sabah Al Ahmad Services",
        "Sabah Al-Ahmad 1",
        "Sabah Al-Ahmad 2",
        "Sabah Al-Ahmad 3",
        "Sabah Al-Ahmad 4",
        "Sabahiya",
        "South of Al Ahmadi",
        "South-Sabahiya",
    ],

    Farwaniya: [
        "Abbasiya",
        "Abdullah Al Mubarak Al Sabah",
        "Abdullah Al-Mubarak - West Jleeb",
        "Abraq Khaitan",
        "Airport",
        "Al-Shadadiya",
        "Andalus",
        "Ardhiya 4",
        "Ardhiya 6",
        "Ardhiya Herafiya",
        "Ardiya Small Industrial",
        "Ardiya Storage Zone",
        "Ashbeliah",
        "Dhajeej",
        "Farwaniya",
        "Firdous",
        "Ishbiliya",
        "Jleeb Al-Shuyoukh",
        "Khaitan",
        "Kuwait International Airport",
        "Omariya",
        "Rabia",
        "Rai",
        "Rehab",
        "Rigai",
        "Sabah Al Nasser",
        "Sabah Al-Salem University City",
        "Sheikh Saad Aviation Terminal",
        "South Abdullah Almubarak",
        "South Khaitan - Exhibits",
        "West Abdullah Al-Mubarak",
    ],

    Hawalli: [
        "Al-Siddeeq",
        "Anjafa",
        "Bayan",
        "Hawalli",
        "Hitteen",
        "Jabriya",
        "Maidan Hawalli",
        "Ministries Area",
        "Mishrif",
        "Mubarak Al-Abdullah",
        "Rumathiya",
        "Salam",
        "Salmiya",
        "Salwa",
        "Shaab",
        "Shuhada",
        "Zahra",
    ],

    Jahra: [
        "Amghara Industrial",
        "Agricultural Sulaibiya",
        "Al Jahraa New Hospital",
        "Jahra",
        "Jahra Industrial 1",
        "Kabd",
        "Naeem",
        "Nahdha",
        "Nasseem",
        "North West Jahra",
        "Old Jahra",
        "Oyoun",
        "Qairawan",
        "Qasr",
        "Saad Al Abdullah",
        "Sulaibiya Agricultural",
        "Sulaibiya Industrial 1",
        "Sulaibiya Industrial 2",
        "Sulaibiya Industrial 3",
        "Sulaibiya Residential",
        "Taima",
        "Waha",
    ],

    "Al Asimah": [
        "Abdulla Al-Salem",
        "Adailiya",
        "Al Amiri Hospital",
        "Al Hamra Tower",
        "Al Soor Gardens - Block 1",
        "Al Soor Gardens - Block 2",
        "Al Soor Gardens - Block 3",
        "Al Soor Gardens - Block 4",
        "Badriya Al-Ahmad Chemo Center",
        "Bneid Al Qar",
        "Crystal Tower",
        "Daiya",
        "Dasma",
        "Dasman",
        "Doha",
        "Faiha",
        "Granada",
        "Health Area",
        "Jaber Al Ahmad",
        "Khaldiya",
        "Kifan",
        "Kuwait City",
        "Mansouriya",
        "Mirqab",
        "Mubarakiya",
        "Nahda",
        "National Bank of Kuwait",
        "North West Al-Sulaibikhat",
        "Nuzha",
        "Qadsiya",
        "Qibla",
        "Qortuba",
        "Rawda",
        "Salhiya",
        "Sawaber",
        "Shamiya",
        "Sharq",
        "Shuwaikh",
        "Shuwaikh Administrative",
        "Shuwaikh Educational",
        "Shuwaikh Industrial 1",
        "Shuwaikh Industrial 2",
        "Shuwaikh Industrial 3",
        "Shuwaikh Medical",
        "Shuwaikh Port",
        "Shuwaikh Residential",
        "Sulaibikhat",
        "Sulaibikhat Cemetery",
        "Surra",
        "Yarmouk",
    ],

    "Mubarak Al-Kabeer": [
        "Abu Ftaira",
        "Abu Hassaniah",
        "Al Masayel",
        "Al Qurain Markets",
        "Al-Adan",
        "Al-Fnaitees",
        "Al-Qurain",
        "Al-Qusour",
        "Messila",
        "Mubarak Al-Kabeer",
        "Sabah Al-Salem",
        "South Wista",
        "Subhan Industrial",
        "West Abu Ftirah Hirafiya",
        "Wista",
    ],
};


const GOVERNORATES = Object.keys(KUWAIT_LOCATIONS);

/* ------------------------------------------------------------------ */
/* DELIVERY TIME SLOTS ("HH:MM-HH:MM", Kuwait time).                   */
/* Keep in sync with the frontend TIME_SLOTS.                          */
/* ------------------------------------------------------------------ */
export const DELIVERY_TIME_SLOTS = [
    "10:00-12:00",
    "12:00-14:00",
    "14:00-16:00",
    "16:00-18:00",
    "18:00-20:00",
    "20:00-22:00",
];

// "YYYY-MM-DD" in Kuwait time (UTC+3)
export const kuwaitDateString = (offsetDays = 0) =>
    new Date(Date.now() + KUWAIT_OFFSET_MS + offsetDays * 86400000)
        .toISOString()
        .slice(0, 10);

const objectId = z
    .string({ error: "ID is required" })
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID");

const extractKuwaitLocalNumber = (value = "") => {
    let digits = String(value).replace(/\D/g, "");

    if (digits.startsWith("00965")) {
        digits = digits.slice(5);
    } else if (digits.startsWith("965") && digits.length === 11) {
        digits = digits.slice(3);
    }

    return digits;
};

const kuwaitPhoneSchema = z
    .string({ error: "Phone number is required" })
    .trim()
    .min(1, "Phone number is required")
    .transform(extractKuwaitLocalNumber)
    .refine((digits) => /^[2-9]\d{7}$/.test(digits), {
        message: "Please enter a valid 8-digit Kuwait phone number",
    })
    .transform((digits) => `+965${digits}`);

const shippingAddressSchema = z
    .object({
        fullName: z
            .string({ error: "Full name is required" })
            .trim()
            .min(1, "Full name is required")
            .max(30, "Full name cannot exceed 30 characters"),

        phone: kuwaitPhoneSchema,

        governorate: z.enum(GOVERNORATES, {
            error: "Please select a valid governorate",
        }),

        // Must belong to the chosen governorate (checked in superRefine below)
        area: z
            .string({ error: "Area is required" })
            .trim()
            .min(1, "Area is required")
            .max(100, "Area cannot exceed 100 characters"),

        block: z.preprocess(
            (value) => (value === "" || value == null ? undefined : value),
            z
                .string()
                .trim()
                .max(50, "Block cannot exceed 50 characters")
                .optional(),
        ),

        street: z.preprocess(
            (value) => (value === "" || value == null ? undefined : value),
            z
                .string()
                .trim()
                .max(150, "Street cannot exceed 150 characters")
                .optional(),
        ),

        building: z.preprocess(
            (value) => (value === "" || value == null ? undefined : value),
            z
                .string()
                .trim()
                .max(50, "Building cannot exceed 50 characters")
                .optional(),
        ),

        apartmentNo: z.preprocess(
            (value) => (value === "" || value == null ? undefined : value),
            z
                .string()
                .trim()
                .max(50, "Apartment number cannot exceed 50 characters")
                .optional(),
        ),

        notes: z.preprocess(
            (value) => (value === "" || value == null ? undefined : value),
            z
                .string()
                .trim()
                .max(300, "Delivery notes cannot exceed 300 characters")
                .optional(),
        ),
    })
    .strict()
    .superRefine((data, ctx) => {
        const areas = KUWAIT_LOCATIONS[data.governorate] ?? [];

        if (!areas.includes(data.area)) {
            ctx.addIssue({
                code: "custom",
                path: ["area"],
                message: "Selected area does not belong to this governorate",
            });
        }
    });

const addOnSchema = z
    .object({
        addOnId: objectId,
        quantity: z
            .number({
                error: "Add-on quantity is required",
            })
            .int("Add-on quantity must be a whole number")
            .min(1, "Add-on quantity must be at least 1")
            .max(50, "Add-on quantity cannot exceed 50"),
    })
    .strict();

const orderItemSchema = z
    .object({
        cakeId: objectId,
        quantity: z
            .number({
                error: "Quantity is required",
            })
            .int("Quantity must be a whole number")
            .min(1, "Quantity must be at least 1")
            .max(50, "Quantity cannot exceed 50"),
    })
    .strict();

export const createOrderSchema = z
    .object({
        customerEmail: z.preprocess(
            (value) => (value === "" || value == null ? undefined : value),
            z
                .string()
                .trim()
                .email("Please enter a valid email")
                .transform((val) => val.toLowerCase())
                .optional(),
        ),

        couponCode: couponCodeSchema.optional(),

        paymentMethod: z.enum(["online", "cash_on_delivery"], {
            error: "Please select a valid payment method",
        }),

        deliveryType: z
            .enum(["now", "scheduled"], {
                error: "Please select a valid delivery option",
            })
            .default("now"),

        // "YYYY-MM-DD", required only when deliveryType === "scheduled"
        scheduledDate: z
            .string()
            .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid delivery date")
            .optional(),

        // One of DELIVERY_TIME_SLOTS, required only when scheduled
        scheduledTimeSlot: z
            .enum(DELIVERY_TIME_SLOTS, {
                error: "Please select a valid delivery time",
            })
            .optional(),

        items: z
            .array(orderItemSchema, {
                error: "Please select at least one cake",
            })
            .min(1, "Please select at least one cake")
            .max(50, "You cannot order more than 50 items at once")
            .refine(
                (items) =>
                    new Set(items.map((item) => item.cakeId)).size ===
                    items.length,
                {
                    message: "Duplicate cake items are not allowed",
                },
            )
            .optional(),

        // Backward compatibility: legacy clients may still send cake IDs.
        cakeIds: z
            .array(
                z
                    .string({ error: "Cake ID is required" })
                    .regex(/^[0-9a-fA-F]{24}$/, "Invalid cake ID"),
                {
                    error: "Please select at least one cake",
                },
            )
            .min(1, "Please select at least one cake")
            .max(50, "You cannot order more than 50 items at once")
            .refine((ids) => new Set(ids).size === ids.length, {
                message: "Duplicate cake IDs are not allowed",
            })
            .optional(),

        addOns: z
            .array(addOnSchema)
            .max(50, "You cannot select more than 50 add-ons")
            .refine(
                (items) =>
                    new Set(items.map((item) => item.addOnId)).size ===
                    items.length,
                {
                    message: "Duplicate add-ons are not allowed",
                },
            )
            .default([]),

        shippingAddress: shippingAddressSchema,
    })
    .strict()
    .superRefine((data, ctx) => {
        if ((!data.items || data.items.length === 0) && (!data.cakeIds || data.cakeIds.length === 0)) {
            ctx.addIssue({
                code: "custom",
                path: ["items"],
                message: "Please select at least one cake",
            });
        }

        if (data.deliveryType !== "scheduled") {
            return;
        }

        if (!data.scheduledDate) {
            ctx.addIssue({
                code: "custom",
                path: ["scheduledDate"],
                message: "Please select a delivery date",
            });
            return;
        }

        if (!data.scheduledTimeSlot) {
            ctx.addIssue({
                code: "custom",
                path: ["scheduledTimeSlot"],
                message: "Please select a delivery time",
            });
        }

        const min = kuwaitDateString(1); // earliest: tomorrow
        const max = kuwaitDateString(MAX_SCHEDULE_DAYS);

        // Also rejects impossible dates like 2026-02-31
        const parsed = new Date(`${data.scheduledDate}T00:00:00+03:00`);

        if (
            Number.isNaN(parsed.getTime()) ||
            data.scheduledDate < min ||
            data.scheduledDate > max
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["scheduledDate"],
                message: `Delivery date must be between ${min} and ${max}`,
            });
        }
    });