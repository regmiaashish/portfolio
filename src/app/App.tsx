import { BrowserRouter } from "react-router";

import { AppRoutes } from "./AppRoutes";
import { ContentProvider } from "./ContentProvider";

export function App() {
  return (
    <ContentProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ContentProvider>
  );
}
