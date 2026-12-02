import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type PayerType } from "@/lib/apiClient";
import { FORM_PLACEHOLDERS } from "@/lib/formPlaceholders";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusChip } from "@/components/StatusIndicator";
import { Field } from "@/components/forms/Field";
import { FieldLabel } from "@/components/forms/FieldLabel";
import { formatStatusLabel } from "@/lib/formatStatusLabel";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PAYER_TYPES: { value: PayerType; label: string }[] = [
  { value: "hmo", label: "HMO" },
  { value: "philhealth", label: "PhilHealth" },
];

export function PatientEligibilityCard({ patientId }: { patientId: string }) {
  const qc = useQueryClient();
  const [payerName, setPayerName] = useState("");
  const [payerType, setPayerType] = useState<PayerType>("hmo");
  const [memberId, setMemberId] = useState("");

  const { data } = useQuery({
    queryKey: ["eligibility-checks", patientId],
    queryFn: () => api.listEligibilityChecks({ patient_id: patientId }),
  });

  const create = useMutation({
    mutationFn: () =>
      api.createEligibilityCheck({
        patient_id: patientId,
        payer_name: payerName.trim(),
        payer_type: payerType,
        member_id: memberId || undefined,
      }),
    onSuccess: () => {
      setPayerName("");
      setMemberId("");
      qc.invalidateQueries({ queryKey: ["eligibility-checks", patientId] });
    },
  });

  const latest = data?.items[0];
  const canRequest = Boolean(payerName.trim());

  return (
    <Card>
      <CardHeader divided>
        <CardTitle>Eligibility</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {latest ? (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-body-1 font-medium text-heading">
                {latest.payer_name}
              </p>
              <p className="text-body-2 text-muted-foreground">
                {formatStatusLabel(latest.payer_type)}
                {latest.verified_amount
                  ? ` · PHP ${latest.verified_amount}`
                  : ""}
              </p>
            </div>
            <StatusChip status={latest.status} />
          </div>
        ) : (
          <p className="text-body-2 text-muted-foreground">No check on file</p>
        )}

        <div className="flex flex-col gap-3">
          <Field>
            <FieldLabel htmlFor="patient-elig-payer" label="Payer" />
            <Input
              id="patient-elig-payer"
              value={payerName}
              onChange={(e) => setPayerName(e.target.value)}
              placeholder={FORM_PLACEHOLDERS.hmo}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="patient-elig-type" label="Type" />
            <Select
              value={payerType}
              onValueChange={(v) => setPayerType(v as PayerType)}
            >
              <SelectTrigger id="patient-elig-type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYER_TYPES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="patient-elig-member" label="Member ID" />
            <Input
              id="patient-elig-member"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              placeholder={FORM_PLACEHOLDERS.memberId}
            />
          </Field>
          <Button
            type="button"
            size="sm"
            className="w-full"
            disabled={create.isPending || !canRequest}
            onClick={() => create.mutate()}
          >
            {create.isPending ? "Requesting…" : "Request check"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
