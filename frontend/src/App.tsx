import { HashRouter, Route, Routes } from "react-router-dom";
import { BackendGate } from "./components/BackendGate";
import { FiltersProvider } from "./context/FiltersContext";
import { Shell } from "./components/layout/Shell";
import { Overview } from "./pages/Overview";
import { Contacts } from "./pages/Contacts";
import { Trends } from "./pages/Trends";
import { Reactions } from "./pages/Reactions";
import { Sentiment } from "./pages/Sentiment";
import { Words } from "./pages/Words";
import { Milestones } from "./pages/Milestones";
import { Search } from "./pages/Search";

export default function App() {
  return (
    <BackendGate>
      <FiltersProvider>
        <HashRouter>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<Overview />} />
              <Route path="contacts" element={<Contacts />} />
              <Route path="trends" element={<Trends />} />
              <Route path="reactions" element={<Reactions />} />
              <Route path="sentiment" element={<Sentiment />} />
              <Route path="words" element={<Words />} />
              <Route path="milestones" element={<Milestones />} />
              <Route path="search" element={<Search />} />
            </Route>
          </Routes>
        </HashRouter>
      </FiltersProvider>
    </BackendGate>
  );
}
