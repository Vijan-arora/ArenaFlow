import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout.js';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { HomePage } from './features/home/HomePage.js';
import { AssistantPage } from './features/assistant/AssistantPage.js';
import { OperationsPage } from './features/operations/OperationsPage.js';
import AccessibilityPage from './features/accessibility/AccessibilityPage.js';

// Include every route in the initial bundle for navigation after a connection loss.
export function App(): React.JSX.Element {
  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="operations" element={<OperationsPage />} />
          <Route path="accessibility" element={<AccessibilityPage />} />
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
