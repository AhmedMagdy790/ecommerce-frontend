import {
  CheckCircle2,
  Clock3,
  AlertCircle,
  LoaderCircle,
  MinusCircle,
} from "lucide-react";

import type {
  DiagnosticCheckStatus,
} from "../../model/types/diagnostics.api";

interface DiagnosticStatusProps {
  status?: DiagnosticCheckStatus;
}

const statusConfig = {
  pending: {
    label: "Pending",
    labelAr: "في الانتظار",
    icon: Clock3,
    className: "text-amber-600 bg-amber-50",
  },
  running: {
    label: "Running",
    labelAr: "جاري الفحص",
    icon: LoaderCircle,
    className: "text-blue-600 bg-blue-50",
  },
  passed: {
    label: "Passed",
    labelAr: "ناجح",
    icon: CheckCircle2,
    className: "text-green-600 bg-green-50",
  },
  failed: {
    label: "Failed",
    labelAr: "فشل",
    icon: AlertCircle,
    className: "text-red-600 bg-red-50",
  },
  sent: {
    label: "Sent",
    labelAr: "تم الإرسال",
    icon: CheckCircle2,
    className: "text-blue-600 bg-blue-50",
  },
  acknowledged: {
    label: "Acknowledged",
    labelAr: "تم الاستلام",
    icon: CheckCircle2,
    className: "text-green-600 bg-green-50",
  },
  timeout: {
    label: "Timeout",
    labelAr: "انتهت المهلة",
    icon: AlertCircle,
    className: "text-red-600 bg-red-50",
  },
  blocked: {
    label: "Blocked",
    labelAr: "متعذر الفحص",
    icon: MinusCircle,
    className: "text-gray-600 bg-gray-100",
  },
};

export default function DiagnosticStatus({
  status,
}: DiagnosticStatusProps) {
  const config = status
    ? statusConfig[status]
    : {
        label: "Not tested",
        labelAr: "لم يتم الفحص",
        icon: MinusCircle,
        className: "text-gray-500 bg-gray-100",
      };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon
        size={14}
        className={status === "running" ? "animate-spin" : ""}
      />

      {config.label}
    </span>
  );
}