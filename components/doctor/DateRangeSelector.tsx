import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DateRange } from "@/types/statistics";

interface DateRangeSelectorProps {
  value: DateRange;
  onChange: (value: DateRange) => void;
}

export function DateRangeSelector({ value, onChange }: DateRangeSelectorProps) {
  return (
    <Tabs value={value} onValueChange={(val) => onChange(val as DateRange)}>
      <TabsList>
        <TabsTrigger value="THIS_MONTH">Este Mes</TabsTrigger>
        <TabsTrigger value="LAST_3_MONTHS">Últimos 3 Meses</TabsTrigger>
        <TabsTrigger value="LAST_6_MONTHS">Últimos 6 Meses</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
