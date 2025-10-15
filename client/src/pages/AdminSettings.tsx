import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Settings as SettingsIcon, Save, Code2, Palette, Search } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function AdminSettings() {
  const { toast } = useToast();
  const [adsenseEnabled, setAdsenseEnabled] = useState(false);
  const [adsensePublisherId, setAdsensePublisherId] = useState("");
  const [headerCode, setHeaderCode] = useState("");
  const [footerCode, setFooterCode] = useState("");
  const [gtmCode, setGtmCode] = useState("");
  const [siteName, setSiteName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [metaKeywords, setMetaKeywords] = useState("");

  const { data, isLoading } = useQuery<Record<string, string>>({
    queryKey: ["/api/admin/settings"],
  });

  useEffect(() => {
    if (data) {
      setAdsenseEnabled(data.adsense_enabled === "true");
      setAdsensePublisherId(data.adsense_publisher_id || "");
      setHeaderCode(data.header_code || "");
      setFooterCode(data.footer_code || "");
      setGtmCode(data.gtm_code || "");
      setSiteName(data.site_name || "");
      setLogoUrl(data.logo_url || "");
      setFaviconUrl(data.favicon_url || "");
      setMetaDescription(data.meta_description || "");
      setMetaKeywords(data.meta_keywords || "");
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
      header_code: headerCode,
      footer_code: footerCode,
      gtm_code: gtmCode,
      site_name: siteName,
      logo_url: logoUrl,
      favicon_url: faviconUrl,
      meta_description: metaDescription,
      meta_keywords: metaKeywords,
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

        <Tabs defaultValue="branding" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="branding" data-testid="tab-branding">
              <Palette className="h-4 w-4 mr-2" />
              Branding
            </TabsTrigger>
            <TabsTrigger value="seo" data-testid="tab-seo">
              <Search className="h-4 w-4 mr-2" />
              SEO
            </TabsTrigger>
            <TabsTrigger value="code" data-testid="tab-code">
              <Code2 className="h-4 w-4 mr-2" />
              Code
            </TabsTrigger>
            <TabsTrigger value="ads" data-testid="tab-ads">
              <SettingsIcon className="h-4 w-4 mr-2" />
              Advertising
            </TabsTrigger>
          </TabsList>

          <TabsContent value="branding" className="mt-6">
            <Card className="backdrop-blur-sm bg-card/50 border-primary/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              <CardTitle>Site Branding</CardTitle>
            </div>
            <CardDescription>
              Customize your site name, logo, and favicon
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="site-name">Site Name</Label>
              <Input
                id="site-name"
                placeholder="ShortLink"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                data-testid="input-site-name"
              />
              <p className="text-sm text-muted-foreground">
                The name displayed in the header and browser title
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="logo-url">Logo URL</Label>
              <Input
                id="logo-url"
                placeholder="https://example.com/logo.png"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                data-testid="input-logo-url"
              />
              <p className="text-sm text-muted-foreground">
                URL to your logo image (displayed in header, recommended size: 40x40px)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="favicon-url">Favicon URL</Label>
              <Input
                id="favicon-url"
                placeholder="https://example.com/favicon.ico"
                value={faviconUrl}
                onChange={(e) => setFaviconUrl(e.target.value)}
                data-testid="input-favicon-url"
              />
              <p className="text-sm text-muted-foreground">
                URL to your favicon (displayed in browser tab, recommended: .ico or .png)
              </p>
            </div>

            <Button
              onClick={handleSave}
              disabled={updateSettingsMutation.isPending}
              data-testid="button-save-branding"
            >
              {updateSettingsMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Branding
                </>
              )}
            </Button>
          </CardContent>
        </Card>
          </TabsContent>

          <TabsContent value="seo" className="mt-6">
            <Card className="backdrop-blur-sm bg-card/50 border-primary/10">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Search className="h-5 w-5 text-primary" />
                  <CardTitle>SEO Settings</CardTitle>
                </div>
                <CardDescription>
                  Configure meta description and keywords for better search engine optimization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="meta-description">Meta Description</Label>
                  <Textarea
                    id="meta-description"
                    placeholder="A brief description of your URL shortener service..."
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    rows={4}
                    data-testid="input-meta-description"
                  />
                  <p className="text-sm text-muted-foreground">
                    Recommended length: 150-160 characters. Displayed in search engine results.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="meta-keywords">Meta Keywords</Label>
                  <Input
                    id="meta-keywords"
                    placeholder="url shortener, link shortener, short links"
                    value={metaKeywords}
                    onChange={(e) => setMetaKeywords(e.target.value)}
                    data-testid="input-meta-keywords"
                  />
                  <p className="text-sm text-muted-foreground">
                    Comma-separated keywords relevant to your site
                  </p>
                </div>

                <Button
                  onClick={handleSave}
                  disabled={updateSettingsMutation.isPending}
                  data-testid="button-save-seo"
                >
                  {updateSettingsMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save SEO Settings
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="code" className="mt-6">
            <Card className="backdrop-blur-sm bg-card/50 border-primary/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-primary" />
              <CardTitle>Custom Code Injection</CardTitle>
            </div>
            <CardDescription>
              Add custom HTML/JavaScript code to your site header, footer, or Google Tag Manager
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="header-code">Header Code</Label>
              <Textarea
                id="header-code"
                placeholder="<!-- Header code will be inserted in <head> -->"
                value={headerCode}
                onChange={(e) => setHeaderCode(e.target.value)}
                rows={6}
                className="font-mono text-sm"
                data-testid="textarea-header-code"
              />
              <p className="text-sm text-muted-foreground">
                Code inserted in the &lt;head&gt; section (meta tags, CSS, analytics, etc.)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="footer-code">Footer Code</Label>
              <Textarea
                id="footer-code"
                placeholder="<!-- Footer code will be inserted before </body> -->"
                value={footerCode}
                onChange={(e) => setFooterCode(e.target.value)}
                rows={6}
                className="font-mono text-sm"
                data-testid="textarea-footer-code"
              />
              <p className="text-sm text-muted-foreground">
                Code inserted before closing &lt;/body&gt; tag (scripts, chat widgets, etc.)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gtm-code">Google Tag Manager ID</Label>
              <Input
                id="gtm-code"
                placeholder="GTM-XXXXXXX"
                value={gtmCode}
                onChange={(e) => setGtmCode(e.target.value)}
                className="font-mono"
                data-testid="input-gtm-code"
              />
              <p className="text-sm text-muted-foreground">
                Your Google Tag Manager container ID (e.g., GTM-XXXXXXX)
              </p>
            </div>

            <Button
              onClick={handleSave}
              disabled={updateSettingsMutation.isPending}
              data-testid="button-save-code-settings"
            >
              {updateSettingsMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Code Settings
                </>
              )}
            </Button>
          </CardContent>
        </Card>
          </TabsContent>

          <TabsContent value="ads" className="mt-6">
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
                      Save Ad Settings
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
