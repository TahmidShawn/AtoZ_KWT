const HomeDecorativeBackground = () => (
    <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
    >
        <div
            className="absolute inset-0 opacity-35"
            style={{
                backgroundImage:
                    "radial-gradient(circle, rgba(150,112,38,0.16) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
            }}
        />
        <div className="absolute -start-44 -top-56 size-[540px] rounded-full border-[74px] border-white/60" />
        <div className="absolute -start-20 -top-28 size-[360px] rounded-full border border-primary/10" />
        <div className="absolute -end-48 -bottom-72 size-[620px] rounded-full border-[82px] border-white/55" />
        <div className="absolute -end-12 -bottom-40 size-[410px] rounded-full border border-primary/10" />
    </div>
);

export default HomeDecorativeBackground;
