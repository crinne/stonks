import { AppErrorBoundary } from "./components/AppErrorBoundary";
import AppRoutes from "./routes";

function App() {
  return (
    <AppErrorBoundary>
      <AppRoutes />
    </AppErrorBoundary>
  );
}

export default App;
