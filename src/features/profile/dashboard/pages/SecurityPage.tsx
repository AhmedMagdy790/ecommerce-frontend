import { useTranslation } from "react-i18next";
import { HeaderDashboard } from "@/shared/components/HeaderDashboard";
import {
    Form,
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormMessage,
} from "@/shared/components/ui/form";

import { usePasswordForm } from "../hooks/usePasswordForm";

export default function SecurityPage() {
    const { t: tc } = useTranslation("common");
    const passwordForm = usePasswordForm();
    const { methods, onSubmit, isSubmitting } = passwordForm;

    return (
        <div className="p-6 lg:p-8 space-y-8 max-w-3xl mx-auto">
            <HeaderDashboard
                t={tc}
                title={tc("profile.security.page_title")}
            />

            <Form {...methods}>
                <form
                    onSubmit={onSubmit}
                    className="bg-[var(--surface)] p-6 lg:p-8 rounded-2xl shadow-sm border border-[var(--border)] space-y-6"
                >
                    <div>
                        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                            {tc("profile.security.heading")}
                        </h3>

                        <p className="text-sm text-[var(--text-secondary)] mt-1">
                            {tc("profile.security.subheading")}
                        </p>
                    </div>

                    <FormField
                        control={methods.control}
                        name="current_password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-[var(--text-primary)]">
                                    {tc("profile.fields.current_password")}
                                </FormLabel>

                                <FormControl>
                                    <input
                                        type="password"
                                        autoComplete="current-password"
                                        {...field}
                                        className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                                    />
                                </FormControl>

                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            control={methods.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[var(--text-primary)]">
                                        {tc("profile.fields.new_password")}
                                    </FormLabel>

                                    <FormControl>
                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            {...field}
                                            className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                                        />
                                    </FormControl>

                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={methods.control}
                            name="password_confirmation"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[var(--text-primary)]">
                                        {tc("profile.fields.confirm_password")}
                                    </FormLabel>

                                    <FormControl>
                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            {...field}
                                            className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                                        />
                                    </FormControl>

                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="flex justify-end pt-4 border-t border-[var(--border)]">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2.5 bg-[var(--brand-primary)] text-[var(--text-inverse)] rounded-xl hover:bg-[var(--brand-primary-hover)] transition-colors disabled:opacity-50 font-medium text-sm shadow-sm"
                        >
                            {isSubmitting
                                ? tc("saving")
                                : tc("profile.security.update_password")}
                        </button>
                    </div>
                </form>
            </Form>
        </div>
    );
}