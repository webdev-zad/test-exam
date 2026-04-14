"use client";

import React from "react";
import { TemplateEditor } from "@/components/settings/TemplateEditor";

export default function TemplatesSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Document Templates</h1>
        <p className="text-sm text-muted-foreground">
          Edit HTML templates used for generating official documents
        </p>
      </div>
      <TemplateEditor />
    </div>
  );
}
