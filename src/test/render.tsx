import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { AppRoutes } from "../app/AppRoutes";
import { ContentProvider } from "../app/ContentProvider";

/** Renders the real app (routes, layout, appearance) at the given URL. */
export function renderApp(url = "/") {
  return render(
    <ContentProvider>
      <MemoryRouter initialEntries={[url]}>
        <AppRoutes />
      </MemoryRouter>
    </ContentProvider>,
  );
}
