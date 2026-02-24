"use client";

import { useEffect, useState, useMemo } from "react";
import { User, Phone, FileText, MapPin, Users } from "lucide-react";
import {
  FormInputController,
  FormSelectController,
  FormTextAreaController,
  FormProfilePhotoController,
  FormDateController
} from "@/components/form";
import { RolesServices } from "@/services/api/user.service";
import { useSession } from "next-auth/react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

// ============================================
// Sub Components
// ============================================

const SectionHeader = ({ icon, title, description }) => (
  <div className="flex items-center gap-3 mb-4">
    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
      {icon}
    </div>
    <div>
      <h3 className="font-semibold text-base">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
    </div>
  </div>
);

// ============================================
// Constants
// ============================================

const SALUTATION_OPTIONS = [
  { value: "Mr", label: "Mr" },
  { value: "Mrs", label: "Mrs" },
  { value: "Ms", label: "Ms" },
  { value: "Dr", label: "Dr" },
  { value: "Prof", label: "Prof" }
];

const TYPE_OPTIONS = [
  { value: "Individual", label: "Individual" },
  { value: "Company", label: "Company" }
];

const SOURCE_OPTIONS = [
  { value: "Website", label: "Website" },
  { value: "Referral", label: "Referral" },
  { value: "Social Media", label: "Social Media" },
  { value: "Email", label: "Email" },
  { value: "WhatsApp", label: "WhatsApp" },
  { value: "Phone Call", label: "Phone Call" },
  { value: "Walk-in", label: "Walk-in" },
  { value: "Other", label: "Other" }
];

// ============================================
// Main Component
// ============================================

