declare module "lucide-react" {
  import * as React from "react";
  export interface LucideProps extends React.SVGProps<SVGSVGElement> {
    size?: number | string;
    strokeWidth?: number | string;
    absoluteStrokeWidth?: boolean;
  }
  export type LucideIcon = React.ForwardRefExoticComponent<LucideProps & React.RefAttributes<SVGSVGElement>>;
  export const MessageCircle: LucideIcon;
  export const Instagram: LucideIcon;
  export const Shield: LucideIcon;
  export const SlidersHorizontal: LucideIcon;
  export const Fuel: LucideIcon;
  export const Gauge: LucideIcon;
  export const GitBranch: LucideIcon;
  export const ChevronRight: LucideIcon;
  export const ChevronLeft: LucideIcon;
  export const ArrowRight: LucideIcon;
  export const Calendar: LucideIcon;
  export const BadgeCheck: LucideIcon;
  export const Info: LucideIcon;
  export const Plus: LucideIcon;
  export const Pencil: LucideIcon;
  export const Trash2: LucideIcon;
  export const LogOut: LucideIcon;
  export const Upload: LucideIcon;
  export const X: LucideIcon;
  export const Loader2: LucideIcon;
  export const CarFront: LucideIcon;
  export const CheckCircle2: LucideIcon;
  export const CircleSlash: LucideIcon;
  export const Eye: LucideIcon;
  export const EyeOff: LucideIcon;
  export const MapPin: LucideIcon;
  export const Sparkles: LucideIcon;
}