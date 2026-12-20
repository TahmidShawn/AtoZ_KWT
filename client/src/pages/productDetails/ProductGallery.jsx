import { useState } from "react";

const ProductGallery = ({ product }) => {
    const [activeImage, setActiveImage] = useState(0);

    const images = product.images;

    return (
        <div className="flex flex-col gap-2.5 md:flex-row md:gap-3 lg:h-full">
            <div className="order-2 flex gap-2.5 overflow-x-auto md:order-1 md:w-20 md:flex-col md:gap-3 md:overflow-visible lg:w-16 lg:gap-2">
                {images.map((image, index) => (
                    <button
                        key={image.fileId}
                        type="button"
                        onClick={() => setActiveImage(index)}
                        className={`size-14 shrink-0 overflow-hidden rounded-none rounded-tl-lg rounded-tr-lg border transition-colors md:size-20 lg:size-16 ${
                            activeImage === index
                                ? "border-primary"
                                : "border-border hover:border-muted-foreground/50"
                        }`}
                    >
                        <img
                            src={image.url}
                            alt=""
                            className="h-full w-full object-cover"
                        />
                    </button>
                ))}
            </div>

            <div className="relative order-1 min-w-0 flex-1 md:order-2 lg:h-full">
                <div className="relative aspect-[4/3] overflow-hidden rounded-none rounded-tl-2xl rounded-tr-2xl bg-secondary lg:aspect-auto lg:h-full">
                    <img
                        src={images[activeImage].url}
                        alt={product.name.en}
                        className="h-full w-full object-cover transition-opacity duration-300"
                    />

                    {product.discountPercentage > 0 && (
                        <span
                            dir="ltr"
                            className="absolute top-3 inset-s-3 rounded-none rounded-tl-xl rounded-tr-xl bg-primary px-2.5 py-1.5 text-[11px] font-bold text-primary-foreground md:top-4 md:inset-s-4 md:px-3 md:py-2 md:text-xs"
                        >
                            -{product.discountPercentage}%
                        </span>
                    )}

                </div>
            </div>
        </div>
    );
};

export default ProductGallery;