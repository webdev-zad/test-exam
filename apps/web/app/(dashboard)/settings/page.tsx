"use client";

import React from "react";
import Link from "next/link";
import { Users, DollarSign, FileCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GeneralSettings } from "@/components/settings/GeneralSettings";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure your barangay management system
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="transition-shadow hover:shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-blue-50 p-2">
                <Users className="h-4 w-4 text-blue-600" />
              </div>
              <CardTitle className="text-sm">User Management</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Manage system users and permissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" asChild>
              <Link href="/settings/users">Manage Users</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="transition-shadow hover:shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-green-50 p-2">
                <DollarSign className="h-4 w-4 text-green-600" />
              </div>
              <CardTitle className="text-sm">Fee Configuration</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Set document fees and charges
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" asChild>
              <Link href="/settings/fees">Configure Fees</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="transition-shadow hover:shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-amber-50 p-2">
                <FileCode className="h-4 w-4 text-amber-600" />
              </div>
              <CardTitle className="text-sm">Templates</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Edit document print templates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" asChild>
              <Link href="/settings/templates">Edit Templates</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <GeneralSettings />
    </div>
  );
}
