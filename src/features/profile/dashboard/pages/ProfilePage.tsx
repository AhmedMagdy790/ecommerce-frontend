// src/features/profile/dashboard/pages/ProfilePage.tsx
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { HeaderDashboard } from "@/shared/components/HeaderDashboard";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/shared/components/ui/form";
import { useTranslation } from "react-i18next";
import { useProfileForm } from "../hooks/useProfileForm";

export default function ProfilePage() {
  const { t: tp } = useTranslation("profile");
  const { t: tc } = useTranslation("common");
  const currentUser = useAuthStore((state) => state.user);

  const {
    methods,
    onSubmit,
    isSubmitting,
  } = useProfileForm(currentUser);

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-3xl mx-auto">
      <HeaderDashboard
        t={tp}
        title={tp("title")}
      />

      <Form {...methods}>
        <form
          onSubmit={onSubmit}
          className="bg-[var(--surface)] p-6 lg:p-8 rounded-2xl shadow-sm border border-[var(--border)] space-y-6"
        >
          <div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {tc("profile.general.heading")}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              {tc("profile.general.subheading")}
            </p>
          </div>

          {/* Name Field */}
          <FormField
            control={methods.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[var(--text-primary)]">
                  {tc("profile.fields.name")}
                </FormLabel>
                <FormControl>
                  <input
                    type="text"
                    {...field}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Email Field */}
          <FormField
            control={methods.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[var(--text-primary)]">
                  {tc("profile.fields.email")}
                </FormLabel>
                <FormControl>
                  <input
                    type="email"
                    {...field}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Phone Field */}
          <FormField
            control={methods.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[var(--text-primary)]">
                  {tc("profile.fields.phone")}
                </FormLabel>
                <FormControl>
                  <input
                    type="text"
                    {...field}
                    value={field.value ?? ""}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Submit Button */}
          <div className="flex justify-end pt-4 border-t border-[var(--border)]">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-[var(--brand-primary)] text-[var(--text-inverse)] rounded-xl hover:bg-[var(--brand-primary-hover)] transition-colors disabled:opacity-50 font-medium text-sm shadow-sm"
            >
              {isSubmitting ? tc("saving") : tc("save")}
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
}