const cakeSizeLabels = {
    small: {
        en: "Small",
        ar: "صغير",
    },
    medium: {
        en: "Medium",
        ar: "متوسط",
    },
    large: {
        en: "Large",
        ar: "كبير",
    },
};

export const getCakeSizeLabel = (size, language) =>
    cakeSizeLabels[size]?.[language] || size || "";
