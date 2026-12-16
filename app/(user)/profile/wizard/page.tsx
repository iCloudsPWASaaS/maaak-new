"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Briefcase,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  Home,
  Languages,
  Loader2,
  MapPin,
  Mic,
  Move,
  Play,
  Sparkles,
  Square,
  Trash2,
  Upload,
  User,
  Users,
  Wallet,
} from "lucide-react";
import {
  WizardChips,
  WizardFieldShell,
  WizardInput,
  WizardSearchableChips,
  WizardSearchableSelect,
  WizardSection,
  WizardSelect,
  WizardTextarea,
  type WizardOption,
} from "@/components/profile/WizardFields";
import {
  COUNTRY_NATIONALITY_OPTIONS,
  CORE_VALUES_LIST,
  DENOMINATION_GROUPS,
  EDUCATION_OPTIONS,
  ETHNICITY_GROUPS,
  HEIGHT_OPTIONS,
  HOBBIES_GROUPS,
  IDEAL_FUTURE_LIFESTYLE_LIST,
  LANGUAGE_GROUPS,
  PROFESSION_GROUPS,
  RELIGION_OPTIONS,
} from "@/lib/workbook-catalog";

type StepMeta = {
  step: number;
  slug: string;
  title: string;
  subtitle: string;
  navLabel: string;
};

type WizardField =
  | {
      type: "select";
      col: string;
      label: string;
      options: WizardOption[];
      hint?: string;
      required?: boolean;
      full?: boolean;
      placeholder?: string;
      onChange?: (value: string) => void;
    }
  | {
      type: "searchSelect";
      col: string;
      label: string;
      options: WizardOption[];
      hint?: string;
      required?: boolean;
      full?: boolean;
      placeholder?: string;
      onChange?: (value: string) => void;
    }
  | {
      type: "input";
      col: string;
      label: string;
      hint?: string;
      required?: boolean;
      full?: boolean;
      placeholder?: string;
      maxLength?: number;
    }
  | {
      type: "textarea";
      col: string;
      label: string;
      hint?: string;
      required?: boolean;
      maxLength?: number;
    }
  | {
      type: "chips";
      col: string;
      label: string;
      options: WizardOption[];
      max: number;
      hint?: string;
      required?: boolean;
      asString?: boolean;
    }
  | {
      type: "search";
      col: string;
      label: string;
      options: WizardOption[];
      max?: number;
      hint?: string;
      required?: boolean;
      asString?: boolean;
    }
  | {
      type: "voice";
      col: string;
      label: string;
      hint?: string;
    };

type WizardSectionDef = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  fields: WizardField[];
};

const WIZARD_STEPS: StepMeta[] = [
  {
    step: 1,
    slug: "profile-about",
    title: "About Me, Background & Faith",
    subtitle: "Tell members about yourself, your background and what matters to you.",
    navLabel: "About Me, & Faith",
  },
  {
    step: 2,
    slug: "profile-lifestyle",
    title: "Lifestyle & Religious Practice",
    subtitle:
      "Tell us about your lifestyle, religious practice and the values that guide your everyday life.",
    navLabel: "Lifestyle & Religious Practice",
  },
  {
    step: 3,
    slug: "profile-family",
    title: "Family, Children & Future",
    subtitle: "Tell us about your family, children and your plans for the future.",
    navLabel: "Family, Children & Future",
  },
  {
    step: 4,
    slug: "profile-photos",
    title: "Photos",
    subtitle: "Add clear, recent photos to help potential matches get to know you.",
    navLabel: "Photos",
  },
];

function makeOptions(values: string[]): WizardOption[] {
  return values.map((value) => ({ value, label: value }));
}

