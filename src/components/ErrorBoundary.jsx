import React from "react";
import AccentButton from "@/components/ui/AccentButton";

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
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center font-dm-sans">
        <h1 className="mb-2 text-2xl font-bold text-gray-800">This page could not be loaded</h1>
        <p className="mb-6 text-gray-600">LeadHive may have been updated. Reload to get the latest version.</p>
        <div className="w-fit">
          <AccentButton text="Reload" onClick={() => window.location.reload()} />
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
