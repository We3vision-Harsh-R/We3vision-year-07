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
];
