import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  IconAlertTriangle,
  IconCalendarPlus,
  IconChevronLeft,
  IconDotsVertical,
  IconFileText,
  IconHeartbeat,
  IconHistory,
  IconInbox,
  IconPill,
  IconReceipt,
} from "@tabler/icons-react";
import { ActivityTrail } from "@/features/audit-log/components/ActivityTrail";
import { PatientEligibilityCard } from "@/features/billing/components/PatientEligibilityCard";
import { PatientMembershipCard } from "@/features/billing/components/PatientMembershipCard";
import { api } from "@/lib/apiClient";
import type { MedicalInfo } from "@/lib/apiClient";
import { PatientChartList } from "@/features/patients/components/PatientChartList";
import { useSession } from "@/hooks/useSession";
import { FORM_PLACEHOLDERS } from "@/lib/formPlaceholders";
import { formatStatusLabel } from "@/lib/formatStatusLabel";
import { InitialsAvatar } from "@/components/PersonIdentity";
import { pageContainerClass } from "@/components/layout/PageContainer";
import { DetailSection } from "@/components/layout/DetailSection";
import { PageHeader } from "@/components/layout/PageHeader";
import { DetailTemplate } from "@/components/layout/templates";
import { Alert } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useIsBelowLg } from "@/hooks/useMediaQuery";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/chip";
import { PatientDetailSkeleton } from "@/components/skeletons/PageSkeletons";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/EmptyState";
import { Field } from "@/components/forms/Field";
import { FieldLabel } from "@/components/forms/FieldLabel";
import { PatientDetailSubNav } from "@/features/patients/components/PatientDetailSubNav";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type PatientDetailSection =
  | "overview"
  | "records"
  | "timeline"
  | "prescriptions"
  | "billing"
  | "orders"
  | "documents"
  | "activity";

const CERTIFICATE_TYPES = new Set([
  "medical_certificate",
  "confinement_certificate",
  "referral_letter",
]);

type Props = {
  patientId: string;
  section?: PatientDetailSection;
};