const ContactForm = ({ form, contactId, initialProfilePhoto = null, onDuplicateCheck }) => {
  const { data: session } = useSession();
  const [agents, setAgents] = useState([]);
  const [isLoadingAgents, setIsLoadingAgents] = useState(true);
  const [duplicateWarnings, setDuplicateWarnings] = useState({
    name: null,
    phone: null,
    alternatePhone: null,
    email: null
  });

  // Watch name for profile photo fallback
  const watchedName = form.watch("name") || "";

  useEffect(() => {
    const fetchAgents = async () => {
      setIsLoadingAgents(true);
      try {
        const rolesResponse = await RolesServices.roles();
        const allRoles = rolesResponse?.data?.data || rolesResponse?.data || [];

        const processedAgents = allRoles
          .map((role) => ({
            value: role.id?.toString() || role.roleId?.toString() || "",
            label: role.name || role.roleName || ""
          }))
          .filter((agent) => agent.value && agent.value.trim() !== "" && agent.label && agent.label.trim() !== "");

        setAgents(processedAgents);
      } catch (error) {
        console.error("Error fetching agents:", error);
        setAgents([]);
      } finally {
        setIsLoadingAgents(false);
      }
    };

    fetchAgents();
  }, []);

  // Duplicate detection handler
  const handleDuplicateCheck = async (field, value) => {
    if (!value || !value.trim()) {
      setDuplicateWarnings(prev => ({ ...prev, [field]: null }));
      return;
    }

    if (!onDuplicateCheck) return;

    try {
      const duplicates = null; // Mock for now

      if (duplicates && duplicates.length > 0) {
        const duplicateContact = duplicates[0];
        setDuplicateWarnings(prev => ({
          ...prev,
          [field]: `A contact with this ${field} already exists: ${duplicateContact.name} (ID: ${duplicateContact.id})`
        }));
      } else {
        setDuplicateWarnings(prev => ({ ...prev, [field]: null }));
      }
    } catch (error) {
      console.error("Error checking duplicates:", error);
    }
  };

  const isAdmin = session?.user?.user?.role?.name?.toLowerCase() !== "agent";

  return (
    <div className="space-y-8">
      {/* Profile Section - Two Column Layout */}
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Left Column - Profile Photo */}
        <div className="flex flex-col items-center rounded-xl border bg-muted/30 p-6">
          <FormProfilePhotoController
            name="profilePhoto"
            form={form}
            accept="image/png,image/jpeg,image/jpg"
            maxSize={5 * 1024 * 1024}
            initialValue={initialProfilePhoto}
            fallbackText={watchedName}
          />
        </div>

        {/* Right Column - Basic Info */}
        <div className="space-y-6">
          <SectionHeader
            icon={<User className="h-5 w-5" />}
            title="Basic Information"
            description="Enter the contact's personal details"
          />

          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <FormSelectController
                name="salutation"
                form={form}
                label="Salutation"
                placeholder="Select"
                options={SALUTATION_OPTIONS}
              />
            </div>
            <div className="sm:col-span-9">
              <FormInputController
                name="name"
                form={form}
                label="Full Name"
                placeholder="John Doe"
                required
                onValueChange={(value) => handleDuplicateCheck("name", value)}
              />
              {duplicateWarnings.name && (
                <Alert className={cn("mt-2 border-yellow-500 bg-yellow-50 dark:bg-yellow-950")}>
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                    {duplicateWarnings.name}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelectController
              name="contactType"
              form={form}
              label="Contact Type"
              placeholder="Select contact type"
              options={TYPE_OPTIONS}
              required
            />
            <FormDateController
              name="dob"
              form={form}
              label="Date of Birth"
              placeholder="Select date of birth"
            />
          </div>

          <FormInputController
            name="email"
            form={form}
            label="Email Address"
            type="email"
            placeholder="john.doe@example.com"
            onValueChange={(value) => handleDuplicateCheck("email", value)}
          />
          {duplicateWarnings.email && (
            <Alert className={cn("mt-2 border-yellow-500 bg-yellow-50 dark:bg-yellow-950")}>
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                {duplicateWarnings.email}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>

      <Separator />

      {/* Contact Details Section */}
      <div className="space-y-6">
        <SectionHeader
          icon={<Phone className="h-5 w-5" />}
          title="Contact Details"
          description="Phone numbers and source information"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FormInputController
              name="phone"
              form={form}
              label="Phone Number"
              type="tel"
              placeholder="+1 (555) 000-0000"
              onValueChange={(value) => handleDuplicateCheck("phone", value)}
            />
            {duplicateWarnings.phone && (
              <Alert className={cn("mt-2 border-yellow-500 bg-yellow-50 dark:bg-yellow-950")}>
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                  {duplicateWarnings.phone}
                </AlertDescription>
              </Alert>
            )}
          </div>
          <div>
            <FormInputController
              name="alternatePhone"
              form={form}
              label="Alternate Phone"
              type="tel"
              placeholder="+1 (555) 000-0000"
              onValueChange={(value) => handleDuplicateCheck("alternatePhone", value)}
            />
            {duplicateWarnings.alternatePhone && (
              <Alert className={cn("mt-2 border-yellow-500 bg-yellow-50 dark:bg-yellow-950")}>
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                  {duplicateWarnings.alternatePhone}
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>

        <FormSelectController
          name="source"
          form={form}
          label="Source"
          placeholder="Select source"
          options={SOURCE_OPTIONS}
        />
      </div>

      <Separator />

      {/* Address Section */}
      <div className="space-y-6">
        <SectionHeader
          icon={<MapPin className="h-5 w-5" />}
          title="Address"
          description="Contact's address information"
        />

        <FormTextAreaController
          name="address"
          form={form}
          label="Address"
          placeholder="Enter full address"
          rows={3}
        />
      </div>

      <Separator />

      {/* Assignment & Notes Section */}
      <div className="space-y-6">
        <SectionHeader
          icon={<Users className="h-5 w-5" />}
          title="Assignment & Notes"
          description="Agent assignment and additional notes"
        />

        <div>
          <FormSelectController
            name="assignedAgentId"
            form={form}
            label="Assigned Agent"
            placeholder={agents.length > 0 ? "Select Agent" : "Loading agents..."}
            options={agents}
            disabled={isLoadingAgents}
          />
          {contactId && (
            <p className="text-xs text-muted-foreground mt-1">
              {isAdmin ? "You can reassign this contact to another agent." : "Contact your admin to change assignment."}
            </p>
          )}
        </div>

        <FormTextAreaController
          name="notes"
          form={form}
          label="Notes"
          placeholder="Enter any additional notes..."
          rows={4}
        />
      </div>
    </div>
  );
};

export default ContactForm;
