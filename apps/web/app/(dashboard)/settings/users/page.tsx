"use client";

import React from "react";
import { UserManagement } from "@/components/settings/UserManagement";

export default function UsersSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">User Management</h1>
        <p className="text-sm text-muted-foreground">
          Manage system users, roles, and access permissions
        </p>
      </div>
      <UserManagement />
    </div>
  );
}