export function PatientDetailPage({ patientId, section = "overview" }: Props) {
  const qc = useQueryClient();
  const { can } = useSession();
  const canMerge = can("patients:merge");
  const canReadSoap = can("soap:read");
  const isBelowLg = useIsBelowLg();

  const { data: patient, isLoading } = useQuery({
    queryKey: ["patient", patientId],
    queryFn: () => api.getPatient(patientId),
  });

  const { data: medical } = useQuery({
    queryKey: ["medical-info", patientId],
    queryFn: () => api.getMedicalInfo(patientId),
    enabled: Boolean(patient),
  });

  const { data: vitals } = useQuery({
    queryKey: ["vitals", patientId],
    queryFn: () => api.listVitals(patientId),
    enabled: Boolean(patient),
  });

  const { data: files } = useQuery({
    queryKey: ["patient-files", patientId],
    queryFn: () => api.listPatientFiles(patientId),
    enabled: Boolean(patient) && section === "records",
  });

  const { data: prescriptions } = useQuery({
    queryKey: ["prescriptions", patientId],
    queryFn: () => api.listPrescriptions(patientId),
    enabled: Boolean(patient),
  });

  const { data: invoices } = useQuery({
    queryKey: ["invoices", patientId],
    queryFn: () => api.listInvoices(patientId),
    enabled: Boolean(patient),
  });

  const { data: balance } = useQuery({
    queryKey: ["patient-balance", patientId],
    queryFn: () => api.getPatientBalance(patientId),
    enabled: Boolean(patient),
  });

  const { data: documents } = useQuery({
    queryKey: ["patient-documents", patientId],
    queryFn: () => api.listPatientDocuments(patientId),
    enabled: Boolean(patient),
  });

  const { data: orders } = useQuery({
    queryKey: ["clinical-orders", patientId],
    queryFn: () => api.listClinicalOrders(patientId),
    enabled: Boolean(patient) && section === "records",
  });

  const { data: charts } = useQuery({
    queryKey: ["patient-charts", patientId],
    queryFn: () => api.listPatientCharts(patientId),
    enabled: Boolean(patient) && section === "records" && canReadSoap,
  });

  const medForm = useForm<MedicalInfo>({
    values: medical ?? {
      allergies_reviewed: false,
      allergies: [],
      medical_history: null,
      family_history: null,
      surgical_history: null,
      current_medications: [],
      chronic_conditions: [],
      vaccination_history: [],
      clinical_notes: null,
    },
  });

  const [allergy, setAllergy] = useState("");
  const [medication, setMedication] = useState("");
  const [condition, setCondition] = useState("");
  const [vaccine, setVaccine] = useState("");
  const [mergeSource, setMergeSource] = useState("");
  const [mergeConfirmOpen, setMergeConfirmOpen] = useState(false);
  const [hmo, setHmo] = useState("");
  const [memberId, setMemberId] = useState("");
  const [contact, setContact] = useState("");
  const [remindersOptedOut, setRemindersOptedOut] = useState(false);

  const saveMedical = useMutation({
    mutationFn: (body: MedicalInfo) => api.putMedicalInfo(patientId, body),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["medical-info", patientId] }),
  });

  const saveDemo = useMutation({
    mutationFn: () =>
      api.patchPatient(patientId, {
        contact_number: contact || null,
        insurance_info: {
          provider: hmo || null,
          member_id: memberId || null,
        },
        reminders_opted_out: remindersOptedOut,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patient", patientId] }),
  });

  const merge = useMutation({
    mutationFn: () => api.mergePatients(patientId, mergeSource),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["patient", patientId] });
      qc.invalidateQueries({ queryKey: ["appointments"] });
      setMergeSource("");
    },
  });

  const [orderName, setOrderName] = useState("");
  const [orderType, setOrderType] = useState<"lab" | "imaging">("lab");
  const createOrder = useMutation({
    mutationFn: () =>
      api.createClinicalOrder(patientId, {
        order_type: orderType,
        name: orderName.trim(),
      }),
    onSuccess: () => {
      setOrderName("");
      qc.invalidateQueries({ queryKey: ["clinical-orders", patientId] });
    },
  });
  const patchOrder = useMutation({
    mutationFn: (args: {
      orderId: string;
      status?: string;
      result_summary?: string;
    }) => api.patchClinicalOrder(patientId, args.orderId, args),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["clinical-orders", patientId] }),
  });
  const patchReferral = useMutation({
    mutationFn: (args: {
      documentId: string;
      referral_status?: string;
      referral_outcome?: string;
    }) => api.patchDocument(args.documentId, args),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["patient-documents", patientId] }),
  });
  const [chartShareByDoc, setChartShareByDoc] = useState<
    Record<string, string>
  >({});
  const [copiedDocId, setCopiedDocId] = useState<string | null>(null);
  const chartShare = useMutation({
    mutationFn: (documentId: string) => api.createChartShare(documentId),
    onSuccess: (data, documentId) => {
      setChartShareByDoc((prev) => ({ ...prev, [documentId]: data.share_url }));
    },
  });

  useEffect(() => {
    if (!patient) return;
    setContact(patient.contact_number ?? "");
    setRemindersOptedOut(Boolean(patient.reminders_opted_out));
    setHmo(patient.insurance_info?.provider ?? "");
    setMemberId(patient.insurance_info?.member_id ?? "");
  }, [patient]);

  if (isLoading || !patient) {
    return <PatientDetailSkeleton />;
  }

  const hasBalance = balance && Number(balance.outstanding_balance) > 0;
  const allergyNames = (medical?.allergies ?? [])
    .map((entry) => entry.substance)
    .filter(Boolean);
  const identityMeta = [
    allergyNames.length
      ? `Allergies: ${allergyNames.join(", ")}`
      : "No allergies on file",
    hasBalance ? `Balance PHP ${balance.outstanding_balance}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const certificateDocs = (documents?.items ?? []).filter((doc) =>
    CERTIFICATE_TYPES.has(doc.document_type),
  );
  const timeline = [
    ...(prescriptions?.items ?? []).map((rx) => ({
      id: `rx-${rx.id}`,
      at: rx.created_at,
      label: `Rx · ${formatStatusLabel(rx.status)}`,
    })),
    ...(invoices?.items ?? []).map((inv) => ({
      id: `inv-${inv.id}`,
      at: inv.created_at,
      label: `Invoice · ${inv.invoice_number ?? formatStatusLabel(inv.status)}`,
    })),
    ...(documents?.items ?? []).map((doc) => ({
      id: `doc-${doc.id}`,
      at: doc.created_at,
      label: `Document · ${doc.template_name ?? doc.document_type}`,
    })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  return (
    <div className={pageContainerClass()}>
      <Link
        to="/dashboard/patients"
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <IconChevronLeft className="size-4" />
        Patients
      </Link>

      <PageHeader
        title={patient.full_name}
        leading={
          <InitialsAvatar
            name={patient.full_name}
            seed={String(patient.patient_number)}
            className="size-11 text-sm lg:hidden"
          />
        }
        actions={
          isBelowLg ? (
            <>
              <Button asChild>
                <Link to="/dashboard/appointments/new" search={{ patientId }}>
                  <IconCalendarPlus className="size-4" />
                  Book
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="More patient actions"
                  >
                    <IconDotsVertical className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link
                      to="/dashboard/patients/$patientId/documents/new"
                      params={{ patientId }}
                    >
                      <IconFileText />
                      Document
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      to="/dashboard/patients/$patientId/invoices/new"
                      params={{ patientId }}
                    >
                      <IconReceipt />
                      Invoice
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      to="/dashboard/patients/$patientId/prescriptions/new"
                      params={{ patientId }}
                    >
                      <IconPill />
                      Prescription
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="outline">
                <Link
                  to="/dashboard/patients/$patientId/documents/new"
                  params={{ patientId }}
                >
                  <IconFileText className="size-4" />
                  Document
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link
                  to="/dashboard/patients/$patientId/invoices/new"
                  params={{ patientId }}
                >
                  <IconReceipt className="size-4" />
                  Invoice
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link
                  to="/dashboard/patients/$patientId/prescriptions/new"
                  params={{ patientId }}
                >
                  <IconPill className="size-4" />
                  Rx
                </Link>
              </Button>
              <Button asChild>
                <Link to="/dashboard/appointments/new" search={{ patientId }}>
                  <IconCalendarPlus className="size-4" />
                  Book
                </Link>
              </Button>
            </>
          )
        }
        subNav={<PatientDetailSubNav patientId={patientId} />}
      />

      {allergyNames.length > 0 ? (
        <Alert
          tone="error"
          icon={<IconAlertTriangle aria-hidden />}
          title="Allergies"
          className="mb-6"
        >
          {allergyNames.join(", ")}
        </Alert>
      ) : null}

      <DetailTemplate
        profile={
          <div className="flex flex-col gap-6">
            <Card>
              <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
                <InitialsAvatar
                  name={patient.full_name}
                  seed={String(patient.patient_number)}
                  className="size-16 text-lg"
                />
                <div>
                  <p className="text-h5 text-heading">{patient.full_name}</p>
                  <p className="mt-1 text-body-2 text-muted-foreground">
                    {identityMeta}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <Chip tone="secondary" size="sm" className="font-mono">
                    #{patient.patient_number}
                  </Chip>
                  {patient.sex ? (
                    <Chip tone="primary" size="sm" dot>
                      {patient.sex}
                    </Chip>
                  ) : null}
                </div>
              </CardContent>
            </Card>
            {section === "overview" ? (
              <>
                <PatientMembershipCard patientId={patientId} />
                <PatientEligibilityCard patientId={patientId} />
              </>
            ) : null}
          </div>
        }
      >
        {section === "records" ? (
          <div className="flex flex-col gap-6">
            <DetailSection title="Charts" contentClassName="!p-0 gap-0">
              <PatientChartList
                charts={canReadSoap ? (charts?.items ?? []) : []}
                canReadSoap={canReadSoap}
              />
            </DetailSection>
            <DetailSection title="Labs">
              <form
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!orderName.trim()) return;
                  createOrder.mutate();
                }}
              >
                <Field className="min-w-0 flex-1">
                  <FieldLabel htmlFor="order-name" label="Order" />
                  <Input
                    id="order-name"
                    value={orderName}
                    onChange={(e) => setOrderName(e.target.value)}
                    placeholder={FORM_PLACEHOLDERS.orderName}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="order-type" label="Type" />
                  <Select
                    value={orderType}
                    onValueChange={(v) => setOrderType(v as "lab" | "imaging")}
                  >
                    <SelectTrigger id="order-type" className="w-full sm:w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lab">Lab</SelectItem>
                      <SelectItem value="imaging">Imaging</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Button
                  type="submit"
                  variant="outline"
                  className="shrink-0"
                  disabled={createOrder.isPending || !orderName.trim()}
                >
                  Add
                </Button>
              </form>
              {(orders ?? []).length === 0 ? (
                <EmptyState
                  icon={IconInbox}
                  heading="No labs yet"
                  size="sm"
                  className="py-6"
                />
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {orders?.map((order) => (
                    <li
                      key={order.id}
                      className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-medium text-heading">
                            {order.name}
                          </span>
                          <span className="text-muted-foreground">
                            {" "}
                            · {formatStatusLabel(order.order_type)}
                          </span>
                        </div>
                        <Select
                          value={order.status}
                          onValueChange={(status) =>
                            patchOrder.mutate({
                              orderId: order.id,
                              status,
                            })
                          }
                        >
                          <SelectTrigger
                            size="sm"
                            className="w-[140px]"
                            aria-label={`Status for ${order.name}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ordered">Ordered</SelectItem>
                            <SelectItem value="in_progress">
                              In progress
                            </SelectItem>
                            <SelectItem value="resulted">Resulted</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Input
                        defaultValue={order.result_summary ?? ""}
                        placeholder="Result"
                        aria-label={`Result for ${order.name}`}
                        onBlur={(e) => {
                          const value = e.target.value.trim();
                          if (value === (order.result_summary ?? "")) return;
                          patchOrder.mutate({
                            orderId: order.id,
                            result_summary: value,
                          });
                        }}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </DetailSection>
            <DetailSection title="Files">
              {(files ?? []).length === 0 ? (
                <EmptyState
                  icon={IconFileText}
                  heading="No files yet"
                  size="sm"
                  className="py-6"
                />
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {files?.map((f) => (
                    <li
                      key={f.id}
                      className="flex min-h-11 items-center justify-between py-2 first:pt-0 last:pb-0"
                    >
                      <span className="text-heading">{f.file_type}</span>
                      {f.download_url ? (
                        <a
                          className="font-medium text-[var(--primary-strong)] hover:underline"
                          href={f.download_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </DetailSection>
          </div>
        ) : null}

        {section === "overview" ? (
          <div className="flex flex-col gap-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveDemo.mutate();
              }}
            >
              <DetailSection
                title="Demographics"
                footer={
                  <Button type="submit" disabled={saveDemo.isPending}>
                    {saveDemo.isPending ? "Saving…" : "Save"}
                  </Button>
                }
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="demo-contact" label="Contact" />
                    <Input
                      id="demo-contact"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={FORM_PLACEHOLDERS.phone}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="demo-email" label="Email" />
                    <Input
                      id="demo-email"
                      value={patient.email ?? ""}
                      disabled
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="demo-hmo" label="HMO" />
                    <Input
                      id="demo-hmo"
                      value={hmo}
                      onChange={(e) => setHmo(e.target.value)}
                      placeholder={FORM_PLACEHOLDERS.hmo}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="demo-member" label="Member ID" />
                    <Input
                      id="demo-member"
                      value={memberId}
                      onChange={(e) => setMemberId(e.target.value)}
                      placeholder={FORM_PLACEHOLDERS.memberId}
                    />
                  </Field>
                  <label className="col-span-full flex items-center gap-2 text-body-2 text-heading">
                    <Checkbox
                      checked={remindersOptedOut}
                      onCheckedChange={(v) => setRemindersOptedOut(v === true)}
                    />
                    Opt out of reminders
                  </label>
                </div>
              </DetailSection>
            </form>

            <form onSubmit={medForm.handleSubmit((v) => saveMedical.mutate(v))}>
              <DetailSection
                title="Medical info"
                footer={
                  <Button type="submit" disabled={saveMedical.isPending}>
                    {saveMedical.isPending ? "Saving…" : "Save"}
                  </Button>
                }
              >
                <label className="flex items-center gap-2 text-body-2 text-heading">
                  <Checkbox
                    checked={medForm.watch("allergies_reviewed")}
                    onCheckedChange={(checked) =>
                      medForm.setValue("allergies_reviewed", checked === true)
                    }
                  />
                  Allergies reviewed
                </label>

                {(
                  [
                    {
                      key: "allergies",
                      label: "Allergies",
                      placeholder: "Substance",
                      value: allergy,
                      setValue: setAllergy,
                      tags: medForm.watch("allergies").map((a) => a.substance),
                      onRemove: (i: number) =>
                        medForm.setValue(
                          "allergies",
                          medForm
                            .getValues("allergies")
                            .filter((_, idx) => idx !== i),
                        ),
                      onAdd: () => {
                        if (!allergy.trim()) return;
                        medForm.setValue("allergies", [
                          ...medForm.getValues("allergies"),
                          { substance: allergy.trim() },
                        ]);
                        setAllergy("");
                      },
                    },
                    {
                      key: "medications",
                      label: "Medications",
                      placeholder: FORM_PLACEHOLDERS.drugName,
                      value: medication,
                      setValue: setMedication,
                      tags: medForm
                        .watch("current_medications")
                        .map((m) => m.name),
                      onRemove: (i: number) =>
                        medForm.setValue(
                          "current_medications",
                          medForm
                            .getValues("current_medications")
                            .filter((_, idx) => idx !== i),
                        ),
                      onAdd: () => {
                        if (!medication.trim()) return;
                        medForm.setValue("current_medications", [
                          ...medForm.getValues("current_medications"),
                          { name: medication.trim() },
                        ]);
                        setMedication("");
                      },
                    },
                    {
                      key: "conditions",
                      label: "Conditions",
                      placeholder: FORM_PLACEHOLDERS.condition,
                      value: condition,
                      setValue: setCondition,
                      tags: medForm.watch("chronic_conditions"),
                      onRemove: (i: number) =>
                        medForm.setValue(
                          "chronic_conditions",
                          medForm
                            .getValues("chronic_conditions")
                            .filter((_, idx) => idx !== i),
                        ),
                      onAdd: () => {
                        if (!condition.trim()) return;
                        medForm.setValue("chronic_conditions", [
                          ...medForm.getValues("chronic_conditions"),
                          condition.trim(),
                        ]);
                        setCondition("");
                      },
                    },
                    {
                      key: "vaccines",
                      label: "Vaccines",
                      placeholder: FORM_PLACEHOLDERS.vaccine,
                      value: vaccine,
                      setValue: setVaccine,
                      tags: medForm.watch("vaccination_history"),
                      onRemove: (i: number) =>
                        medForm.setValue(
                          "vaccination_history",
                          medForm
                            .getValues("vaccination_history")
                            .filter((_, idx) => idx !== i),
                        ),
                      onAdd: () => {
                        if (!vaccine.trim()) return;
                        medForm.setValue("vaccination_history", [
                          ...medForm.getValues("vaccination_history"),
                          vaccine.trim(),
                        ]);
                        setVaccine("");
                      },
                    },
                  ] as const
                ).map((row) => (
                  <div key={row.key} className="flex flex-col gap-1.5">
                    <FieldLabel label={row.label} />
                    {row.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {row.tags.map((tag, i) => (
                          <button
                            key={`${tag}-${i}`}
                            type="button"
                            onClick={() => row.onRemove(i)}
                            aria-label={`Remove ${tag}`}
                          >
                            <Chip tone="secondary" size="sm">
                              {tag}
                            </Chip>
                          </button>
                        ))}
                      </div>
                    ) : null}
                    <div className="flex gap-2">
                      <Input
                        className="min-w-0 flex-1"
                        value={row.value}
                        onChange={(e) => row.setValue(e.target.value)}
                        placeholder={row.placeholder}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            row.onAdd();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="shrink-0"
                        onClick={row.onAdd}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                ))}
              </DetailSection>
            </form>

            <DetailSection title="Vitals">
              {(vitals ?? []).length === 0 ? (
                <EmptyState
                  icon={IconHeartbeat}
                  heading="No vitals recorded"
                  size="sm"
                  className="py-6"
                />
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {vitals?.map((v) => (
                    <li
                      key={v.id}
                      className="py-3 text-body-1 text-heading first:pt-0 last:pb-0"
                    >
                      {new Date(v.recorded_at).toLocaleString("en-PH", {
                        timeZone: "Asia/Manila",
                      })}
                      {v.blood_pressure ? ` · BP ${v.blood_pressure}` : ""}
                      {v.weight_kg ? ` · ${v.weight_kg} kg` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </DetailSection>

            {canMerge ? (
              <>
                <DetailSection
                  title="Merge duplicate"
                  footer={
                    <Button
                      type="button"
                      variant="destructive"
                      color="error"
                      size="sm"
                      disabled={!mergeSource.trim() || merge.isPending}
                      onClick={() => setMergeConfirmOpen(true)}
                    >
                      Merge into this chart
                    </Button>
                  }
                >
                  <Field>
                    <FieldLabel
                      htmlFor="merge-source"
                      label="Source patient ID"
                    />
                    <Input
                      id="merge-source"
                      value={mergeSource}
                      onChange={(e) => setMergeSource(e.target.value)}
                      placeholder={FORM_PLACEHOLDERS.mergePatientId}
                    />
                  </Field>
                  {merge.isError ? (
                    <p className="text-body-2 text-destructive">
                      {merge.error.message}
                    </p>
                  ) : null}
                </DetailSection>
                <AlertDialog
                  open={mergeConfirmOpen}
                  onOpenChange={setMergeConfirmOpen}
                >
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Merge patients?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Records from {mergeSource} move into this chart. This
                        cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        className={buttonVariants({
                          variant: "destructive",
                          color: "error",
                        })}
                        onClick={() => {
                          setMergeConfirmOpen(false);
                          merge.mutate();
                        }}
                      >
                        Merge
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            ) : null}
          </div>
        ) : null}

        {section === "timeline" ? (
          <DetailSection
            title="Timeline"
            contentClassName={timeline.length === 0 ? undefined : "!p-0 gap-0"}
          >
            {timeline.length === 0 ? (
              <EmptyState
                icon={IconHistory}
                heading="No events yet"
                size="sm"
                className="py-8"
              />
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {timeline.map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
                  >
                    <span className="text-body-1 font-medium text-heading">
                      {event.label}
                    </span>
                    <span className="text-body-2 tabular-nums text-muted-foreground">
                      {new Date(event.at).toLocaleString("en-PH", {
                        timeZone: "Asia/Manila",
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </DetailSection>
        ) : null}

        {section === "prescriptions" ? (
          <DetailSection
            title="Prescriptions"
            contentClassName={
              (prescriptions?.items ?? []).length === 0
                ? undefined
                : "!p-0 gap-0"
            }
            action={
              <Button asChild size="sm">
                <Link
                  to="/dashboard/patients/$patientId/prescriptions/new"
                  params={{ patientId }}
                >
                  New Rx
                </Link>
              </Button>
            }
          >
            {(prescriptions?.items ?? []).length === 0 ? (
              <EmptyState
                icon={IconPill}
                heading="No prescriptions yet"
                size="sm"
                className="py-8"
              />
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {prescriptions?.items.map((rx) => (
                  <li
                    key={rx.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-body-1 font-medium text-heading">
                        {formatStatusLabel(rx.status)}
                        {rx.doctor_name ? ` · ${rx.doctor_name}` : ""}
                      </p>
                      <p className="text-body-2 text-muted-foreground">
                        {rx.items.map((i) => i.drug_name).join(", ")}
                      </p>
                      {rx.override_reason ? (
                        <p className="text-body-2 text-[var(--warning-on-tonal)]">
                          Override: {rx.override_reason}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 gap-3">
                      {rx.pdf_download_url ? (
                        <a
                          className="text-body-2 font-medium text-[var(--primary-strong)] hover:underline"
                          href={rx.pdf_download_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          PDF
                        </a>
                      ) : null}
                      <Link
                        to="/dashboard/patients/$patientId/prescriptions/new"
                        params={{ patientId }}
                        search={{
                          template: JSON.stringify(
                            rx.items.map((i) => ({
                              drug_name: i.drug_name,
                              dosage: i.dosage,
                              frequency: i.frequency,
                              duration: i.duration,
                              quantity: i.quantity,
                            })),
                          ),
                        }}
                        className="text-body-2 font-medium text-[var(--primary-strong)] hover:underline"
                      >
                        Use as template
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </DetailSection>
        ) : null}

        {section === "billing" ? (
          <div className="flex flex-col gap-6">
            <PatientEligibilityCard patientId={patientId} />
            <PatientMembershipCard patientId={patientId} />
            <DetailSection
              title="Invoices"
              contentClassName={
                (invoices?.items ?? []).length === 0 ? undefined : "!p-0 gap-0"
              }
              action={
                <Button asChild size="sm">
                  <Link
                    to="/dashboard/patients/$patientId/invoices/new"
                    params={{ patientId }}
                  >
                    New invoice
                  </Link>
                </Button>
              }
            >
              {(invoices?.items ?? []).length === 0 ? (
                <EmptyState
                  icon={IconReceipt}
                  heading="No invoices yet"
                  size="sm"
                  className="py-8"
                />
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {invoices?.items.map((inv) => (
                    <li
                      key={inv.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-body-1 font-medium text-heading">
                          {inv.invoice_number ?? inv.status}
                        </p>
                        <p className="text-body-2 text-muted-foreground">
                          PHP {inv.total}
                          {Number(inv.balance_due) > 0
                            ? ` · due ${inv.balance_due}`
                            : ""}
                        </p>
                      </div>
                      <Link
                        to="/dashboard/patients/$patientId/invoices/$invoiceId"
                        params={{ patientId, invoiceId: inv.id }}
                        className="shrink-0 text-body-2 font-medium text-[var(--primary-strong)] hover:underline"
                      >
                        View
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </DetailSection>
          </div>
        ) : null}

        {section === "documents" ? (
          <DetailSection
            title="Certificates"
            contentClassName={
              certificateDocs.length === 0 ? undefined : "!p-0 gap-0"
            }
            action={
              <Button asChild size="sm">
                <Link
                  to="/dashboard/patients/$patientId/documents/new"
                  params={{ patientId }}
                >
                  New
                </Link>
              </Button>
            }
          >
            {certificateDocs.length === 0 ? (
              <EmptyState
                icon={IconFileText}
                heading="No certificates yet"
                size="sm"
                className="py-8"
              />
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {certificateDocs.map((doc) => (
                  <li key={doc.id} className="flex flex-col gap-2 px-6 py-3">
                    <div>
                      <span className="font-medium text-heading">
                        {doc.template_name ?? doc.document_type}
                      </span>
                      <span className="text-muted-foreground">
                        {" "}
                        · {formatStatusLabel(doc.status)}
                      </span>
                    </div>
                    {doc.document_type === "referral_letter" ? (
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Select
                          value={doc.referral_status ?? "draft"}
                          onValueChange={(referral_status) =>
                            patchReferral.mutate({
                              documentId: doc.id,
                              referral_status,
                            })
                          }
                        >
                          <SelectTrigger
                            size="sm"
                            className="w-[150px]"
                            aria-label="Referral status"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="sent">Sent</SelectItem>
                            <SelectItem value="acknowledged">
                              Acknowledged
                            </SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input
                          defaultValue={doc.referral_outcome ?? ""}
                          placeholder="Outcome"
                          aria-label="Referral outcome"
                          onBlur={(e) => {
                            const value = e.target.value.trim();
                            if (value === (doc.referral_outcome ?? "")) return;
                            patchReferral.mutate({
                              documentId: doc.id,
                              referral_outcome: value,
                            });
                          }}
                        />
                        {doc.referral_recipient ? (
                          <p className="self-center text-body-2 text-muted-foreground">
                            To {doc.referral_recipient}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                    {doc.document_type === "referral_letter" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={chartShare.isPending}
                          onClick={() => chartShare.mutate(doc.id)}
                        >
                          Share chart summary
                        </Button>
                        {chartShareByDoc[doc.id] ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={async () => {
                              await navigator.clipboard.writeText(
                                chartShareByDoc[doc.id],
                              );
                              setCopiedDocId(doc.id);
                              setTimeout(() => setCopiedDocId(null), 2000);
                            }}
                          >
                            {copiedDocId === doc.id
                              ? "Copied"
                              : "Copy link (expires in 7 days)"}
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </DetailSection>
        ) : null}

        {section === "activity" ? (
          <ActivityTrail targetType="patient" targetId={patientId} />
        ) : null}
      </DetailTemplate>
    </div>
  );
}
