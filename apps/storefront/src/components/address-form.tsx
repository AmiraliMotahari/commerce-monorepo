"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@shop/ui/components/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";
import { addressSchema, type AddressFormValues } from "@/lib/address-schema";

export function AddressForm({
  defaultValues,
  submitLabel = "Save address",
  onSubmit,
  onCancel,
}: {
  defaultValues?: Partial<AddressFormValues>;
  submitLabel?: string;
  onSubmit: (values: AddressFormValues) => void | Promise<void>;
  onCancel?: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({ resolver: zodResolver(addressSchema), defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <FieldGroup>
        <Field data-invalid={!!errors.label}>
          <FieldLabel htmlFor="label">Label (optional)</FieldLabel>
          <Input id="label" placeholder="Home, Work…" aria-invalid={!!errors.label} {...register("label")} />
        </Field>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Full name <span aria-hidden="true">*</span></FieldLabel>
          <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
          {errors.name ? <FieldDescription className="text-destructive">{errors.name.message}</FieldDescription> : null}
        </Field>
        <Field data-invalid={!!errors.address1}>
          <FieldLabel htmlFor="address1">Address line 1 <span aria-hidden="true">*</span></FieldLabel>
          <Input id="address1" autoComplete="address-line1" aria-invalid={!!errors.address1} {...register("address1")} />
          {errors.address1 ? <FieldDescription className="text-destructive">{errors.address1.message}</FieldDescription> : null}
        </Field>
        <Field data-invalid={!!errors.address2}>
          <FieldLabel htmlFor="address2">Address line 2</FieldLabel>
          <Input id="address2" autoComplete="address-line2" aria-invalid={!!errors.address2} {...register("address2")} />
        </Field>
        <Field data-invalid={!!errors.city}>
          <FieldLabel htmlFor="city">City / locality <span aria-hidden="true">*</span></FieldLabel>
          <Input id="city" autoComplete="address-level2" aria-invalid={!!errors.city} {...register("city")} />
          {errors.city ? <FieldDescription className="text-destructive">{errors.city.message}</FieldDescription> : null}
        </Field>
        <Field data-invalid={!!errors.region}>
          <FieldLabel htmlFor="region">Region / state / province</FieldLabel>
          <Input id="region" autoComplete="address-level1" aria-invalid={!!errors.region} {...register("region")} />
          <FieldDescription>If applicable</FieldDescription>
        </Field>
        <Field data-invalid={!!errors.postalCode}>
          <FieldLabel htmlFor="postalCode">Postal code</FieldLabel>
          <Input id="postalCode" autoComplete="postal-code" aria-invalid={!!errors.postalCode} {...register("postalCode")} />
          <FieldDescription>If applicable</FieldDescription>
        </Field>
        <Field data-invalid={!!errors.country}>
          <FieldLabel htmlFor="country">Country <span aria-hidden="true">*</span></FieldLabel>
          <Input id="country" autoComplete="country-name" aria-invalid={!!errors.country} {...register("country")} />
          {errors.country ? <FieldDescription className="text-destructive">{errors.country.message}</FieldDescription> : null}
        </Field>
        <Field data-invalid={!!errors.phone}>
          <FieldLabel htmlFor="phone">Phone</FieldLabel>
          <Input id="phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
        </Field>
      </FieldGroup>
      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : submitLabel}</Button>
        {onCancel ? <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button> : null}
      </div>
    </form>
  );
}
