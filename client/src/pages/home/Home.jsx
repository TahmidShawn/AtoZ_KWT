
import CakeBanner from "./banner/CakeBanner";
import Category from "./category/Category";
import HotDeals from "./hotDeals/HotDeals";
import { PageTitle } from "@/components/shared/PageTitle";

const Home = () => {
    return (
        <>
            <PageTitle title="Home" />
            <div>
                <CakeBanner />
                <Category />
                <HotDeals />
            </div>
        </>
    );
};

export default Home;
