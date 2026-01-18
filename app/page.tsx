import Header from "../components/Header";
import InputSection from "../components/InputSection";
import ResultsSection from "../components/ResultsSection";

export default function Home() {
    return (
        <div className="flex flex-col h-full w-full">
            <Header />
            <main className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
                <InputSection />
                <ResultsSection />
            </main>
        </div>
    );
}
