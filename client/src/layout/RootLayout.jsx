import BottomBar from "@/components/shared/bottomBar/BottomBar";
import Footer from "@/components/shared/footer/Footer";
import Navbar from "@/components/shared/navbar/Navbar";
import { Outlet, useLocation } from "react-router";

const RootLayout = () => {
    const { pathname } = useLocation();
    const isHomePage = pathname === "/";

    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className={isHomePage ? "flex-1" : "flex-1 pt-[104px] md:pt-17"}>
                <Outlet />
            </main>
            <Footer />
            
            <div
                className="h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden"
                aria-hidden="true"
            />
            <BottomBar />
        </div>
    );
};

export default RootLayout;
