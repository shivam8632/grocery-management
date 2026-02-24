"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useGroceryStore } from "@/store/grocery-store";
import { Award } from "lucide-react";
import { toast } from "sonner";

export default function LoyaltySettingsPage() {
  const loyaltySettings = useGroceryStore((s) => s.getLoyaltySettings());
  const updateLoyaltySettings = useGroceryStore((s) => s.updateLoyaltySettings);

  const handleSave = (field, value) => {
    const num = Number(value);
    if (field === "pointsPer100" && num >= 1) {
      updateLoyaltySettings({ pointsPer100: num });
      toast.success("Points per ₹100 updated");
    } else if (field === "redemptionValue" && num > 0) {
      updateLoyaltySettings({ redemptionValue: num });
      toast.success("Redemption value updated");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="crm-h1">Loyalty Settings</h1>
        <p className="crm-caption mt-1">Configure points earning and redemption for customers</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            <CardTitle>Points & Redemption</CardTitle>
          </div>
          <CardDescription>
            Earn X points per ₹100 spent. 1 point = ₹Y at checkout (configurable).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pointsPer100">Points per ₹100 spent</Label>
              <Input
                id="pointsPer100"
                type="number"
                min={1}
                defaultValue={loyaltySettings.pointsPer100}
                onBlur={(e) => handleSave("pointsPer100", e.target.value)}
                className="max-w-[200px]"
              />
              <p className="text-muted-foreground text-xs">
                Customers earn this many points for every ₹100 spent
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="redemptionValue">1 point = ₹</Label>
              <Input
                id="redemptionValue"
                type="number"
                min={0.1}
                step={0.5}
                defaultValue={loyaltySettings.redemptionValue}
                onBlur={(e) => handleSave("redemptionValue", e.target.value)}
                className="max-w-[200px]"
              />
              <p className="text-muted-foreground text-xs">
                Redemption value per point at checkout
              </p>
            </div>
          </div>
          <div className="bg-muted/30 rounded-lg border p-4 text-sm">
            <p className="font-medium">Example</p>
            <p className="text-muted-foreground mt-1">
              Customer spends ₹500 → earns {Math.floor(500 / 100) * loyaltySettings.pointsPer100}{" "}
              points → can redeem up to ₹
              {Math.floor(500 / 100) *
                loyaltySettings.pointsPer100 *
                loyaltySettings.redemptionValue}{" "}
              at next checkout
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
