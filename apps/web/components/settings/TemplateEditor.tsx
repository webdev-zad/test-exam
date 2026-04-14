"use client";

import React, { useState } from "react";
import { Save, Eye, Code } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

interface Template {
  id: string;
  name: string;
  type: string;
  content: string;
}

export function TemplateEditor() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string>("");
  const [editContent, setEditContent] = useState("");
  const [previewTab, setPreviewTab] = useState("editor");

  const templatesQuery = useQuery<Template[]>({
    queryKey: ["settings", "templates"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.SETTINGS.TEMPLATES);
      return data.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async ({ id, content }: { id: string; content: string }) => {
      const { data } = await apiClient.put(
        API_ENDPOINTS.SETTINGS.TEMPLATE_BY_ID(id),
        { content }
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "templates"] });
      toast.success("Template saved successfully");
    },
    onError: () => {
      toast.error("Failed to save template");
    },
  });

  const templates = templatesQuery.data ?? [];

  const handleSelectTemplate = (id: string) => {
    setSelectedId(id);
    const template = templates.find((t) => t.id === id);
    if (template) {
      setEditContent(template.content);
    }
  };

  const handleSave = () => {
    if (selectedId && editContent) {
      saveMutation.mutate({ id: selectedId, content: editContent });
    }
  };

  if (templatesQuery.isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[400px] w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Document Templates</CardTitle>
        <CardDescription>
          Edit the HTML templates used for document generation. Use variables
          like {"{{residentName}}"}, {"{{date}}"}, {"{{barangayName}}"}, etc.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-end gap-4">
          <div className="flex-1 space-y-1.5">
            <Label>Select Template</Label>
            <Select value={selectedId} onValueChange={handleSelectTemplate}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a template to edit" />
              </SelectTrigger>
              <SelectContent>
                {templates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            className="bg-navy-800 hover:bg-navy-700"
            onClick={handleSave}
            disabled={!selectedId || saveMutation.isPending}
          >
            <Save className="mr-2 h-4 w-4" />
            Save Template
          </Button>
        </div>

        {selectedId && (
          <Tabs value={previewTab} onValueChange={setPreviewTab}>
            <TabsList>
              <TabsTrigger value="editor">
                <Code className="mr-1 h-4 w-4" />
                HTML Editor
              </TabsTrigger>
              <TabsTrigger value="preview">
                <Eye className="mr-1 h-4 w-4" />
                Preview
              </TabsTrigger>
            </TabsList>
            <TabsContent value="editor">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="min-h-[400px] font-mono text-sm"
                placeholder="Enter HTML template content..."
              />
            </TabsContent>
            <TabsContent value="preview">
              <div className="min-h-[400px] rounded-md border bg-white p-6">
                <div
                  dangerouslySetInnerHTML={{ __html: editContent }}
                  className="prose max-w-none"
                />
              </div>
            </TabsContent>
          </Tabs>
        )}

        {!selectedId && (
          <div className="flex h-64 items-center justify-center rounded-md border">
            <p className="text-sm text-muted-foreground">
              Select a template to begin editing
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
