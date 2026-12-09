import { HugeiconsIcon, type HugeiconsIconProps, type IconSvgElement } from '@hugeicons/react'
import {
  Add01Icon,
  Alert02Icon,
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Bookmark01Icon,
  Briefcase01Icon,
  Call02Icon,
  Cancel01Icon,
  CheckIcon,
  CheckmarkCircle01Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleIcon,
  CloudUploadIcon,
  CommandIcon,
  Compass01Icon,
  CpuIcon,
  DatabaseIcon,
  DollarCircleIcon,
  File01Icon,
  HardDriveIcon,
  HelpCircleIcon,
  InformationCircleIcon,
  Layers01Icon,
  Link01Icon,
  Loading03Icon,
  Location01Icon,
  Mail01Icon,
  Menu01Icon,
  Mortarboard01Icon,
  Search01Icon,
  SidebarLeft01Icon,
  Shield01Icon,
  SlidersHorizontalIcon,
  SortByDown01Icon,
  SparklesIcon,
  UserIcon,
} from '@hugeicons/core-free-icons'

type IconProps = Omit<HugeiconsIconProps, 'icon'> & {
  fill?: string
}

function fromFreeIcon(icon: IconSvgElement) {
  return function FreeIcon({ size = 18, strokeWidth = 1.75, color = 'currentColor', fill, ...props }: IconProps) {
    return (
      <HugeiconsIcon
        icon={icon}
        size={size}
        strokeWidth={strokeWidth}
        color={color}
        fill={fill || 'none'}
        aria-hidden="true"
        {...props}
      />
    )
  }
}

export const AlertCircle = fromFreeIcon(AlertCircleIcon)
export const ArrowDownWideNarrow = fromFreeIcon(SortByDown01Icon)
export const ArrowLeft = fromFreeIcon(ArrowLeft01Icon)
export const ArrowRight = fromFreeIcon(ArrowRight01Icon)
export const ArrowUpRight = fromFreeIcon(ArrowUpRight01Icon)
export const Bookmark = fromFreeIcon(Bookmark01Icon)
export const BriefcaseBusiness = fromFreeIcon(Briefcase01Icon)
export const Check = fromFreeIcon(CheckIcon)
export const ChevronDown = fromFreeIcon(ChevronDownIcon)
export const CircleDollarSign = fromFreeIcon(DollarCircleIcon)
export const CircleHelp = fromFreeIcon(HelpCircleIcon)
export const Command = fromFreeIcon(CommandIcon)
export const Compass = fromFreeIcon(Compass01Icon)
export const Cpu = fromFreeIcon(CpuIcon)
export const Database = fromFreeIcon(DatabaseIcon)
export const FileText = fromFreeIcon(File01Icon)
export const GraduationCap = fromFreeIcon(Mortarboard01Icon)
export const HardDrive = fromFreeIcon(HardDriveIcon)
export const Layers = fromFreeIcon(Layers01Icon)
export const Link2 = fromFreeIcon(Link01Icon)
export const Loader2 = fromFreeIcon(Loading03Icon)
export const Mail = fromFreeIcon(Mail01Icon)
export const MapPin = fromFreeIcon(Location01Icon)
export const Menu = fromFreeIcon(Menu01Icon)
export const Phone = fromFreeIcon(Call02Icon)
export const Plus = fromFreeIcon(Add01Icon)
export const Search = fromFreeIcon(Search01Icon)
export const SidebarToggle = fromFreeIcon(SidebarLeft01Icon)
export const ShieldCheck = fromFreeIcon(Shield01Icon)
export const SlidersHorizontal = fromFreeIcon(SlidersHorizontalIcon)
export const Sparkles = fromFreeIcon(SparklesIcon)
export const UploadCloud = fromFreeIcon(CloudUploadIcon)
export const UserRound = fromFreeIcon(UserIcon)
export const X = fromFreeIcon(Cancel01Icon)

// These aliases let shadcn primitives share the same free Hugeicons set.
export const CheckIconComponent = fromFreeIcon(CheckIcon)
export const CircleCheckIcon = fromFreeIcon(CheckmarkCircle01Icon)
export const ChevronDownIconComponent = fromFreeIcon(ChevronDownIcon)
export const ChevronRightIconComponent = fromFreeIcon(ChevronRightIcon)
export const ChevronUpIconComponent = fromFreeIcon(ChevronUpIcon)
export const CircleIconComponent = fromFreeIcon(CircleIcon)
export const InfoIcon = fromFreeIcon(InformationCircleIcon)
export const Loader2Icon = fromFreeIcon(Loading03Icon)
export const OctagonXIcon = fromFreeIcon(AlertCircleIcon)
export const SearchIcon = fromFreeIcon(Search01Icon)
export const TriangleAlertIcon = fromFreeIcon(Alert02Icon)
export const XIcon = fromFreeIcon(Cancel01Icon)
