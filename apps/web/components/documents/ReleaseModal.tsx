"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface ReleaseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (orNumber: string) => void;
}

export function ReleaseModal({ open, onOpenChange, onConfirm }: ReleaseModalProps) {
  const [orNumber, setOrNumber] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    if (!orNumber.trim()) {
      setError("Official Receipt number is required");
      return;
    }
    setError("");
    onConfirm(orNumber.trim());
    setOrNumber("");
  };

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      setOrNumber("");
      setError("");
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Release Document</DialogTitle>
          <DialogDescription>
            Enter the Official Receipt (OR) number to release this document to the
            requestor.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="orNumber">Official Receipt Number</Label>
            <Input
              id="orNumber"
              placeholder="e.g., 2024-00145"
              value={orNumber}
              onChange={(e) => {
                setOrNumber(e.target.value);
                if (error) setError("");
              }}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} className="bg-navy-800 hover:bg-navy-700">
            Release Document
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
