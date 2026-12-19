import { Toaster } from "@/components/ui/sonner";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import Router from "@/router/Router";

const App = () => {
    return (
        <LanguageProvider>
            <AuthProvider>
                <QueryProvider>
                    <Router />
                    <Toaster />
                </QueryProvider>
            </AuthProvider>
        </LanguageProvider>
    );
};

export default App;
