"use client";

import { RevixSelect } from "@/components/ui/RevixSelect";
import { FormInput } from "@/components/ui/FormField";
import {
  PAYMENT_METHOD_OPTIONS,
  getAccountsForPaymentMethod,
  getPaymentReferenceMeta,
} from "@/lib/finance/accounts";

export interface PaymentMethodFieldsProps {
  isRtl: boolean;
  paymentMethod: string;
  onPaymentMethodChange: (method: string) => void;
  accountCode?: string;
  onAccountCodeChange?: (code: string) => void;
  showAccountSelect?: boolean;
  referenceNo: string;
  onReferenceNoChange: (ref: string) => void;
  layout?: "row" | "stack";
  size?: "sm" | "md";
}

/**
 * Reusable payment method + conditional Cash/Bank account + dynamic reference # fields.
 * Keeps payment UI consistent across Finance invoices and Purchase Orders.
 */
export function PaymentMethodFields({
  isRtl,
  paymentMethod,
  onPaymentMethodChange,
  accountCode = "",
  onAccountCodeChange,
  showAccountSelect = true,
  referenceNo,
  onReferenceNoChange,
  layout = "row",
  size = "sm",
}: PaymentMethodFieldsProps) {
  const matchingAccounts = getAccountsForPaymentMethod(paymentMethod);
  const refMeta = getPaymentReferenceMeta(paymentMethod, isRtl);
  const isCash = paymentMethod === "cash";

  function handleMethodChange(nextMethod: string) {
    onPaymentMethodChange(nextMethod);
    if (onAccountCodeChange) {
      const nextAccounts = getAccountsForPaymentMethod(nextMethod);
      if (nextAccounts[0] && !nextAccounts.some((a) => a.code === accountCode)) {
        onAccountCodeChange(nextAccounts[0].code);
      }
    }
    if (nextMethod === "cash") {
      onReferenceNoChange("");
    }
  }

  const labelCls =
    layout === "stack"
      ? "mb-1.5 block text-[14px] font-medium text-revix-dark"
      : "mb-1 block text-[11px] font-semibold text-revix-secondary";

  const wrapperCls =
    layout === "stack"
      ? "space-y-4"
      : `grid grid-cols-1 gap-3 ${showAccountSelect && !isCash ? "sm:grid-cols-3" : "sm:grid-cols-2"}`;

  return (
    <div className={wrapperCls}>
      <div>
        <label className={labelCls}>
          {isRtl ? "طريقة الدفع *" : "Payment Method *"}
        </label>
        <RevixSelect
          size={size}
          isRtl={isRtl}
          value={paymentMethod}
          onChange={(e) => handleMethodChange(e.target.value)}
          buttonClassName={size === "sm" ? "h-9 rounded-lg text-xs" : undefined}
          options={PAYMENT_METHOD_OPTIONS.map((m) => ({
            value: m.code,
            label: isRtl ? m.ar : m.en,
          }))}
        />
      </div>

      {showAccountSelect && onAccountCodeChange && (
        <div>
          <label className={labelCls}>
            {isCash
              ? isRtl
                ? "الخزينة النقدية"
                : "Cash Treasury"
              : isRtl
                ? "الحساب البنكي"
                : "Bank Account"}
          </label>
          <RevixSelect
            size={size}
            isRtl={isRtl}
            value={accountCode}
            onChange={(e) => onAccountCodeChange(e.target.value)}
            buttonClassName={size === "sm" ? "h-9 rounded-lg text-xs" : undefined}
            options={matchingAccounts.map((a) => ({
              value: a.code,
              label: isRtl ? a.ar : a.en,
            }))}
          />
        </div>
      )}

      {!isCash && (
        <div>
          {layout === "stack" ? (
            <FormInput
              label={refMeta.label}
              placeholder={refMeta.placeholder}
              value={referenceNo}
              onChange={(e) => onReferenceNoChange(e.target.value)}
              className="font-mono"
            />
          ) : (
            <>
              <label className={labelCls}>{refMeta.label}</label>
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => onReferenceNoChange(e.target.value)}
                placeholder={refMeta.placeholder}
                dir="ltr"
                className="h-9 w-full rounded-lg border border-revix-border px-3 font-mono text-xs focus:border-revix-primary focus:outline-hidden"
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