function groupedOptions(
  groups: { group: string; items: string[] }[],
): WizardOption[] {
  return groups.flatMap((group) =>
    group.items.map((item) => ({
      value: item,
      label: item,
      group: group.group,
    })),
  );
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

const relationshipStatusOptions = makeOptions([
  "Single",
  "Divorced",
  "Widowed",
  "Separated",
  "Never Married",
]);

const concludedOptions = makeOptions([
  "Yes",
  "No",
  "In Process",
  "Not Applicable",
]);

const heightOptions = HEIGHT_OPTIONS.map((item) => ({
  value: String(item.cm),
  label: item.label,
}));

const weightOptions: WizardOption[] = [
  { value: "Prefer not to say", label: "Prefer not to say" },
  ...Array.from({ length: 121 }, (_, index) => 40 + index).map((kg) => ({
    value: `${kg} kg`,
    label: `${kg} kg / ${Math.round(kg * 2.20462)} lbs`,
  })),
];

const educationOptions = makeOptions(EDUCATION_OPTIONS);
const industryOptions = PROFESSION_GROUPS.map((group) => ({
  value: group.group,
  label: group.group,
}));
const professionOptions = groupedOptions(PROFESSION_GROUPS);
const ethnicityOptions = groupedOptions(ETHNICITY_GROUPS);
const nationalityOptions = makeOptions(COUNTRY_NATIONALITY_OPTIONS);
const languageOptions = groupedOptions(LANGUAGE_GROUPS);
const hobbyOptions = groupedOptions(HOBBIES_GROUPS);
const denominationOptions = groupedOptions(DENOMINATION_GROUPS);

const religionOptions: WizardOption[] = RELIGION_OPTIONS.map((option) => ({
  value: option,
  label: option
    .replace("/Islam", "")
    .replace("/Hinduism", "")
    .replace("/Sikhism", "")
    .replace("/Judaism", "")
    .replace("/Buddhism", ""),
}));

const religiousPracticeOptions = makeOptions([
  "Very practising",
  "Practising",
  "Moderately practising",
  "Occasionally practising",
  "Not practising",
  "Not religious",
  "Prefer not to say",
]);

const faithImportanceOptions = makeOptions([
  "Central",
  "Very important",
  "Important",
  "Somewhat important",
  "Not important",
]);

const familyImportanceOptions = makeOptions([
  "Central to my life",
  "Very important",
  "Important",
  "Moderately important",
  "Not a major priority",
]);

const hijabOptions = makeOptions([
  "Hijab always in public",
  "Most of the time",
  "Occasionally",
  "No, considering it",
  "No",
  "Niqab",
  "Other",
  "Prefer not to say",
]);

const facialHairOptions = makeOptions([
  "Full beard",
  "Short or trimmed beard",
  "Stubble",
  "Clean-shaven",
  "Varies",
  "Prefer not to say",
]);

const smokingOptions = makeOptions([
  "Never",
  "Occasionally",
  "Regularly",
  "Social",
  "Trying to quit",
  "Prefer not to say",
]);

const alcoholOptions = makeOptions([
  "Never",
  "Occasionally",
  "Regularly",
  "Social",
  "Prefer not to say",
]);

const dietaryOptions = makeOptions([
  "No dietary restrictions",
  "Halal",
  "Kosher",
  "Vegetarian",
  "Vegan",
  "Pescatarian",
  "Jain diet",
  "Gluten-free",
  "Dairy-free",
  "Other - please specify",
  "Prefer not to say",
]);

const activityOptions = makeOptions([
  "Minimal physical activity",
  "Light walking or occasional exercise",
  "Regular walking or exercise",
  "Frequent exercise or sports",
  "Intensive physical activity or training",
  "Prefer not to say",
]);

const valuesOptions = makeOptions(CORE_VALUES_LIST);

const lifeOutlookOptions = makeOptions([
  "Traditional",
  "Mostly traditional",
  "Balance of traditional & modern",
  "Mostly modern",
  "Modern",
]);

const decisionOptions = makeOptions([
  "Partner and I decide together",
  "Family input is important",
  "I value advice but decide independently",
  "Depends on the decision",
]);

const culturalOptions = makeOptions([
  "Very important",
  "Somewhat important",
  "Flexible",
  "Not important",
  "Prefer not to say",
]);

const childrenCountOptions = makeOptions([
  "None",
  "1",
  "2",
  "3",
  "4",
  "5+",
]);

const childrenAgeOptions = makeOptions([
  "Under 2",
  "2-4",
  "5-7",
  "8-11",
  "12-15",
  "16-17",
  "18+",
]);

const wantsMoreChildrenOptions = makeOptions([
  "Definitely",
  "Open to it",
  "Unsure",
  "Probably not",
  "Definitely not",
]);

const parentingOptions = makeOptions([
  "Children live with me full-time",
  "Children live with me most of the time",
  "Shared parenting",
  "Children stay with me regularly",
  "Children primarily live with their other parent",
  "Adult children / living independently",
  "Prefer not to say",
]);

const blendedOptions = makeOptions([
  "Very comfortable",
  "Open to it",
  "Depends",
  "Unsure",
  "Not for me",
]);

const stepParentOptions = makeOptions([
  "Very comfortable",
  "Comfortable",
  "Open to it",
  "Depends on the circumstances",
  "Unsure",
  "Not for me",
]);

const livingArrangementOptions = makeOptions([
  "Own home",
  "Renting",
  "Living with family",
  "Shared accommodation",
  "Other",
]);

const relocationOptions = makeOptions([
  "Yes",
  "Possibly",
  "Locally",
  "Within my region",
  "Within the UK",
  "Internationally",
  "No, I need to remain where I am",
]);

const longDistanceOptions = makeOptions(["Yes", "Maybe", "No"]);

const idealLocationOptions = makeOptions([
  "City",
  "Suburbs",
  "Small town",
  "Countryside",
  "Abroad",
]);

const workFamilyOptions = makeOptions([
  "Family comes first",
  "Career comes first",
  "A balanced approach to work and family",
  "Flexible depending on circumstances",
  "Prefer not to say",
]);

const financialOptions = makeOptions([
  "Shared equally",
  "Shared proportionately based on income",
  "One partner is the main financial provider",
  "Financially independent from each other",
  "Flexible depending on circumstances",
  "Open to discussing with my partner",
  "Prefer not to say",
]);

const householdOptions = makeOptions([
  "Shared equally",
  "Shared based on availability and ability",
  "Traditional household roles",
  "One partner takes primary responsibility",
  "Flexible depending on circumstances",
  "Open to discussing with my partner",
  "Prefer not to say",
]);

const childrenFaithOptions = makeOptions([
  "Essential",
  "Very important",
  "Somewhat important",
  "Not very important",
  "Not important",
  "Open to an interfaith upbringing",
  "Prefer children to choose their own beliefs",
  "Not applicable - I do not follow a religion",
  "Prefer not to say",
]);

const futureEmploymentOptions = makeOptions([
  "Work full-time",
  "Work part-time",
  "Be self-employed or run a business",
  "Focus on family and household responsibilities",
  "Pursue further education or training",
  "Return to employment in the future",
  "Retire or remain retired",
  "Flexible depending on family circumstances",
  "Undecided",
  "Prefer not to say",
]);

const lifestyleOptions = makeOptions(IDEAL_FUTURE_LIFESTYLE_LIST);

const availabilityOptions = makeOptions([
  "Every day after 5pm",
  "Some weekday evenings",
  "Weekends only",
  "Occasionally on weekdays",
  "Limited availability",
]);

const meetingFrequencyOptions = makeOptions([
  "Once a week",
  "A few times a month",
  "Once a month",
  "Whenever our schedules allow",
]);

const travelOptions = makeOptions([
  "Within my city",
  "Within my region",
  "Anywhere in the UK",
  "Internationally",
]);

const firstDateOptions = makeOptions([
  "Coffee or tea",
  "A meal",
  "A walk",
  "A cultural or faith-compatible activity",
  "A video call first",
]);

const intentionOptions = makeOptions([
  "Marriage",
  "Long-term relationship",
  "Still exploring",
]);

const marriageTimelineOptions = makeOptions([
  "Within 6 months",
  "6-12 months",
  "1-2 years",
  "More than 2 years",
  "Open to discussion",
]);

const journeyStageOptions = makeOptions([
  "Never married",
  "Divorced",
  "Widowed",
]);

export default function ProfileWizardPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [profile, setProfile] = useState<Record<string, unknown>>({});
  const [photos, setPhotos] = useState<
    {
      id: string;
      url: string;
      is_primary: boolean;
      sort_order?: number;
      focal_x?: number | null;
      focal_y?: number | null;
    }[]
  >([]);
  const [repositionPhotoId, setRepositionPhotoId] = useState<string | null>(
    null,
  );
  const [repositionFocal, setRepositionFocal] = useState({ x: 50, y: 50 });
  const [repositionZoom, setRepositionZoom] = useState(1);
  const [repositionSaving, setRepositionSaving] = useState(false);
  const [repositionDragging, setRepositionDragging] = useState(false);
  const repositionFrameRef = useRef<HTMLDivElement | null>(null);
  const repositionDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    width: number;
    height: number;
  } | null>(null);
  const repositionFocalRef = useRef({ x: 50, y: 50 });
  const [completion, setCompletion] = useState<{
    percentage: number;
    hasMinimumPhotos: boolean;
    canPublish: boolean;
    missingFields: string[];
  }>({
    percentage: 0,
    hasMinimumPhotos: false,
    canPublish: false,
    missingFields: [],
  });
  const [saving, setSaving] = useState(false);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const secondsRef = useRef(0);

  const getString = useCallback(
    (col: string) => String(profile[col] ?? ""),
    [profile],
  );

  const setField = useCallback((col: string, value: unknown) => {
    setProfile((previous) => ({ ...previous, [col]: value }));
  }, []);

  const setMultiValue = useCallback(
    (col: string, values: string[], asString = false) => {
      setField(col, asString ? values.join(", ") : values);
    },
    [setField],
  );

  const loadMyProfile = useCallback(
    async (options?: { preserveStep?: boolean }) => {
      const response = await fetch("/api/v1/profiles/me");
      if (!response.ok) return;
      const json = await response.json();
      setProfile(json.data?.profile || {});
      setPhotos(json.data?.photos || []);
      if (json.data?.completion) setCompletion(json.data.completion);
      if (!options?.preserveStep) {
        const step = Number(json.data?.profile?.wizard_step || 1);
        if (step >= 1) setCurrentStep(Math.min(step, WIZARD_STEPS.length));
      }
    },
    [],
  );

  useEffect(() => {
    void loadMyProfile();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [loadMyProfile]);

  useEffect(() => {
    if (!message && !error) return;
    const timeout = setTimeout(() => {
      setMessage(null);
      setError(null);
    }, 5000);
    return () => clearTimeout(timeout);
  }, [message, error]);

  const gender = getString("gender").trim().toLowerCase();
  const isFemale = gender === "female" || gender === "woman";
  const isMale = gender === "male" || gender === "man";

  const sections = useMemo<Record<number, WizardSectionDef[]>>(
    () => ({
      1: [
        {
          icon: User,
          title: "The Basics",
          description: "Key details you want members to know.",
          fields: [
            {
              type: "select",
              col: "relationship_status",
              label: "Relationship Status",
              options: relationshipStatusOptions,
              required: true,
              full: true,
            },
            {
              type: "select",
              col: "previous_relationship_concluded",
              label: "Past Relationship Legally Concluded?",
              options: concludedOptions,
              required: true,
              full: true,
            },
            {
              type: "select",
              col: "height_cm",
              label: "Height",
              options: heightOptions,
              placeholder: "Select height",
              full: true,
            },
            {
              type: "select",
              col: "weight_display",
              label: "Weight",
              options: weightOptions,
              placeholder: "Select weight",
              hint: "Prefer not to say is available.",
              full: true,
            },
          ],
        },
        {
          icon: BookOpen,
          title: "Background & Faith",
          description: "Your cultural, ethnic and religious background.",
          fields: [
            {
              type: "select",
              col: "religion",
              label: "Religion",
              options: religionOptions,
              required: true,
              full: true,
            },
            {
              type: "searchSelect",
              col: "ethnicity",
              label: "Ethnicity",
              options: ethnicityOptions,
              placeholder: "Search ethnicity",
              required: true,
              full: true,
            },
            {
              type: "search",
              col: "nationalities",
              label: "Nationality",
              options: nationalityOptions,
              max: 10,
              hint: "Searchable multi-select. Choose up to 10.",
              full: true,
            },
          ],
        },
        {
          icon: Briefcase,
          title: "Career & Education",
          description: "Your education and working life.",
          fields: [
            {
              type: "select",
              col: "education_level",
              label: "Education Level",
              options: educationOptions,
              required: true,
              full: true,
            },
            {
              type: "input",
              col: "job_title",
              label: "Job Title",
              placeholder: "Enter your job title",
              full: true,
            },
            {
              type: "searchSelect",
              col: "profession_category",
              label: "Industry",
              options: industryOptions,
              placeholder: "Search industry",
              full: true,
            },
            {
              type: "searchSelect",
              col: "profession",
              label: "Profession",
              options: professionOptions,
              placeholder: "Search profession",
              full: true,
              onChange: (value) => {
                setField("profession", value);
                const group = PROFESSION_GROUPS.find((item) =>
                  item.items.includes(value),
                );
                setField("profession_category", group?.group || "Other");
              },
            },
            {
              type: "select",
              col: "employment_status",
              label: "Employment Status",
              options: makeOptions([
                "Employed",
                "Self-employed",
                "Student",
                "Not currently working",
                "Retired",
                "Prefer not to say",
              ]),
              full: true,
            },
          ],
        },
        {
          icon: Languages,
          title: "Language & Interests",
          description: "How you communicate and what you enjoy.",
          fields: [
            {
              type: "search",
              col: "languages_spoken",
              label: "Languages Spoken",
              options: languageOptions,
              hint: "Search and select all the languages you speak.",
              full: true,
            },
            {
              type: "search",
              col: "hobbies_interests",
              label: "Hobbies & Interests",
              options: hobbyOptions,
              max: 10,
              hint: "Choose up to 10 interests.",
              full: true,
            },
          ],
        },
        {
          icon: Sparkles,
          title: "About Me",
          description: "Introduce yourself in a few words.",
          fields: [
            {
              type: "textarea",
              col: "short_bio",
              label: "Short Bio",
              hint: "Write a few sentences about yourself.",
              maxLength: 300,
            },
          ],
        },
        {
          icon: Mic,
          title: "Add a Personal Touch",
          description: "Optional - record a voice note in your own words.",
          fields: [
            {
              type: "voice",
              col: "voice_bio_url",
              label: "Voice Note Bio",
              hint: "Record a voice note up to 120 seconds.",
            },
          ],
        },
      ],
      2: [
        {
          icon: BookOpen,
          title: "Faith & Religious Practice",
          description: "Your religious practice and how faith fits into daily life.",
          fields: [
            {
              type: "select",
              col: "religious_practice",
              label: "Religious Practice",
              options: religiousPracticeOptions,
              required: true,
              full: true,
            },
            ...((() => {
              const r = (getString("religion") || "").trim().toLowerCase();
              const hideDenom = !r || ["spiritual but not religious", "agnostic", "atheist", "no religion", "prefer not to say"].includes(r);
              return hideDenom
                ? []
                : [{
                    type: "search" as const,
                    col: "religious_denomination",
                    label: "Religious Denomination or Tradition",
                    options: denominationOptions,
                    max: 3,
                    hint: "Grouped by religion. Search and select up to 3 where relevant.",
                    full: true,
                    asString: true,
                  }];
            })()),
          ],
        },
        ...((isFemale || isMale)
          ? [
              {
                icon: User,
                title: "Personal Appearance",
                description: "Optional personal appearance details.",
                fields: [
                  ...(isFemale
                    ? [
                        {
                          type: "select" as const,
                          col: "hijab_preference",
                          label: "Hijab / Head Covering",
                          options: hijabOptions,
                          full: true,
                        },
                      ]
                    : []),
                  ...(isMale
                    ? [
                        {
                          type: "select" as const,
                          col: "facial_hair",
                          label: "Facial Hair",
                          options: facialHairOptions,
                          full: true,
                        },
                      ]
                    : []),
                ],
              },
            ]
          : []),
        {
          icon: Activity,
          title: "Lifestyle & Daily Habits",
          description: "Your day-to-day lifestyle choices and habits.",
          fields: [
            {
              type: "select",
              col: "smoking",
              label: "Smoking",
              options: smokingOptions,
              required: true,
              full: true,
            },
            {
              type: "select",
              col: "alcohol",
              label: "Alcohol Consumption",
              options: alcoholOptions,
              required: true,
              full: true,
            },
            {
              type: "chips",
              col: "dietary_preferences",
              label: "Dietary Preferences",
              options: dietaryOptions,
              max: 3,
              hint: "Multi-select up to 3.",
              full: true,
            },
            {
              type: "select",
              col: "activity_level",
              label: "Activity Level",
              options: activityOptions,
              full: true,
            },
          ],
        },
        {
          icon: Heart,
          title: "Personal Values",
          description: "The core values and outlook that guide you.",
          fields: [
            {
              type: "chips",
              col: "my_top_values",
              label: "Which 5 Values Matter Most to You?",
              options: valuesOptions,
              max: 5,
              required: true,
              full: true,
            },
            {
              type: "select",
              col: "family_importance",
              label: "How Important Is Family in Your Everyday Life?",
              options: familyImportanceOptions,
              full: true,
            },
            {
              type: "select",
              col: "faith_importance",
              label: "How Important Is Faith in Your Everyday Life?",
              options: faithImportanceOptions,
              full: true,
            },
            {
              type: "select",
              col: "life_outlook",
              label: "How Would You Describe Your Outlook on Life?",
              options: lifeOutlookOptions,
              full: true,
            },
            {
              type: "select",
              col: "decision_making_style",
              label: "When Making Major Life Decisions, What Matters Most?",
              options: decisionOptions,
              full: true,
            },
            {
              type: "select",
              col: "cultural_traditions_importance",
              label:
                "How Important Are Cultural Traditions and Customs in Your Future Household?",
              options: culturalOptions,
              full: true,
            },
          ],
        },
        {
          icon: Compass,
          title: "Future & Lifestyle",
          description: "The life you hope to build together.",
          fields: [
            {
              type: "select",
              col: "future_employment_plans",
              label: "What Are Your Plans Regarding Employment in the Future?",
              options: futureEmploymentOptions,
              full: true,
            },
            {
              type: "chips",
              col: "ideal_future_lifestyle",
              label: "Select Up to 5 Lifestyle Aspirations",
              options: lifestyleOptions,
              max: 5,
              required: true,
              full: true,
            },
          ],
        },
        {
          icon: CalendarDays,
          title: "Wellbeing & Daily Rhythm",
          description: "The rhythm of your week and how you like to meet.",
          fields: [
            {
              type: "select",
              col: "usual_availability",
              label: "When Are You Usually Available?",
              options: availabilityOptions,
              full: true,
            },
            {
              type: "select",
              col: "ideal_meeting_frequency",
              label: "How Often Would You Like to Meet?",
              options: meetingFrequencyOptions,
              full: true,
            },
            {
              type: "select",
              col: "date_travel_comfort",
              label: "How Far Would You Travel for a First Meeting?",
              options: travelOptions,
              full: true,
            },
            {
              type: "select",
              col: "preferred_first_date_style",
              label: "What Is Your Preferred First Date Style?",
              options: firstDateOptions,
              full: true,
            },
          ],
        },
      ],
      3: [
        {
          icon: Users,
          title: "Children & Parenthood",
          description: "Your children and plans for growing your family.",
          fields: [
            {
              type: "select",
              col: "children_count",
              label: "How Many Children Do You Have?",
              options: childrenCountOptions,
              required: true,
              full: true,
            },
            {
              type: "chips",
              col: "children_ages",
              label: "Age of Children",
              options: childrenAgeOptions,
              max: 10,
              full: true,
            },
            {
              type: "select",
              col: "wants_more_children",
              label: "Would You Like More Children?",
              options: wantsMoreChildrenOptions,
              full: true,
            },
            {
              type: "select",
              col: "parenting_arrangement",
              label: "Parenting Arrangement",
              options: parentingOptions,
              full: true,
            },
          ],
        },
        {
          icon: Users,
          title: "Blended Family",
          description: "Your views on building a blended family.",
          fields: [
            {
              type: "select",
              col: "blended_family_comfort",
              label: "How Do You Feel About Building a Blended Family?",
              options: blendedOptions,
              full: true,
            },
            {
              type: "select",
              col: "step_parent_comfort",
              label: "How Do You Feel About Becoming a Step-Parent?",
              options: stepParentOptions,
              full: true,
            },
          ],
        },
        {
          icon: Home,
          title: "Home & Extended Family",
          description: "Your current situation and views on family involvement.",
          fields: [
            {
              type: "select",
              col: "current_living_arrangement",
              label: "What Is Your Current Living Arrangement?",
              options: livingArrangementOptions,
              full: true,
            },
            {
              type: "select",
              col: "extended_family_living",
              label: "How Close Would You Like to Live to Your Family?",
              options: relocationOptions,
              full: true,
            },
            {
              type: "select",
              col: "extended_family_involvement",
              label: "How Involved Would You Like Your Family to Be?",
              options: makeOptions([
                "Minimal involvement",
                "Some involvement (input and advice)",
                "Very involved",
                "Depends on the relationship",
                "Prefer not to say",
              ]),
              full: true,
            },
          ],
        },
        {
          icon: MapPin,
          title: "Location & Future",
          description: "Your flexibility and future location plans.",
          fields: [
            {
              type: "select",
              col: "relocation_willingness",
              label: "Would You Relocate for the Right Relationship?",
              options: relocationOptions,
              full: true,
            },
            {
              type: "select",
              col: "long_distance_consideration",
              label: "Would You Consider a Long-Distance Relationship Initially?",
              options: longDistanceOptions,
              full: true,
            },
            {
              type: "select",
              col: "ideal_living_environment",
              label: "Where Would You Ideally Live?",
              options: idealLocationOptions,
              full: true,
            },
          ],
        },
        {
          icon: Wallet,
          title: "Shared Responsibilities",
          description:
            "Your approach to work, finances, household and raising children.",
          fields: [
            {
              type: "select",
              col: "work_family_balance",
              label: "How Do You Manage Work and Family Life?",
              options: workFamilyOptions,
              full: true,
            },
            {
              type: "select",
              col: "financial_management",
              label: "How Do You View Financial Responsibilities in a Relationship?",
              options: financialOptions,
              full: true,
            },
            {
              type: "select",
              col: "household_responsibilities",
              label: "How Do You Prefer Household Responsibilities to Be Managed?",
              options: householdOptions,
              full: true,
            },
            {
              type: "select",
              col: "children_faith_upbringing",
              label: "How Important Is It That Children Are Raised in Line With Your Faith?",
              options: childrenFaithOptions,
              full: true,
            },
          ],
        },
        {
          icon: Heart,
          title: "Relationship Intention",
          description: "What you are looking for and how you approach marriage.",
          fields: [
            {
              type: "select",
              col: "looking_for_intention",
              label: "What Are You Looking For?",
              options: intentionOptions,
              required: true,
              full: true,
            },
            {
              type: "select",
              col: "marriage_timeline",
              label: "Ideal Marriage Timeline",
              options: marriageTimelineOptions,
              full: true,
            },
            {
              type: "select",
              col: "relationship_journey_stage",
              label: "Relationship Journey Stage",
              options: journeyStageOptions,
              full: true,
            },
          ],
        },
      ],
    }),
    [isFemale, isMale, setField],
  );

  const activeStep = WIZARD_STEPS[currentStep - 1];
  const fallbackCompletion = [15, 40, 75, 100][currentStep - 1] || 0;
  const displayCompletion =
    completion.percentage > 0 ? completion.percentage : fallbackCompletion;

  async function handleSaveStep(publish = false): Promise<boolean> {
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const profileUpdates: Record<string, unknown> = { ...profile };
      delete profileUpdates.weight_display;
      const response = await fetch("/api/v1/profiles/me/answers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileUpdates,
          wizard_step: currentStep,
          publish,
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(
          json.errors?.[0]?.message || json.message || "Could not save profile.",
        );
        return false;
      }
      setProfile(json.data.profile);
      setCompletion(json.data.completion);
      setMessage(
        publish
          ? "Your profile is published and your matches have been refreshed."
          : "Your progress has been saved.",
      );
      return true;
    } catch {
      setError("Network error while saving profile.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  function validateStep(): string | null {
    for (const section of sections[currentStep] || []) {
      for (const field of section.fields) {
        if (!("required" in field) || !field.required) continue;
        const value = profile[field.col];
        const filled = Array.isArray(value)
          ? value.length > 0
          : typeof value === "string"
            ? value.trim().length > 0
            : value !== null && value !== undefined;
        if (!filled) return `${field.label} is required.`;
      }
    }
    return null;
  }

  async function handleNext() {
    const validationError = validateStep();
    if (validationError) {
      setError(validationError);
      return;
    }
    const saved = await handleSaveStep(false);
    if (saved) setCurrentStep((step) => Math.min(WIZARD_STEPS.length, step + 1));
  }

  async function handleComplete() {
    if (photos.length < 2) {
      setError("Upload at least 2 photographs before completing your profile.");
      return;
    }
    await handleSaveStep(true);
  }

  async function uploadVoiceBio(blob: Blob, durationSec: number) {
    setVoiceBusy(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", blob, `voice-bio-${Date.now()}.webm`);
      formData.append("mediaType", "voice_bio");
      formData.append("durationSec", String(Math.max(1, Math.min(120, durationSec))));
      const response = await fetch("/api/v1/profiles/photos", {
        method: "POST",
        body: formData,
      });
      const json = await response.json();
      if (!response.ok) {
        setError(json.message || "Voice note upload failed.");
        return;
      }
      setField("voice_bio_url", json.data.voice_bio_url);
      setField("voice_bio_duration_sec", json.data.voice_bio_duration_sec);
      setMessage("Voice note saved.");
    } catch {
      setError("Voice note upload failed.");
    } finally {
      setVoiceBusy(false);
    }
  }

  async function startRecording() {
    if (
      typeof MediaRecorder === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setError("Voice recording is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      secondsRef.current = 0;
      setRecordingSeconds(0);
      setRecording(true);

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size > 0) void uploadVoiceBio(blob, secondsRef.current);
      };

      recorder.start();
      timerRef.current = setInterval(() => {
        secondsRef.current += 1;
        setRecordingSeconds(secondsRef.current);
        if (secondsRef.current >= 120 && recorderRef.current?.state === "recording") {
          recorderRef.current.stop();
        }
      }, 1000);
    } catch {
      setError("Microphone access was denied.");
    }
  }

  function stopRecording() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    setRecording(false);
  }

  async function uploadPhoto(file: File, index: number) {
    setError(null);
    setMessage(null);
    setPhotoBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("mediaType", "photo");
      formData.append("isPrimary", String(index === 0 && photos.length === 0));
      const response = await fetch("/api/v1/profiles/photos", {
        method: "POST",
        body: formData,
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(json.message || "Photo upload failed.");
        return;
      }
      await loadMyProfile({ preserveStep: true });
      setMessage("Photograph added to your profile.");
    } catch {
      setError("Photo upload failed. Please check your connection and try again.");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function replacePhoto(id: string, file: File, makePrimary: boolean) {
    setError(null);
    setMessage(null);
    setPhotoBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("isPrimary", String(makePrimary));
      const response = await fetch(`/api/v1/profiles/photos/${id}`, {
        method: "PATCH",
        body: formData,
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(json.message || "Photo replacement failed.");
        return;
      }
      await loadMyProfile({ preserveStep: true });
      setMessage("Photograph replaced.");
    } catch {
      setError("Photo replacement failed. Please check your connection and try again.");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function patchPhoto(id: string, payload: Record<string, unknown>) {
    setError(null);
    setMessage(null);
    setPhotoBusy(true);
    try {
      const response = await fetch(`/api/v1/profiles/photos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(json.message || "Photo update failed.");
        return;
      }
      await loadMyProfile({ preserveStep: true });
    } catch {
      setError("Photo update failed. Please check your connection and try again.");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function deletePhoto(id: string) {
    setError(null);
    setMessage(null);
    setPhotoBusy(true);
    try {
      const response = await fetch(`/api/v1/profiles/photos/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        setError("Photograph could not be removed.");
        return;
      }
      await loadMyProfile({ preserveStep: true });
      setMessage("Photograph removed.");
    } catch {
      setError("Photograph could not be removed. Please try again.");
    } finally {
      setPhotoBusy(false);
    }
  }

  function movePhoto(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    void patchPhoto(photos[index].id, { sortOrder: target + 1 });
  }

  function openReposition(photo: {
    id: string;
    focal_x?: number | null;
    focal_y?: number | null;
  }) {
    const next = {
      x: Number.isFinite(Number(photo.focal_x)) ? Number(photo.focal_x) : 50,
      y: Number.isFinite(Number(photo.focal_y)) ? Number(photo.focal_y) : 50,
    };
    setRepositionFocal(next);
    repositionFocalRef.current = next;
    setRepositionZoom(1.4);
    setRepositionPhotoId(photo.id);
  }

  function updateRepositionFocal(next: { x: number; y: number }) {
    const clamped = {
      x: Math.max(0, Math.min(100, Math.round(next.x))),
      y: Math.max(0, Math.min(100, Math.round(next.y))),
    };
    repositionFocalRef.current = clamped;
    setRepositionFocal(clamped);
  }

  function handleRepositionPointerDown(
    event: React.PointerEvent<HTMLDivElement>,
  ) {
    if (repositionSaving) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    repositionDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: repositionFocalRef.current.x,
      originY: repositionFocalRef.current.y,
      width: rect.width || 1,
      height: rect.height || 1,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // ignore
    }
    setRepositionDragging(true);
  }

  function handleRepositionPointerMove(
    event: React.PointerEvent<HTMLDivElement>,
  ) {
    const drag = repositionDragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dx = ((event.clientX - drag.startX) / drag.width) * 100;
    const dy = ((event.clientY - drag.startY) / drag.height) * 100;
    updateRepositionFocal({ x: drag.originX - dx, y: drag.originY - dy });
  }

  function handleRepositionPointerUp(
    event: React.PointerEvent<HTMLDivElement>,
  ) {
    const drag = repositionDragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    repositionDragRef.current = null;
    setRepositionDragging(false);
  }

  function nudgeReposition(dx: number, dy: number) {
    updateRepositionFocal({
      x: repositionFocalRef.current.x + dx,
      y: repositionFocalRef.current.y + dy,
    });
  }

  function setRepositionFromClientPoint(clientX: number, clientY: number) {
    const rect = repositionFrameRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    updateRepositionFocal({ x, y });
  }

  async function saveReposition() {
    if (!repositionPhotoId) return;
    setRepositionSaving(true);
    try {
      const response = await fetch(
        `/api/v1/profiles/photos/${repositionPhotoId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            focalX: repositionFocal.x,
            focalY: repositionFocal.y,
          }),
        },
      );
      const json = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(json.message || "Could not save photo position.");
        return;
      }
      await loadMyProfile({ preserveStep: true });
      setRepositionPhotoId(null);
      setMessage("Photo position saved.");
    } catch {
      setError("Could not save photo position. Please try again.");
    } finally {
      setRepositionSaving(false);
    }
  }

  function renderField(field: WizardField) {
    const raw = profile[field.col];

    if (field.type === "select") {
      return (
        <WizardSelect
          key={field.col}
          label={field.label}
          value={getString(field.col)}
          options={field.options}
          hint={field.hint}
          required={field.required}
          full={field.full ?? true}
          placeholder={field.placeholder}
          onChange={field.onChange || ((value) => setField(field.col, value))}
        />
      );
    }

    if (field.type === "searchSelect") {
      return (
        <WizardSearchableSelect
          key={field.col}
          label={field.label}
          value={getString(field.col)}
          options={field.options}
          hint={field.hint}
          required={field.required}
          full={field.full ?? true}
          placeholder={field.placeholder}
          onChange={field.onChange || ((value) => setField(field.col, value))}
        />
      );
    }

    if (field.type === "input") {
      return (
        <WizardInput
          key={field.col}
          label={field.label}
          value={getString(field.col)}
          placeholder={field.placeholder}
          hint={field.hint}
          required={field.required}
          full={field.full ?? true}
          maxLength={field.maxLength}
          onChange={(value) => setField(field.col, value)}
        />
      );
    }

    if (field.type === "textarea") {
      return (
        <WizardTextarea
          key={field.col}
          label={field.label}
          value={getString(field.col)}
          placeholder="Write a few sentences about yourself..."
          hint={field.hint}
          required={field.required}
          maxLength={field.maxLength}
          onChange={(value) => setField(field.col, value)}
        />
      );
    }

    if (field.type === "chips") {
      return (
        <WizardChips
          key={field.col}
          label={field.label}
          values={asStringArray(raw)}
          options={field.options}
          max={field.max}
          hint={field.hint}
          required={field.required}
          onChange={(values) => setMultiValue(field.col, values, field.asString)}
        />
      );
    }

    if (field.type === "search") {
      return (
        <WizardSearchableChips
          key={field.col}
          label={field.label}
          values={asStringArray(raw)}
          options={field.options}
          max={field.max}
          hint={field.hint}
          required={field.required}
          onChange={(values) =>
            setMultiValue(field.col, values, field.asString)
          }
        />
      );
    }

    const voiceUrl = getString("voice_bio_url");
    return (
      <WizardFieldShell
        key={field.col}
        label={field.label}
        hint={field.hint}
        full
      >
        <div className="rounded-xl border border-[#E8E0D4] bg-[#FBF7F2] p-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={voiceBusy}
              onClick={recording ? stopRecording : startRecording}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50 ${
                recording ? "bg-rose-700" : "bg-[#14110E]"
              }`}
            >
              {voiceBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : recording ? (
                <Square className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
              <span>
                {voiceBusy
                  ? "Saving voice note..."
                  : recording
                    ? "Stop recording"
                    : voiceUrl
                      ? "Record a new voice note"
                      : "Record voice note"}
              </span>
            </button>
            <span className="text-[11px] font-medium text-[#6B6155]">
              {recording
                ? `${recordingSeconds}s / 120s`
                : voiceUrl
                  ? `Saved (${Number(profile.voice_bio_duration_sec || 0)}s)`
                  : "No voice note yet"}
            </span>
          </div>
          {voiceUrl && (
            <audio controls src={voiceUrl} className="mt-3 h-9 w-full" />
          )}
        </div>
      </WizardFieldShell>
    );
  }

  function renderPhotoSlots() {
    return (
      <WizardSection
        icon={Camera}
        title="Your Photos"
        description="Upload between 2 and 6 photos. The first photo will be your main profile photo."
      >
        <div className="sm:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-semibold text-[#6B6155]">
              {photoBusy
                ? "Uploading and screening photo…"
                : `${photos.length} of 6 photos uploaded`}
            </p>
            <p className="text-[11px] text-[#6B6155]">
              2 photos minimum · 6 photos maximum
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 6 }, (_, index) => {
              const photo = photos[index];
              if (!photo) {
                return (
                  <label
                    key={`empty-${index}`}
                    className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#C59B5F] bg-[#FBF7F2] px-4 text-center transition hover:border-[#A97C3F] hover:bg-[#FBF7F2]"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F2EBE0] text-[#9C743C]">
                      <Upload className="h-5 w-5" />
                    </div>
                    <span className="mt-3 text-xs font-semibold text-[#201A14]">
                      {index === 0 ? "Add Photo (Main Photo)" : "Add Photo"}
                    </span>
                    <span className="mt-1 text-[10px] text-[#6B6155]">
                      JPEG, PNG, WebP or AVIF
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      disabled={photoBusy}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void uploadPhoto(file, index);
                        event.target.value = "";
                      }}
                    />
                  </label>
                );
              }

              return (
                <div
                  key={photo.id}
                  className="overflow-hidden rounded-2xl border border-[#E8E0D4] bg-white"
                >
                  <div className="relative h-48 bg-[#EFE7DC]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={`Profile photo ${index + 1}`}
                      className="h-full w-full object-cover"
                      style={{
                        objectPosition: `${Number.isFinite(Number(photo.focal_x)) ? Number(photo.focal_x) : 50}% ${Number.isFinite(Number(photo.focal_y)) ? Number(photo.focal_y) : 50}%`,
                      }}
                    />
                    {photo.is_primary && (
                      <span className="absolute top-2 left-2 rounded-full bg-[#14110E]/85 px-2.5 py-1 text-[10px] font-bold text-[#9C743C]">
                        Main Photo
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <span className="text-[11px] font-semibold text-[#201A14]">
                      Photo #{index + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      {!photo.is_primary && (
                        <button
                          type="button"
                          aria-label="Make main photo"
                          title="Make main photo"
                          onClick={() => void patchPhoto(photo.id, { isPrimary: true })}
                          className="rounded-md p-1.5 text-[#9C743C] hover:bg-[#F2EBE0]"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Reposition photo"
                        title="Reposition photo"
                        onClick={() => openReposition(photo)}
                        className="rounded-md p-1.5 text-[#6B6155] hover:bg-[#F2EBE0]"
                      >
                        <Move className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move photo left"
                        disabled={index === 0}
                        onClick={() => movePhoto(index, -1)}
                        className="rounded-md p-1.5 text-[#6B6155] hover:bg-[#F2EBE0] disabled:opacity-30"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move photo right"
                        disabled={index === photos.length - 1}
                        onClick={() => movePhoto(index, 1)}
                        className="rounded-md p-1.5 text-[#6B6155] hover:bg-[#F2EBE0] disabled:opacity-30"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <label
                        className="cursor-pointer rounded-md p-1.5 text-[#9C743C] hover:bg-[#F2EBE0]"
                        title="Replace photo"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="hidden"
                          disabled={photoBusy}
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file)
                              void replacePhoto(photo.id, file, photo.is_primary);
                            event.target.value = "";
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        aria-label="Delete photo"
                        onClick={() => void deletePhoto(photo.id)}
                        className="rounded-md p-1.5 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl bg-[#F2EBE0]/60 p-4 text-[11px] leading-5 text-[#6B6155]">
            <p className="font-semibold text-[#201A14]">Photo guidelines</p>
            <ul className="mt-2 grid list-disc gap-1 pl-4 marker:text-[#A97C3F] sm:grid-cols-2">
              <li>Upload between 2 and 6 clear, recent photos.</li>
              <li>The first photograph will be your main profile photo.</li>
              <li>Use a recent photo where your face is clearly visible.</li>
              <li>Use the reposition button to drag a photo into frame.</li>
              <li>Avoid photos with children, contact details or group crops.</li>
              <li>No inappropriate images or impersonation.</li>
            </ul>
          </div>

          {repositionPhotoId &&
            (() => {
              const photo = photos.find((p) => p.id === repositionPhotoId);
              if (!photo) return null;
              return (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
                  onClick={() => {
                    if (!repositionSaving) setRepositionPhotoId(null);
                  }}
                >
                  <div
                    className="w-full max-w-md rounded-2xl border border-[#E8E0D4] bg-white p-4 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="text-sm font-semibold text-[#201A14]">
                      Reposition photo
                    </p>
                    <p className="mt-1 text-[11px] text-[#6B6155]">
                      Drag the photo to adjust how it fits in the frame.
                    </p>
                    <div
                      ref={repositionFrameRef}
                      className={`relative mt-4 mx-auto w-full max-w-[320px] touch-none select-none overflow-hidden rounded-xl bg-[#1a1714] ${repositionDragging ? "cursor-grabbing" : "cursor-grab"}`}
                      style={{ touchAction: "none", aspectRatio: "3 / 4" }}
                      onPointerDown={handleRepositionPointerDown}
                      onPointerMove={handleRepositionPointerMove}
                      onPointerUp={handleRepositionPointerUp}
                      onPointerCancel={handleRepositionPointerUp}
                      onDoubleClick={(e) => setRepositionFromClientPoint(e.clientX, e.clientY)}
                    >
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundImage: `url("${photo.url}")`,
                          backgroundSize: `${Math.round(repositionZoom * 100)}% auto`,
                          backgroundPosition: `${repositionFocal.x}% ${repositionFocal.y}%`,
                          backgroundRepeat: "no-repeat",
                        }}
                        aria-label="Reposition profile photo"
                        role="img"
                      />
                      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/15" />
                      <div className="pointer-events-none absolute inset-x-0 top-1/3 border-t border-white/20" />
                      <div className="pointer-events-none absolute inset-x-0 top-2/3 border-t border-white/20" />
                      <div className="pointer-events-none absolute inset-y-0 left-1/3 border-l border-white/20" />
                      <div className="pointer-events-none absolute inset-y-0 left-2/3 border-l border-white/20" />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-3 py-2">
                        <p className="text-[10px] font-medium text-white/90">
                          Drag photo / use sliders ({repositionFocal.x}%, {repositionFocal.y}%)
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="text-[10px] text-[#6B6155]">
                        Use sliders if drag feels hard.
                      </p>
                      <button
                        type="button"
                        disabled={repositionSaving}
                        onClick={() => {
                          updateRepositionFocal({ x: 50, y: 50 });
                          setRepositionZoom(1.4);
                        }}
                        className="text-[10px] font-semibold text-[#9C743C] hover:underline disabled:opacity-50"
                      >
                        Reset
                      </button>
                    </div>
                    <div className="mt-3 space-y-2">
                      <label className="block text-[10px] font-semibold text-[#6B6155]">
                        Zoom
                        <input
                          type="range"
                          min={100}
                          max={260}
                          step={1}
                          value={Math.round(repositionZoom * 100)}
                          disabled={repositionSaving}
                          onChange={(e) => setRepositionZoom(Number(e.target.value) / 100)}
                          className="mt-1 w-full accent-[#9C743C]"
                        />
                      </label>
                      <label className="block text-[10px] font-semibold text-[#6B6155]">
                        Horizontal position
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={repositionFocal.x}
                          disabled={repositionSaving}
                          onChange={(e) =>
                            updateRepositionFocal({
                              x: Number(e.target.value),
                              y: repositionFocalRef.current.y,
                            })
                          }
                          className="mt-1 w-full accent-[#9C743C]"
                        />
                      </label>
                      <label className="block text-[10px] font-semibold text-[#6B6155]">
                        Vertical position
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={repositionFocal.y}
                          disabled={repositionSaving}
                          onChange={(e) =>
                            updateRepositionFocal({
                              x: repositionFocalRef.current.x,
                              y: Number(e.target.value),
                            })
                          }
                          className="mt-1 w-full accent-[#9C743C]"
                        />
                      </label>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button type="button" disabled={repositionSaving} onClick={() => nudgeReposition(0, -5)} className="rounded-md border border-[#E8E0D4] px-2 py-1 text-[10px] text-[#6B6155] hover:bg-[#FAF7F2] disabled:opacity-50">Up</button>
                        <button type="button" disabled={repositionSaving} onClick={() => nudgeReposition(-5, 0)} className="rounded-md border border-[#E8E0D4] px-2 py-1 text-[10px] text-[#6B6155] hover:bg-[#FAF7F2] disabled:opacity-50">Left</button>
                        <button type="button" disabled={repositionSaving} onClick={() => nudgeReposition(5, 0)} className="rounded-md border border-[#E8E0D4] px-2 py-1 text-[10px] text-[#6B6155] hover:bg-[#FAF7F2] disabled:opacity-50">Right</button>
                        <button type="button" disabled={repositionSaving} onClick={() => nudgeReposition(0, 5)} className="rounded-md border border-[#E8E0D4] px-2 py-1 text-[10px] text-[#6B6155] hover:bg-[#FAF7F2] disabled:opacity-50">Down</button>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={repositionSaving}
                        onClick={() => setRepositionPhotoId(null)}
                        className="rounded-full border border-[#E8E0D4] px-4 py-2 text-xs font-semibold text-[#6B6155] hover:bg-[#FAF7F2] disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={repositionSaving}
                        onClick={() => void saveReposition()}
                        className="inline-flex items-center gap-2 rounded-full bg-[#14110E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2520] disabled:opacity-50"
                      >
                        {repositionSaving && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        <span>Save position</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
        </div>
      </WizardSection>
    );
  }

  return (
    <div className="space-y-7 bg-[#FBF7F2]">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#9C743C]">
          MY PROFILE
        </p>
        <h1 className="font-serif mt-2 text-3xl font-bold tracking-tight text-[#201A14] sm:text-4xl">
          {activeStep.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#6B6155]">
          {activeStep.subtitle}
        </p>
      </header>

      <section className="flex flex-wrap items-end justify-between gap-5 rounded-2xl border border-[#E8E0D4] bg-white p-5 shadow-[0_8px_24px_rgba(64,45,22,0.05)]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9C743C]">
            Profile Completion
          </p>
          <p className="mt-1.5 text-xs text-[#6B6155]">
            {photos.length}/2 minimum photos
          </p>
        </div>
        <p className="font-serif text-3xl font-bold tracking-tight text-[#A97C3F]">
          {displayCompletion}%
        </p>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7DC]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#A97C3F] to-[#9C743C]"
            style={{ width: `${displayCompletion}%` }}
          />
        </div>
      </section>

      <nav
        className="flex gap-2 overflow-x-auto pb-1"
        aria-label="Profile steps"
      >
        {WIZARD_STEPS.map((step) => {
          const active = step.step === currentStep;
          return (
            <button
              key={step.slug}
              type="button"
              onClick={() => setCurrentStep(step.step)}
              className={`flex min-h-[64px] min-w-[150px] flex-1 shrink-0 flex-col items-start justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-left text-[10px] font-semibold leading-tight transition focus-visible:ring-2 focus-visible:ring-[#A97C3F]/40 focus-visible:outline-none sm:flex-row sm:items-center sm:gap-2.5 sm:text-[11px] ${
                active
                  ? "border-[#A97C3F] bg-[#A97C3F] text-white shadow-md"
                  : "border-[#E8E0D4] bg-white text-[#201A14] hover:border-[#A97C3F]"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                  active
                    ? "border-white/70 bg-white/15 text-white"
                    : "border-[#A97C3F]/40 text-[#9C743C]"
                }`}
              >
                {step.step}
              </span>
              <span>{step.navLabel}</span>
            </button>
          );
        })}
      </nav>

      <div className="space-y-4">
        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
            {error}
          </div>
        )}

        {currentStep === 4 ? (
          renderPhotoSlots()
        ) : (
          <div className="grid gap-4 md:grid-cols-2 md:items-stretch">
            {(sections[currentStep] || []).map((section) => (
              <WizardSection
                key={section.title}
                icon={section.icon}
                title={section.title}
                description={section.description}
              >
                {section.fields.map((field) => renderField(field))}
              </WizardSection>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={currentStep === 1 || saving}
          onClick={() => setCurrentStep((step) => Math.max(1, step - 1))}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E8E0D4] bg-white px-4 py-2.5 text-xs font-semibold text-[#201A14] transition hover:border-[#A97C3F] focus-visible:ring-2 focus-visible:ring-[#A97C3F]/40 focus-visible:outline-none disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" />
          Previous Step
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveStep(false)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#A97C3F] bg-white px-4 py-2.5 text-xs font-semibold text-[#9C743C] transition hover:bg-[#FBF7F2] focus-visible:ring-2 focus-visible:ring-[#A97C3F]/40 focus-visible:outline-none disabled:opacity-50"
          >
            <Bookmark className="h-4 w-4" />
            {saving ? "Saving..." : "Save for Later"}
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleNext()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#A97C3F] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#9C743C] focus-visible:ring-2 focus-visible:ring-[#A97C3F]/40 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50"
            >
              Save &amp; Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving || photos.length < 2}
              onClick={() => void handleComplete()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#A97C3F] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#9C743C] focus-visible:ring-2 focus-visible:ring-[#A97C3F]/40 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play className="h-4 w-4" />
              Complete My Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
