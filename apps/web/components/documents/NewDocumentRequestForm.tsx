"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Search, ChevronRight, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const documentRequestSchema = z.object({
  residentId: z.string().min(1, "Please select a resident"),
  residentName: z.string().min(1, "Resident name is required"),
  type: z.string().min(1, "Document type is required"),
  purpose: z.string().min(1, "Purpose is required").max(500, "Purpose is too long"),
  remarks: z.string().optional(),
});

type DocumentRequestValues = z.infer<typeof documentRequestSchema>;

interface NewDocumentRequestFormProps {
  onSubmit: (values: DocumentRequestValues) => void;
  isSubmitting: boolean;
}

const documentTypes = [
  { value: "BARANGAY_CLEARANCE", label: "Barangay Clearance", fee: 50 },
  { value: "CERTIFICATE_OF_RESIDENCY", label: "Certificate of Residency", fee: 50 },
  { value: "CERTIFICATE_OF_INDIGENCY", label: "Certificate of Indigency", fee: 0 },
  { value: "BUSINESS_CLEARANCE", label: "Business Clearance", fee: 200 },
  { value: "BARANGAY_ID", label: "Barangay ID", fee: 100 },
  { value: "CERTIFICATE_OF_GOOD_MORAL", label: "Certificate of Good Moral", fee: 50 },
  { value: "CEDULA", label: "Community Tax Certificate (Cedula)", fee: 30 },
];

export function NewDocumentRequestForm({
  onSubmit,
  isSubmitting,
}: NewDocumentRequestFormProps) {
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const form = useForm<DocumentRequestValues>({
    resolver: zodResolver(documentRequestSchema),
    defaultValues: {
      residentId: "",
      residentName: "",
      type: "",
      purpose: "",
      remarks: "",
    },
  });

  const selectedType = form.watch("type");
  const selectedDoc = documentTypes.find((d) => d.value === selectedType);

  const handleNext = async () => {
    if (step === 1) {
      const valid = await form.trigger(["residentId", "residentName"]);
      if (valid) setStep(2);
    } else if (step === 2) {
      const valid = await form.trigger(["type", "purpose"]);
      if (valid) setStep(3);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center gap-2 text-sm">
          {[1, 2, 3].map((s) => (
            <React.Fragment key={s}>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                  step >= s
                    ? "bg-navy-800 text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {s}
              </div>
              <span
                className={`${step >= s ? "text-foreground" : "text-muted-foreground"}`}
              >
                {s === 1
                  ? "Select Resident"
                  : s === 2
                    ? "Document Details"
                    : "Confirm"}
              </span>
              {s < 3 && (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </React.Fragment>
          ))}
        </div>

        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select Resident</CardTitle>
              <CardDescription>
                Search and select the resident requesting the document
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by name or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <FormField
                control={form.control}
                name="residentName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Resident Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter resident name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="residentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Resident ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter resident ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Document Details</CardTitle>
              <CardDescription>
                Select the document type and provide the purpose
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Type *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select document type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {documentTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label} - ₱{type.fee.toFixed(2)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {selectedDoc && (
                <div className="rounded-md bg-navy-50 p-3">
                  <p className="text-sm font-medium text-navy-800">
                    Fee: ₱{selectedDoc.fee.toFixed(2)}
                  </p>
                </div>
              )}
              <FormField
                control={form.control}
                name="purpose"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purpose *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="State the purpose of the document request"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remarks (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any additional notes or remarks"
                        rows={2}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Confirm Request</CardTitle>
              <CardDescription>
                Review the details before submitting
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-sm text-muted-foreground">Resident</span>
                  <span className="text-sm font-medium">
                    {form.getValues("residentName")}
                  </span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-sm text-muted-foreground">Document Type</span>
                  <span className="text-sm font-medium">
                    {selectedDoc?.label || form.getValues("type")}
                  </span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-sm text-muted-foreground">Fee</span>
                  <span className="text-sm font-bold text-navy-800">
                    ₱{(selectedDoc?.fee ?? 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-sm text-muted-foreground">Purpose</span>
                  <span className="max-w-xs text-right text-sm font-medium">
                    {form.getValues("purpose")}
                  </span>
                </div>
                {form.getValues("remarks") && (
                  <div className="flex justify-between pb-2">
                    <span className="text-sm text-muted-foreground">Remarks</span>
                    <span className="max-w-xs text-right text-sm">
                      {form.getValues("remarks")}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => (step > 1 ? setStep(step - 1) : window.history.back())}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            {step === 1 ? "Cancel" : "Back"}
          </Button>
          {step < 3 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="bg-navy-800 hover:bg-navy-700"
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              className="bg-navy-800 hover:bg-navy-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Request"
              )}
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
