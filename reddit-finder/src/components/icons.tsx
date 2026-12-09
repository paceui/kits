import { HugeiconsIcon, type HugeiconsIconProps, type IconSvgElement } from '@hugeicons/react'
import {
  Activity01Icon,
  Alert02Icon,
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  ArrowUpDownIcon,
  Bookmark01Icon,
  Bookmark02Icon,
  BubbleChatIcon,
  Calendar01Icon,
  Cancel01Icon,
  CheckIcon,
  CheckmarkCircle01Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleIcon,
  Clock01Icon,
  CommandIcon,
  Comment01Icon,
  Compass01Icon,
  Copy01Icon,
  Delete01Icon,
  ExternalLinkIcon,
  EyeIcon,
  EyeOffIcon,
  FilterIcon,
  FireIcon,
  GlobeIcon,
  HelpCircleIcon,
  InformationCircleIcon,
  Key01Icon,
  Layers01Icon,
  LayoutGridIcon,
  Link01Icon,
  Loading03Icon,
  LockIcon,
  MagicWand01Icon,
  Menu02Icon,
  MessageMultiple01Icon,
  MoreHorizontalIcon,
  PlusSignIcon,
  RefreshIcon,
  RedditIcon,
  Search01Icon,
  Settings01Icon,
  Shield01Icon,
  SlidersHorizontalIcon,
  SortByDown01Icon,
  SparklesIcon,
  StarIcon,
  Tag01Icon,
  ThumbsUpIcon,
  Time01Icon,
  TrendingUpIcon,
  UserIcon,
  ViewIcon,
  ViewOffIcon,
  Wifi01Icon,
  ZapIcon,
} from '@hugeicons/core-free-icons'

type IconProps = Omit<HugeiconsIconProps, 'icon'>

function fromFreeIcon(icon: IconSvgElement) {
  return function FreeIcon({ size = 20, strokeWidth = 1.7, color = 'currentColor', ...props }: IconProps) {
    return <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} color={color} aria-hidden="true" {...props} />
  }
}

export const Activity = fromFreeIcon(Activity01Icon)
export const ArrowDown = fromFreeIcon(ArrowDown01Icon)
export const ArrowUp = fromFreeIcon(ArrowUp01Icon)
export const ArrowUpDown = fromFreeIcon(ArrowUpDownIcon)
export const ArrowUpRight = fromFreeIcon(ArrowUpRight01Icon)
export const Bookmark = fromFreeIcon(Bookmark01Icon)
export const BookmarkFilled = fromFreeIcon(Bookmark02Icon)
export const BubbleChat = fromFreeIcon(BubbleChatIcon)
export const Calendar = fromFreeIcon(Calendar01Icon)
export const Check = fromFreeIcon(CheckIcon)
export const ChevronDown = fromFreeIcon(ChevronDownIcon)
export const ChevronRight = fromFreeIcon(ChevronRightIcon)
export const ChevronUp = fromFreeIcon(ChevronUpIcon)
export const Clock = fromFreeIcon(Clock01Icon)
export const Command = fromFreeIcon(CommandIcon)
export const Comment = fromFreeIcon(Comment01Icon)
export const Compass = fromFreeIcon(Compass01Icon)
export const Copy = fromFreeIcon(Copy01Icon)
export const Delete = fromFreeIcon(Delete01Icon)
export const ExternalLink = fromFreeIcon(ExternalLinkIcon)
export const Eye = fromFreeIcon(EyeIcon)
export const EyeOff = fromFreeIcon(EyeOffIcon)
export const Filter = fromFreeIcon(FilterIcon)
export const Fire = fromFreeIcon(FireIcon)
export const Globe = fromFreeIcon(GlobeIcon)
export const HelpCircle = fromFreeIcon(HelpCircleIcon)
export const InformationCircle = fromFreeIcon(InformationCircleIcon)
export const Key = fromFreeIcon(Key01Icon)
export const Layers = fromFreeIcon(Layers01Icon)
export const LayoutGrid = fromFreeIcon(LayoutGridIcon)
export const Link = fromFreeIcon(Link01Icon)
export const Lock = fromFreeIcon(LockIcon)
export const MagicWand = fromFreeIcon(MagicWand01Icon)
export const Menu = fromFreeIcon(Menu02Icon)
export const MessageMultiple = fromFreeIcon(MessageMultiple01Icon)
export const MoreHorizontal = fromFreeIcon(MoreHorizontalIcon)
export const PlusSign = fromFreeIcon(PlusSignIcon)
export const Reddit = fromFreeIcon(RedditIcon)
export const Refresh = fromFreeIcon(RefreshIcon)
export const Search = fromFreeIcon(Search01Icon)
export const Settings = fromFreeIcon(Settings01Icon)
export const Shield = fromFreeIcon(Shield01Icon)
export const SlidersHorizontal = fromFreeIcon(SlidersHorizontalIcon)
export const SortByDown = fromFreeIcon(SortByDown01Icon)
export const Sparkles = fromFreeIcon(SparklesIcon)
export const Star = fromFreeIcon(StarIcon)
export const Tag = fromFreeIcon(Tag01Icon)
export const ThumbsUp = fromFreeIcon(ThumbsUpIcon)
export const Time = fromFreeIcon(Time01Icon)
export const TrendingUp = fromFreeIcon(TrendingUpIcon)
export const User = fromFreeIcon(UserIcon)
export const View = fromFreeIcon(ViewIcon)
export const ViewOff = fromFreeIcon(ViewOffIcon)
export const Wifi = fromFreeIcon(Wifi01Icon)
export const X = fromFreeIcon(Cancel01Icon)
export const Zap = fromFreeIcon(ZapIcon)

// Aliases let shadcn primitives share the same free Hugeicons set.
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
