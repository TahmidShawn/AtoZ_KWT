import usePageView from "@/hooks/usePageView";
import useUserId from "@/hooks/useUserId";

const AnalyticsInit = () => {
    usePageView();
    useUserId();
    return null;
};

export default AnalyticsInit;