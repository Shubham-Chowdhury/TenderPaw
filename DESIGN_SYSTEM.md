# TenderPaws | Mobile-first design proposal

## A visit to Zoo Road

The opening image is a close, eye-level photograph of a pet leaning against its parent's hand in soft daylight. Leave room around the animal's eyes for a narrow crop. The text sits on ivory, with a dark green wordmark and a fine gold line under the location. The river curve appears once at the lower edge of the photograph. A short, original red woven motif marks the footer.

**Because they’re family.**  
Veterinary care at Zoo Road Tiniali, Guwahati.

The location anchors the emotional headline. The first screen answers three questions immediately. Where is the clinic? When can I call? How do I request a visit?

## Wireframes for review

Mobile, 320–390px. The enclosed elements represent controls. The photo begins below the actions so a slow connection leaves the contact path usable.

    TenderPaws            [অসমীয়া] [Menu]
    ────────────────────────────────────
    Zoo Road Tiniali · Guwahati
    Because they’re
    family.
    Veterinary care for your pets.
    Daily · 10 AM–8 PM
    [        Request a visit          ]
    [ Call clinic ]   [ Directions    ]
    ┌─────────────────────────────────┐
    │  Pet and parent's hand          │
    │  Close crop, natural light      │
    └─────────────────────────────────┘
    Plan your visit
    How requests work · Find the clinic
    [Approved service and team sections]
    Questions · Address · Hours
    [        Request a visit          ]
    Footer · Instagram · Privacy · Terms

Tablet and desktop. At 768px allow a stacked composition if copy wraps. At 1024px and above, use a 5:7 text-to-image split with a 1240px content maximum. Let the image extend to the right edge. Keep a stable reading order across breakpoints.

    TenderPaws    Clinic   Services   Journal   Contact   অসমীয়া   [Request a visit]
    ┌───────────────────────────────┬────────────────────────────────────────────┐
    │ Zoo Road Tiniali · Guwahati   │                                            │
    │ Because they’re               │      Wide portrait with the pet            │
    │ family.                       │      looking towards the text              │
    │ Daily · 10 AM–8 PM            │                                            │
    │ [Request a visit] [Call]      │                                            │
    └───────────────────────────────┴────────────────────────────────────────────┘
    Directions and address                      How the clinic confirms your visit

Appointment, single-column form with native fields and persistent labels.

    Request a visit
    The clinic will call to confirm your visit.
    Your name                   [                 ]
    Phone number                [                 ]
    Pet's name                  [                 ]
    Animal type                 [Select           ]
    Reason for visit            [General enquiry  ]
    Preferred date              [Date             ]
    Preferred time              [Time in IST      ]
    Message (optional)          [                 ]
    [ ] Contact me about this request
    Privacy notice
    [Send request]
    Need to speak to the clinic? [Call]

After receipt, show “Request received. Please wait for the clinic to confirm your visit.” Give a reference and telephone link. On failure retain form values in memory, explain retry and offer the phone. Focus the first invalid input from the error summary. Avoid sticky controls over the keyboard.

Staff view on mobile uses a status filter and compact request rows with date, pet name and status. Open a row to reveal contact details and permitted actions. On desktop use a queue and detail pane. Show a separate confirmed time when staff record a call. Keep personal details out of dashboard totals.

## Design tokens and interaction

- Forest #173D30 on ivory #F8F4E9 gives 10.94:1. Use for primary actions and headings. Charcoal #25312C on ivory gives 12.29:1 for body text.
- Red #B83D3B on ivory gives 5.07:1 for errors with text labels. Muga #D4B886 on forest gives 6.30:1. Hill #789582 on ivory gives 2.98:1 and serves as decoration only. Ratios use WCAG relative luminance.
- Trial Fraunces for English display, DM Sans for body and Noto Sans Bengali for Assamese. Test ৰ and ৱ, conjuncts, numerals and line spacing on Android. Use self-hosted licensed WOFF2 subsets with system fallbacks. Start at 16px body, 1.55 line height and 40–76px fluid display type. Allow Assamese headings to wrap naturally.
- Use 16px mobile gutters, 8px spacing increments, 48px controls, visible focus rings and underlined text links. Test zoom, keyboard order, screen readers, menu dismissal and focus return. Respect reduced motion. Use short opacity transitions for menu changes and reserve image dimensions. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Use a native disclosure for FAQs, a labelled navigation menu, a language link to the equivalent published page and a single primary action per screen. Show the phone and full street address as selectable text. Avoid embedded maps on initial load.

## Content inventory and publishing conditions

| Material | Status and action |
| --- | --- |
| Name, address, phone, daily hours | Supplied by owner. Address corroborated. Verify phone, hours and pin before launch. |
| Wordmark | Green and white described by owner. Obtain approved vector artwork. |
| Hero and gallery | No approved assets supplied. Use a labelled photo space in review. Obtain release and usage rights before publication. |
| Doctors | Champak J. Das and Kaustav Kalita are research leads only. Verify identity, titles, credentials, consent and affiliation. |
| Consultation, vaccination, diagnostics, surgery, dental, sterilisation, rescue care, grooming, emergencies | Unverified candidates. Require clinic confirmation and veterinary approval for each scope and description. |
| Facilities, recovery stories and feedback | Require clinic evidence, consent and editorial review. Withhold ratings, follower counts and testimonials until substantiated. |
| Journal and neighbourhood stories | Start with directions and a verified visit guide. Require veterinary approval of medical copy. Obtain consent for community features. |
| Assamese | Draft only until native review of navigation, errors, forms, policies and each translated page. |
| Instagram and WhatsApp | Verify supplied Instagram account before linking. Hold WhatsApp pending confirmation. |

Hide empty modules and exclude unpublished pages from search. The first homepage can carry the visit guide, hours, FAQ and directions while the clinic supplies approved material.