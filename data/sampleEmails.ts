
import { colors } from "../constants/theme";

export type Email = {
  id: string;
  sender: string;
  senderEmail: string;
  initials: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  receivedAt: string;
  priority: "Urgent" | "Important" | "Low";
  needsReply: boolean;
  summary: string;
  action: string;
  suggestedReply: string;
  isRead: boolean;
  isCompleted: boolean;
};

type Sample = {
  sender: string;
  subject: string;
  priority: Email["priority"];
  body: string;
  summary: string;
  action: string;
  reply: string;
};

const samples: Sample[] = [
  {
    sender: "Jordan Lee",
    subject: "Updated proposal",
    priority: "Urgent",
    body: "Hi,\n\nI've attached the revised proposal with the changes we discussed. Could you review the final section and let me know whether anything else needs adjusting?\n\nThanks,\nJordan",
    summary: "Jordan sent a revised proposal and is asking for feedback.",
    action: "Review the final section and send feedback.",
    reply: "Hi Jordan,\n\nThanks for sending the revised proposal. I'll review the final section and get back to you with feedback.\n\nBest regards",
  },
  {
    sender: "Maya Chen",
    subject: "Thursday project check-in",
    priority: "Important",
    body: "Hi,\n\nAre you available Thursday afternoon to go over the next milestones? Let me know what time works for you.\n\nBest,\nMaya",
    summary: "Maya wants to schedule a project check-in.",
    action: "Confirm your availability for Thursday.",
    reply: "Hi Maya,\n\nThanks for reaching out. I'll check my schedule and confirm my availability.\n\nBest regards",
  },
  {
    sender: "Studio Weekly",
    subject: "Your weekly product digest",
    priority: "Low",
    body: "Welcome to Studio Weekly.\n\nThis week we're exploring minimalist product design, emerging technology, and new approaches to creative workflows.\n\nThanks for reading.",
    summary: "A weekly product and design newsletter.",
    action: "No response needed.",
    reply: "",
  },
  {
    sender: "Alex Rivera",
    subject: "Contract approval needed",
    priority: "Urgent",
    body: "Hi,\n\nThe revised agreement is ready for review. We need your approval before we can proceed with the next stage.\n\nAlex",
    summary: "A revised agreement requires approval.",
    action: "Review the agreement before approving.",
    reply: "Hi Alex,\n\nI'll review the agreement and let you know if any changes are needed.",
  },
  {
    sender: "Sarah Thompson",
    subject: "Meeting notes and next steps",
    priority: "Important",
    body: "Hello,\n\nI've organized yesterday's meeting notes. Please review the proposed next steps and share any corrections.\n\nSarah",
    summary: "Meeting notes are ready for review.",
    action: "Review the proposed next steps.",
    reply: "Hi Sarah,\n\nThanks for organizing the notes. I'll review them and share any corrections.",
  },
  {
    sender: "Daniel Miller",
    subject: "Project timeline update",
    priority: "Important",
    body: "Hi,\n\nWe've updated the project timeline to reflect the latest requirements. Please confirm whether the revised schedule works for your team.\n\nDaniel",
    summary: "The project timeline has changed.",
    action: "Confirm the revised schedule.",
    reply: "Hi Daniel,\n\nI'll review the updated timeline with the team and follow up.",
  },
  {
    sender: "Emily Carter",
    subject: "Invoice confirmation",
    priority: "Low",
    body: "Hello,\n\nThis message confirms that we received your invoice. It has been forwarded for processing.\n\nEmily",
    summary: "Your invoice has been received.",
    action: "No response needed.",
    reply: "",
  },
  {
    sender: "James Wilson",
    subject: "Client presentation tomorrow",
    priority: "Urgent",
    body: "Hi,\n\nWe have a client presentation tomorrow. Please review the slides and send any final revisions today.\n\nJames",
    summary: "Presentation revisions are requested today.",
    action: "Review and revise the presentation.",
    reply: "Hi James,\n\nI'll review the slides and send any necessary revisions.",
  },
  {
    sender: "Design Journal",
    subject: "The future of digital interfaces",
    priority: "Low",
    body: "This month's edition explores emerging interface trends, accessible design, and the future of digital workspaces.",
    summary: "A design industry newsletter.",
    action: "No response needed.",
    reply: "",
  },
  {
    sender: "Olivia Martin",
    subject: "Budget review",
    priority: "Important",
    body: "Hi,\n\nCould you review the proposed budget and identify any expenses that need adjusting before our next meeting?\n\nOlivia",
    summary: "Olivia requests feedback on the budget.",
    action: "Review proposed expenses.",
    reply: "Hi Olivia,\n\nI'll review the proposed budget before our next meeting.",
  },
  {
    sender: "Ryan Brooks",
    subject: "Production issue reported",
    priority: "Urgent",
    body: "Hi,\n\nOur team identified an issue affecting the latest release. Please review the report and help coordinate the response.\n\nRyan",
    summary: "A production issue needs attention.",
    action: "Review the issue and coordinate next steps.",
    reply: "Hi Ryan,\n\nThanks for flagging this. I'll review the report and coordinate with the team.",
  },
  {
    sender: "Workspace Updates",
    subject: "Your monthly activity report",
    priority: "Low",
    body: "Your monthly workspace activity report is ready. Review your recent projects, completed tasks, and collaboration activity.",
    summary: "Monthly workspace statistics.",
    action: "No response needed.",
    reply: "",
  },
  {
    sender: "Sophia Patel",
    subject: "New partnership opportunity",
    priority: "Important",
    body: "Hello,\n\nI'd like to discuss a potential partnership between our teams. Would you be available for an introductory call next week?\n\nSophia",
    summary: "A potential partner requests an introductory call.",
    action: "Respond with your availability.",
    reply: "Hi Sophia,\n\nI'd be interested in learning more. I'll check my availability for next week.",
  },
  {
    sender: "Ethan Davis",
    subject: "Final design approval",
    priority: "Urgent",
    body: "Hi,\n\nThe final designs are ready. Please review them before we begin development.\n\nEthan",
    summary: "Final designs need approval.",
    action: "Review the designs before development.",
    reply: "Hi Ethan,\n\nI'll review the final designs and send my feedback.",
  },
  {
    sender: "Tech Digest",
    subject: "This week in technology",
    priority: "Low",
    body: "Explore this week's developments in software, artificial intelligence, and emerging consumer technology.",
    summary: "A technology news digest.",
    action: "No response needed.",
    reply: "",
  },
  {
    sender: "Ava Robinson",
    subject: "Feedback on prototype",
    priority: "Important",
    body: "Hi,\n\nThe latest prototype is ready for testing. Could you share your feedback on the navigation and overall experience?\n\nAva",
    summary: "Prototype feedback is requested.",
    action: "Test the prototype and provide feedback.",
    reply: "Hi Ava,\n\nI'll test the prototype and share my thoughts on the experience.",
  },
  {
    sender: "Noah Kim",
    subject: "Schedule conflict",
    priority: "Important",
    body: "Hi,\n\nI have a conflict with our upcoming meeting. Could we find another time that works for everyone?\n\nNoah",
    summary: "An upcoming meeting needs rescheduling.",
    action: "Suggest alternative meeting times.",
    reply: "Hi Noah,\n\nI'll check the schedule and suggest some alternative times.",
  },
  {
    sender: "Creative Monthly",
    subject: "November inspiration collection",
    priority: "Low",
    body: "Discover our latest collection of creative projects, typography experiments, and visual design inspiration.",
    summary: "Monthly creative inspiration.",
    action: "No response needed.",
    reply: "",
  },
  {
    sender: "Isabella Moore",
    subject: "Missing project documents",
    priority: "Urgent",
    body: "Hi,\n\nWe're missing several documents needed to complete the project review. Could you check whether you have the latest versions?\n\nIsabella",
    summary: "Missing documents are delaying a review.",
    action: "Locate and provide the requested documents.",
    reply: "Hi Isabella,\n\nI'll check my files for the latest versions and follow up.",
  },
  {
    sender: "Lucas Anderson",
    subject: "Quarterly planning session",
    priority: "Important",
    body: "Hello,\n\nWe're preparing for our quarterly planning session. Please bring your proposed goals and priorities.\n\nLucas",
    summary: "Preparation is requested for quarterly planning.",
    action: "Prepare goals and priorities.",
    reply: "Hi Lucas,\n\nI'll prepare my proposed goals and priorities for the session.",
  },
  {
    sender: "Product Insights",
    subject: "Understanding customer retention",
    priority: "Low",
    body: "This week's article explores customer retention, product engagement, and building long-term relationships with users.",
    summary: "An educational product management article.",
    action: "No response needed.",
    reply: "",
  },
  {
    sender: "Charlotte Lewis",
    subject: "Website content review",
    priority: "Important",
    body: "Hi,\n\nThe updated website copy is ready. Please review the homepage and let me know if the messaging aligns with our goals.\n\nCharlotte",
    summary: "Updated website copy needs feedback.",
    action: "Review the homepage messaging.",
    reply: "Hi Charlotte,\n\nI'll review the homepage copy and send my feedback.",
  },
  {
    sender: "Benjamin Hall",
    subject: "Outstanding client request",
    priority: "Urgent",
    body: "Hi,\n\nOur client is waiting for an update on their outstanding request. Could you confirm the current status so we can respond?\n\nBenjamin",
    summary: "A client is waiting for a status update.",
    action: "Confirm the status of the request.",
    reply: "Hi Benjamin,\n\nI'll check the current status and send you an update.",
  },
  {
    sender: "Innovation Weekly",
    subject: "Five ideas worth exploring",
    priority: "Low",
    body: "This week's edition highlights five interesting ideas from the worlds of entrepreneurship, engineering, and design.",
    summary: "An innovation and entrepreneurship newsletter.",
    action: "No response needed.",
    reply: "",
  },
  {
    sender: "Amelia Young",
    subject: "Upcoming team workshop",
    priority: "Important",
    body: "Hi,\n\nWe're organizing a team workshop next week. Please let me know whether you're interested in participating.\n\nAmelia",
    summary: "An invitation to an upcoming workshop.",
    action: "Confirm whether you want to participate.",
    reply: "Hi Amelia,\n\nThanks for the invitation. I'll check my schedule and confirm.",
  },
];

export const sampleEmails: Email[] = samples.map(
  (sample, index) => {
    const received = new Date(
      Date.UTC(2026, 10, 30, 15, 42) -
        index * 37 * 60 * 1000
    );

    return {
      id: String(index + 1),
      sender: sample.sender,
      senderEmail:
        sample.sender.toLowerCase().replace(/\s+/g, ".") +
        "@example.com",
      initials: sample.sender
        .split(" ")
        .map((word) => word[0])
        .slice(0, 2)
        .join(""),
      subject: sample.subject,
      preview: sample.body
        .replace(/^(Hi|Hello),\s*/i, "")
        .replace(/\n/g, " ")
        .slice(0, 120),
      body: sample.body,
      time: received.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
      receivedAt: received.toISOString(),
      priority: sample.priority,
      needsReply: sample.reply.length > 0,
      summary: sample.summary,
      action: sample.action,
      suggestedReply: sample.reply,
      isRead: false,
      isCompleted: false,
    };
  }
);

export const priorityColor = (priority: Email["priority"]) => {
  if (priority === "Urgent") return colors.urgent;
  if (priority === "Important") return colors.important;
  return colors.low;
};
