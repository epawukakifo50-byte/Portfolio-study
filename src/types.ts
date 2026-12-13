export type Language = 'ru' | 'en';

export type ProjectCategory =
  | 'all'
  | 'costume_construction'
  | 'graphic_design'
  | 'costume_design'
  | 'environment_design'
  | 'industrial_design'
  | 'engineering_lab';

export type UserRole = 'guest' | 'student' | 'moderator' | 'admin';

export type ProjectFontSize = 'sm' | 'md' | 'lg';
export type ProjectTextAlign = 'left' | 'center' | 'right';
export type ProjectLayoutMode =
  | 'classic_split'
  | 'hero_top'
  | 'editorial_grid'
  | 'reverse_split';

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export type PageBgType = 'solid' | 'gradient' | 'tinted';
export type PageBgPattern = 'none' | 'grid' | 'dots' | 'paper';
export type PageDecorStyle =
  | 'minimal'
  | 'architectural'
  | 'gallery_frame'
  | 'editorial_lines'
  | 'exhibition_board';

export interface ProjectPageStyle {
  accentColor: string;
  bgSecondaryColor: string;
  bgType: PageBgType;
  bgPattern: PageBgPattern;
  decorStyle: PageDecorStyle;
  cardSurfaceColor?: string;
}

export interface ProjectGalleryPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface ProjectStepCard {
  subheading: string;
  subheadingEn?: string;
  body: string;
  bodyEn?: string;
  image: string;
}

export interface ProjectFeatureTakeaway {
  subheading: string;
  subheadingEn?: string;
  body: string;
  bodyEn?: string;
}

export interface ProjectReviewCard {
  quote: string;
  quoteEn?: string;
  authorName: string;
  authorRole: string;
  authorRoleEn?: string;
  avatar: string;
  dateStr?: string;
}

export interface ProjectSectionsData {
  section1Heading: string;
  section1HeadingEn?: string;
  section1Cards: ProjectStepCard[];
  section2Heading: string;
  section2HeadingEn?: string;
  section2Takeaways: ProjectFeatureTakeaway[];
  section2Image: string;
  section2PrimaryBtn: string;
  section2SecondaryBtn: string;
  section3Heading: string;
  section3HeadingEn?: string;
  section3Cards: ProjectStepCard[];
  section4Heading: string;
  section4HeadingEn?: string;
  reviews: ProjectReviewCard[];
  galleryImages?: ProjectGalleryPhoto[];
  pageStyle?: ProjectPageStyle;
  extraAttachments?: { name: string; dataUrl: string }[];
}

export interface PortfolioProjectItem {
  id: string;
  authorId: string;
  authorName: string;
  authorNameEn?: string;
  authorGroup: string;
  authorGroupEn?: string;
  title: string;
  titleEn?: string;
  subtitle: string;
  subtitleEn?: string;
  category: Exclude<ProjectCategory, 'all'>;
  concept: string;
  conceptEn?: string;
  inspiration: string;
  inspirationEn?: string;
  coverImage: string;
  sectionsJson: string;
  bgColor: string;
  textColor: string;
  fontSize: ProjectFontSize;
  textAlign: ProjectTextAlign;
  layoutMode: ProjectLayoutMode;
  status: ModerationStatus;
  moderationComment: string;
  visibility: 'public';
  createdAtMs: number;
  updatedAtMs: number;
}

export type MessageStatus = 'sent' | 'delivered' | 'read' | 'replied';

export interface ChatThreadMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  attachmentName?: string;
  attachmentData?: string;
  createdAtMs: number;
}

export interface FeedbackMessageItem {
  id: string;
  projectId: string;
  projectTitle: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  content: string;
  encryptedPayload: string;
  attachmentName: string;
  attachmentData: string;
  status: MessageStatus;
  replyText: string;
  thread?: ChatThreadMessage[];
  visibility: 'platform';
  createdAtMs: number;
  updatedAtMs: number;
}

export type NotificationType =
  | 'new_feedback'
  | 'message_status'
  | 'moderation_request'
  | 'moderation_result';

export interface UserNotificationItem {
  id: string;
  recipientId: string;
  senderId: string;
  type: NotificationType;
  title: string;
  body: string;
  projectId: string;
  read: boolean;
  createdAtMs: number;
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  studentGroup: string;
  department: string;
  role: UserRole;
  avatarUrl?: string;
  bio?: string;
  studentCardId?: string;
  notifyOnFeedback: boolean;
  notifyOnModeration: boolean;
}
