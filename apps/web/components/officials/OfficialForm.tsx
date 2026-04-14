"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { Official } from "@/components/officials/OfficialsList";

const officialSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  position: z.string().min(1, "Position is required"),
  committee: z.string().optional(),
  contactNumber: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  termStart: z.string().min(1, "Term start is required"),
  termEnd: z.string().min(1, "Term end is required"),
});

type OfficialFormValues = z.infer<typeof officialSchema>;

interface OfficialFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  official?: Official | null;
  onSubmit: (data: OfficialFormValues) => void;
  isSubmitting: boolean;
}

const positions = [
  "Punong Barangay",
  "Barangay Kagawad",
  "SK Chairperson",
  "SK Kagawad",
  "Barangay Secretary",
  "Barangay Treasurer",
];

const committees = [
  "Peace and Order",
  "Health and Sanitation",
  "Education",
  "Infrastructure",
  "Budget and Finance",
  "Environment",
  "Youth and Sports",
  "Women and Family",
];

export function OfficialForm({
  open,
  onOpenChange,
  official,
  onSubmit,
  isSubmitting,
}: OfficialFormProps) {
  const form = useForm<OfficialFormValues>({
    resolver: zodResolver(officialSchema),
    defaultValues: {
      firstName: official?.firstName || "",
      lastName: official?.lastName || "",
      position: official?.position || "",
      committee: official?.committee || "",
      contactNumber: official?.contactNumber || "",
      email: official?.email || "",
      termStart: official?.termStart ? official.termStart.split("T")[0] : "",
      termEnd: official?.termEnd ? official.termEnd.split("T")[0] : "",
    },
  });

  React.useEffect(() => {
    if (official) {
      form.reset({
        firstName: official.firstName,
        lastName: official.lastName,
        position: official.position,
        committee: official.committee || "",
        contactNumber: official.contactNumber || "",
        email: official.email || "",
        termStart: official.termStart.split("T")[0],
        termEnd: official.termEnd.split("T")[0],
      });
    } else {
      form.reset({
        firstName: "",
        lastName: "",
        position: "",
        committee: "",
        contactNumber: "",
        email: "",
        termStart: "",
        termEnd: "",
      });
    }
  }, [official, form]);

  const handleSubmit = (values: OfficialFormValues) => {
    onSubmit(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {official ? "Edit Official" : "Add Official"}
          </DialogTitle>
          <DialogDescription>
            {official
              ? "Update the official's information."
              : "Fill in the details of the barangay official."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="First name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Last name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="position"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Position *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {positions.map((pos) => (
                        <SelectItem key={pos} value={pos}>
                          {pos}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="committee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Committee</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select committee (optional)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {committees.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="contactNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Number</FormLabel>
                    <FormControl>
                      <Input placeholder="09XX-XXX-XXXX" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="email@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="termStart"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Term Start *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="termEnd"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Term End *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-navy-800 hover:bg-navy-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : official ? (
                  "Update"
                ) : (
                  "Add Official"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
