"use client";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Loader2Icon, Mail, Share2, ImageIcon, Settings2 } from "lucide-react";
import {
    FormInputController,
    FormSelectController,
    FormFileUploadController,
} from "@/components/form";
import { toast } from "sonner";
import SettingsServices from "@/services/api/settings.service";
import { useGlobalConstants } from "@/contexts/global-constants-provider";

// Combined Settings Schema - appLogo/watermark can be File, URL string, or null (cleared by file upload when showing existing URL)
const settingsSchema = z.object({
    // Site branding
    appLogo: z.union([
        z.instanceof(File),
        z.string(),
        z.null(),
        z.undefined(),
    ]),
    watermark: z.union([
        z.instanceof(File),
        z.string(),
        z.null(),
        z.undefined(),
    ]),
    websiteTitle: z.string().optional(),
    // SMTP Settings
    smtpHost: z.string().min(1, "SMTP host name is required"),
    smtpPort: z.coerce.number().min(1, "Port is required"),
    smtpUsername: z.string().min(1, "SMTP user name is required"),
    smtpPassword: z.string().min(1, "SMTP password is required"),
    smtpEncryption: z.string().min(1, "SMTP encryption is required"),
    sendFromEmail: z.string().email("Invalid email address").min(1, "From email is required"),
    smtpFromName: z.string().optional().or(z.literal("")),

    // Social Links
    twitter_link: z.string().url("Invalid URL").optional().or(z.literal("")),
    facebook_link: z.string().url("Invalid URL").optional().or(z.literal("")),
    instagram_link: z.string().url("Invalid URL").optional().or(z.literal("")),
    youtube_link: z.string().url("Invalid URL").optional().or(z.literal("")),

    // Matching Logic
    matchingPercentageFilter: z.string().optional(),
});

