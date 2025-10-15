import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Settings as SettingsIcon, Save } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function AdminSettings() {
  const { toast } = useToast();
  const [adsenseEnabled, setAdsenseEnabled] = useState(false);
  const [adsensePublisherId, setAdsensePublisherId] = useState("");

  const { data, isLoading } = useQuery<Record<string, string>>({
    queryKey: ["/api/admin/settings"],
  });

  useEffect(() => {
    if (data) {
      setAdsenseEnabled(data.adsense_enabled === "true");
      setAdsensePublisherId(data.adsense_publisher_id || "");
    }
  }, [data]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (settings: Record<string, string>) => {
      return await apiRequest("PUT", "/api/admin/settings", settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/settings/public"] });
      toast({
        title: "Settings updated",
        description: "Your ad settings have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateSettingsMutation.mutate({
      adsense_enabled: adsenseEnabled.toString(),
      adsense_publisher_id: adsensePublisherId,
    });
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-primary" data-testid="heading-admin-settings">
            Settings
          </h1>
          <p className="text-muted-foreground mt-2">
            Configure platform settings and advertising
          </p>
        </div>

        <Card className="backdrop-blur-sm bg-card/50 border-primary/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5 text-primary" />
              <CardTitle>Google AdSense Configuration</CardTitle>
            </div>
            <CardDescription>
              Configure Google AdSense to display ads on your platform
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="adsense-enabled">Enable AdSense</Label>
                <p className="text-sm text-muted-foreground">
                  Display Google AdSense ads on the platform
                </p>
              </div>
              <Switch
                id="adsense-enabled"
                checked={adsenseEnabled}
                onCheckedChange={setAdsenseEnabled}
                data-testid="switch-adsense-enabled"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="adsense-publisher-id">Publisher ID</Label>
              <Input
                id="adsense-publisher-id"
                placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                value={adsensePublisherId}
                onChange={(e) => setAdsensePublisherId(e.target.value)}
                disabled={!adsenseEnabled}
                data-testid="input-adsense-publisher-id"
              />
              <p className="text-sm text-muted-foreground">
                Your Google AdSense Publisher ID (found in your AdSense account)
              </p>
            </div>

            <Button
              onClick={handleSave}
              disabled={updateSettingsMutation.isPending || (adsenseEnabled && !adsensePublisherId)}
              data-testid="button-save-settings"
            >
              {updateSettingsMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Settings
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-sm bg-card/50 border-primary/10">
          <CardHeader>
            <CardTitle>AdSense Implementation Guide</CardTitle>
            <CardDescription>
              How to set up Google AdSense for your URL shortener
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold">Step 1: Create an AdSense Account</h3>
              <p className="text-sm text-muted-foreground">
                Visit <a href="https://www.google.com/adsense" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">google.com/adsense</a> and sign up for a Google AdSense account.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Step 2: Get Your Publisher ID</h3>
              <p className="text-sm text-muted-foreground">
                Once approved, find your Publisher ID in the AdSense dashboard. It starts with "ca-pub-" followed by numbers.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Step 3: Configure Above</h3>
              <p className="text-sm text-muted-foreground">
                Enable AdSense and paste your Publisher ID in the field above. Ads will automatically appear on your platform.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Step 4: Verify Your Site</h3>
              <p className="text-sm text-muted-foreground">
                Google may require you to verify site ownership. Follow the instructions in your AdSense dashboard.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
