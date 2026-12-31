import React from "react";
import Button from "@/components/ui/Button";

// React only catches page errors in a class component.
class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    // After a release the old page files are gone, and a reload fetches the new ones.
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="mb-2 font-display text-2xl font-semibold">This page could not be loaded</h1>
        <p className="mb-6 text-muted">LeadHive may have been updated. Reload to get the latest version.</p>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
    );
  }
}

export default ErrorBoundary;
