import type { Post } from "../blog-posts";

// Buying guides for people who are choosing who builds their software (general advice only: no prices, numbers or client claims).
export const GUIDES: Post[] = [
  {
    "slug": "in-house-vs-agency-vs-freelancer",
    "title": "In-House Developer, Agency or Freelancer: Which One Do You Need?",
    "category": "Business",
    "date": "2026-12-15",
    "dateLabel": "December 15, 2026",
    "image": "/images/blog/questions-to-ask-a-software-company-before-hiring.webp",
    "summary": "Hire in-house for work that never stops, a freelancer for a small clear task, and an agency when a project needs several skills. How to choose, and what to ask.",
    "tags": [
      "Outsourcing",
      "Software Development",
      "Hiring Developers"
    ],
    "blocks": [
      {
        "p": "Hire in-house when software is the core of your business and the work never stops. Use a freelancer for a small, clearly described task. Use an agency when a project needs several skills at once, such as design, development and testing, and must continue if one person is away."
      },
      {
        "h": "What does each option really give you?"
      },
      {
        "ul": [
          "In-house: people who know your business deeply, with salary, hiring time and management as your responsibility.",
          "Freelancer: one person with one main skill, flexible and direct, but the project waits when they are busy or ill.",
          "Agency: a team with several skills and a shared way of working, where you agree a scope instead of managing individuals."
        ]
      },
      {
        "h": "When is in-house the better choice?"
      },
      {
        "p": "When the product changes every week for years, when the knowledge must stay inside the company, and when you have someone who can lead developers and judge their work."
      },
      {
        "h": "When is a freelancer enough?"
      },
      {
        "p": "A landing page, a bug fix, a plugin change or a design for one screen. Write down what finished looks like, and make sure the code and accounts are in your name."
      },
      {
        "h": "When does an agency make sense?"
      },
      {
        "p": "A new website, app or internal system that needs design, front end, back end and testing. It also suits a business with no technical person, as long as the agency explains its work in plain words. See [our software development services](/software-development-services)."
      },
      {
        "h": "What should you ask before choosing?"
      },
      {
        "ul": [
          "Who exactly will do the work, and who is the contact?",
          "What is written in the scope, and how are changes handled?",
          "Who owns the code and design, and where is it stored?",
          "How will you see progress before the end?",
          "What happens after launch?"
        ]
      },
      {
        "h": "Can you combine them?"
      },
      {
        "p": "Yes. Many companies keep one technical owner in-house and use an agency or freelancer for extra capacity. The owner sets priorities and reviews, the outside team builds."
      }
    ],
    "faq": [
      {
        "question": "Is an agency more expensive than a freelancer?",
        "answer": "Often the quote is higher, because it covers more roles, testing and cover when someone is away. Compare what each quote includes, not only the total."
      },
      {
        "question": "Can a remote agency work with our team?",
        "answer": "Yes, when there is a shared place for tasks, an agreed time for calls and written updates."
      }
    ]
  },
  {
    "slug": "rebuild-or-repair-an-old-website",
    "title": "Rebuild or Repair an Old Website? How to Decide",
    "date": "2026-12-15",
    "dateLabel": "December 15, 2026",
    "category": "Business",
    "image": "/images/blog/how-long-does-a-website-or-app-take-to-build.webp",
    "summary": "Repair a website whose structure still works and whose problems are few. Rebuild when the platform is no longer supported or every change breaks something else.",
    "tags": [
      "Web Development",
      "Website Redesign",
      "Maintenance"
    ],
    "blocks": [
      {
        "p": "Repair an old website when its structure still fits your business and the problems can be listed one by one. Rebuild it when the platform is no longer supported, when nobody can change it safely, or when the business now needs something the old design cannot hold."
      },
      {
        "h": "Which signs point to repair?"
      },
      {
        "ul": [
          "The pages people visit still match what you sell.",
          "The platform and its plugins still receive updates.",
          "The problems are speed, a few broken features or an outdated look."
        ]
      },
      {
        "h": "Which signs point to a rebuild?"
      },
      {
        "ul": [
          "The software under the site is no longer supported.",
          "A small change breaks another part of the site.",
          "Your team cannot edit pages without a developer.",
          "You need booking, payments or accounts that were never planned for."
        ]
      },
      {
        "h": "What should be checked before deciding?"
      },
      {
        "p": "Ask for a short review of the code, hosting, speed, security and search traffic. Note which addresses bring visitors today: they must keep working, or be redirected, after any change."
      },
      {
        "h": "How do you avoid losing search traffic in a rebuild?"
      },
      {
        "ul": [
          "Keep the same addresses where possible.",
          "Add a permanent redirect for every address that changes.",
          "Move titles, descriptions and useful text, not only the design.",
          "Watch Search Console for errors in the weeks after launch."
        ]
      },
      {
        "p": "If you want a second opinion, see [our web development service](/webdev) and send us the address of your site."
      }
    ],
    "faq": [
      {
        "question": "Is a rebuild always better than a repair?",
        "answer": "No. A rebuild costs more time and carries more risk. It is worth it when repairs would cost nearly as much and leave the same limits."
      },
      {
        "question": "Can we rebuild one part at a time?",
        "answer": "Often yes, for example the shop or the booking area first, when the two parts can share the same design and addresses."
      }
    ]
  },
  {
    "slug": "native-or-cross-platform-app",
    "title": "Native or Cross-Platform App: Which Should You Build?",
    "date": "2026-12-15",
    "dateLabel": "December 15, 2026",
    "category": "Business",
    "image": "/images/blog/how-long-does-a-website-or-app-take-to-build.webp",
    "summary": "Cross-platform suits most business apps: one codebase for iOS and Android. Native suits apps that lean hard on device features or need the last bit of performance.",
    "tags": [
      "Mobile App Development",
      "Flutter",
      "React Native"
    ],
    "blocks": [
      {
        "p": "Build a cross-platform app, with a tool such as Flutter or React Native, when the app is mostly screens, forms, lists, payments and notifications. Build native apps with Swift and Kotlin when the app depends heavily on device hardware or demanding graphics."
      },
      {
        "h": "What does cross-platform give you?"
      },
      {
        "ul": [
          "One codebase for iOS and Android.",
          "A new feature is written once.",
          "One team can look after both versions."
        ]
      },
      {
        "h": "When is native worth it?"
      },
      {
        "ul": [
          "Heavy camera, Bluetooth or sensor work.",
          "Games or demanding 3D and AR.",
          "You must use a new system feature as soon as it appears.",
          "The app is for one platform only."
        ]
      },
      {
        "h": "What should you decide first?"
      },
      {
        "p": "Write down who will use the app, on which phones, what must work without a connection and which device features are needed. The answer usually follows from that list. See [mobile app development](/mobile)."
      }
    ],
    "faq": [
      {
        "question": "Do cross-platform apps feel slower?",
        "answer": "For ordinary business screens most people do not notice a difference. It matters more with heavy graphics or continuous processing."
      },
      {
        "question": "Can a cross-platform app use native code?",
        "answer": "Yes. A part that needs it can be written natively and connected to the rest."
      }
    ]
  },
];