export default function GeneralSettingsPage() {


    const form = useForm({
        resolver: zodResolver(settingsSchema),
        defaultValues: {
            // Site branding
            appLogo: "",
            watermark: "",
            websiteTitle: "",
            // SMTP Settings
            smtpHost: "",
            smtpPort: 587,
            smtpUsername: "",
            smtpPassword: "",
            smtpEncryption: "tls",
            sendFromEmail: "",
            smtpFromName: "",
            // Social Links
            twitter_link: "",
            facebook_link: "",
            instagram_link: "",
            youtube_link: "",
            // Matching Logic
            matchingPercentageFilter: "10",
        },
    });

    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    // Keep last-fetched URLs so logo/watermark preview persists (form field can be cleared by file upload component)
    const [lastFetchedAppLogo, setLastFetchedAppLogo] = useState("");
    const [lastFetchedWatermark, setLastFetchedWatermark] = useState("");

    const applySettingsToForm = (settingsData) => {
        const appLogo = settingsData.appLogo || "";
        const watermark = settingsData.watermark || "";
        setLastFetchedAppLogo(appLogo);
        setLastFetchedWatermark(watermark);
        form.reset({
            appLogo,
            watermark,
            websiteTitle: settingsData.websiteTitle || "",
            smtpHost: settingsData.smtpHost || "",
            smtpPort: settingsData.smtpPort || 587,
            smtpUsername: settingsData.smtpUsername || "",
            smtpPassword: settingsData.smtpPassword || "",
            smtpEncryption: settingsData.smtpEncryption || "tls",
            sendFromEmail: settingsData.sendFromEmail || "",
            smtpFromName: settingsData.smtpFromName || "",
            twitter_link: settingsData.twitter_link || "",
            facebook_link: settingsData.facebook_link || "",
            instagram_link: settingsData.instagram_link || "",
            youtube_link: settingsData.youtube_link || "",
            matchingPercentageFilter: settingsData.matchingPercentageFilter || "10",
        });
    };

    // Fetch settings on component mount
    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            try {
                const response = await SettingsServices.GetGeneralSettings();
                const settingsData = response?.data?.data || response?.data || {};
                applySettingsToForm(settingsData);
            } catch (error) {
                console.error("Error fetching settings:", error);
                // Don't show error toast on initial load, just use defaults
            } finally {
                setIsLoading(false);
            }
        };

        fetchSettings();
    }, [form]);

    const buildFormData = (data) => {
        const formData = new FormData();
        for (const [key, value] of Object.entries(data)) {
            if (value === undefined || value === null) continue;
            if (value instanceof File) {
                formData.append(key, value);
            } else {
                formData.append(key, String(value));
            }
        }
        return formData;
    };

    const onSubmit = async (data) => {
        // Require logo/watermark: either new File or existing URL from API
        const appLogoValue = data.appLogo instanceof File ? data.appLogo : (data.appLogo || lastFetchedAppLogo);
        const watermarkValue = data.watermark instanceof File ? data.watermark : (data.watermark || lastFetchedWatermark);
        if (!appLogoValue) {
            form.setError("appLogo", { type: "manual", message: "Site logo is required" });
            return;
        }
        if (!watermarkValue) {
            form.setError("watermark", { type: "manual", message: "Watermark is required" });
            return;
        }

        setIsSaving(true);
        try {
            const payload = {
                ...data,
                appLogo: appLogoValue,
                watermark: watermarkValue,
            };
            const formData = buildFormData(payload);
            const res = await SettingsServices.UpdateGeneralSettings(formData);
            toast.success(res?.data?.message || "Settings saved successfully");

            // GET API to refresh form with latest data (appLogo/watermark returned as full URLs)
            const response = await SettingsServices.GetGeneralSettings();

            const settingsData = response?.data?.data || response?.data || {};
            applySettingsToForm(settingsData);
        } catch (error) {
            console.error("Error saving settings:", error);
            toast.error(error?.response?.data?.message || "Failed to save settings");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2Icon className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold tracking-tight">General Settings</h1>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-2 gap-5">
                        {/* Site Branding Card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <ImageIcon className="h-5 w-5" />
                                    <CardTitle>Site Branding</CardTitle>
                                </div>
                                <CardDescription>
                                    Add your site logo, watermark, and title.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormFileUploadController
                                    name="appLogo"
                                    form={form}
                                    label="Site Logo"
                                    placeholder="Upload site logo"
                                    required
                                    initialValue={
                                        typeof form.watch("appLogo") === "string" && form.watch("appLogo")
                                            ? form.watch("appLogo")
                                            : lastFetchedAppLogo || undefined
                                    }
                                />
                                <FormFileUploadController
                                    name="watermark"
                                    form={form}
                                    label="Watermark"
                                    placeholder="Upload watermark image"
                                    required
                                    initialValue={
                                        typeof form.watch("watermark") === "string" && form.watch("watermark")
                                            ? form.watch("watermark")
                                            : lastFetchedWatermark || undefined
                                    }
                                />
                                <FormInputController
                                    name="websiteTitle"
                                    form={form}
                                    label="Site Title"
                                    placeholder="Enter site title"
                                />
                            </CardContent>
                        </Card>


                        {/* SMTP Details Card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <Mail className="h-5 w-5" />
                                    <CardTitle>SMTP Details</CardTitle>
                                </div>
                                <CardDescription>
                                    Configure your email server settings for sending emails.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormInputController
                                        name="smtpHost"
                                        form={form}
                                        label="SMTP Host Name"
                                        placeholder="smtp.gmail.com"
                                        required
                                    />
                                    <FormInputController
                                        name="smtpPort"
                                        form={form}
                                        label="SMTP Port"
                                        type="number"
                                        placeholder="587"
                                        required
                                    />
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormInputController
                                        name="smtpUsername"
                                        form={form}
                                        label="SMTP Username"
                                        placeholder="test@gmail.com"
                                        required
                                    />
                                    <FormInputController
                                        name="smtpPassword"
                                        form={form}
                                        label="SMTP Password"
                                        type="password"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormSelectController
                                        name="smtpEncryption"
                                        form={form}
                                        label="SMTP Encryption"
                                        placeholder="Select encryption"
                                        options={[
                                            { value: "tls", label: "TLS" },
                                            { value: "ssl", label: "SSL" },
                                            { value: "none", label: "None" },
                                        ]}
                                        required
                                    />
                                    <FormInputController
                                        name="sendFromEmail"
                                        form={form}
                                        label="From Email"
                                        type="email"
                                        placeholder="test@gmail.com"
                                        required
                                    />
                                </div>

                                <FormInputController
                                    name="smtpFromName"
                                    form={form}
                                    label="From Name"
                                    placeholder="Test App"
                                />
                            </CardContent>
                        </Card>

                        {/* Social Links Card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <Share2 className="h-5 w-5" />
                                    <CardTitle>Social Links</CardTitle>
                                </div>
                                <CardDescription>
                                    Add your social media profile links.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormInputController
                                    name="twitter_link"
                                    form={form}
                                    label="Twitter Link"
                                    placeholder="https://x.com/yourhandle"
                                    type="url"
                                />
                                <FormInputController
                                    name="facebook_link"
                                    form={form}
                                    label="Facebook Link"
                                    placeholder="https://www.facebook.com/yourpage"
                                    type="url"
                                />
                                <FormInputController
                                    name="instagram_link"
                                    form={form}
                                    label="Instagram Link"
                                    placeholder="https://www.instagram.com/yourhandle"
                                    type="url"
                                />
                                <FormInputController
                                    name="youtube_link"
                                    form={form}
                                    label="Youtube Link"
                                    placeholder="https://www.youtube.com/channel/yourchannel"
                                    type="url"
                                />
                            </CardContent>
                        </Card>

                        {/* Matching Logic Card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <Settings2 className="h-5 w-5" />
                                    <CardTitle>Matching Logic</CardTitle>
                                </div>
                                <CardDescription>
                                    Configure price variance rules for enquiry matching against listings.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormSelectController
                                    name="matchingPercentageFilter"
                                    form={form}
                                    label="Price Variance Percentage"
                                    placeholder="Select percentage"
                                    options={[
                                        { value: "5", label: "5%" },
                                        { value: "10", label: "10%" },
                                        { value: "15", label: "15%" },
                                        { value: "20", label: "20%" },
                                        { value: "25", label: "25%" },
                                        { value: "30", label: "30%" },
                                    ]}
                                />
                                <div className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground space-y-2">
                                    <p className="font-medium text-foreground">Matching Rules:</p>
                                    <ul className="list-disc list-inside space-y-1">
                                        <li>Rentals: ±{form.watch("matchingPercentageFilter") || "10"}% variance on min/max price</li>
                                        <li>Sales up to AED 3,000,000: ±{form.watch("matchingPercentageFilter") || "10"}% variance</li>
                                        <li>Sales above AED 3,000,000: ±{Number(form.watch("matchingPercentageFilter") || "10") * 2}% variance</li>
                                    </ul>
                                    <p className="text-xs mt-2">These rules apply automatically to enquiry matching in the Listings module.</p>
                                </div>
                            </CardContent>
                        </Card>

                    </div>
                    {/* Save Button */}
                    <div className="flex justify-start">
                        <Button type="submit" disabled={isSaving} size="lg">
                            {isSaving ? (
                                <>
                                    <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                                    Saving Settings...
                                </>
                            ) : (
                                "Save Settings"
                            )}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
}
