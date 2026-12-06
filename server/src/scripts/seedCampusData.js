import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import User from "../models/User.js";
import Listing from "../models/Listing.js";

const samples = [
  ["opportunities","Frontend Developer Intern","Campus Innovation Lab","Internship","Hybrid","₹8,000/month","Build React interfaces for student-facing tools. Work with a mentor, ship features and learn code review practices.","violet"],
  ["opportunities","AI/ML Research Assistant","Student Research Cell","Research","On campus","Certificate + stipend","Help prepare datasets, run baseline experiments and document model evaluation for a student research project.","cyan"],
  ["opportunities","Campus Event Operations Volunteer","C.Campus Community","Volunteering","On campus","Volunteer certificate","Coordinate registrations, speaker support and event-day operations for student events.","orange"],
  ["opportunities","Backend Developer — Student Team","Open Source Circle","Part-time","Remote","Project-based","Contribute Node.js and Express APIs, write tests and collaborate through GitHub pull requests.","blue"],
  ["opportunities","Inter-College Hackathon","Innovation Club","Hackathon","Chandigarh / online","Team registration","Build a prototype around campus life, sustainability or student productivity. Bring a team of two to four.","pink"],
  ["marketplace","Scientific Calculator","Pre-loved · Good condition","Electronics","Library block","₹450","Fully working scientific calculator. Meet on campus to inspect and collect.","orange"],
  ["marketplace","DBMS Notes — Complete Set","Semester 4","Books & notes","CSE block","₹120","Organised DBMS notes covering normalization, SQL, transactions and indexing, with solved practice questions.","pink"],
  ["marketplace","Engineering Drawing Kit","Used twice","Stationery","Hostel gate","₹300","Includes mini drafter, compass and basic instruments. All pieces are in usable condition.","cyan"],
  ["marketplace","Wireless Headphones","Pre-loved","Electronics","Campus cafeteria","₹700","Bluetooth headphones with charging cable. Test before purchase; minor cosmetic wear.","violet"],
  ["marketplace","Java Programming Textbook","Semester 3","Books & notes","Library block","₹250","Helpful for OOP concepts, collections, exception handling and introductory Java practice.","green"],
  ["rentals","Single Room near Campus","Furnished · Wi-Fi","Room","5 minutes from campus gate","₹6,500/month","Sample rental listing for demonstration. Furnished room, shared kitchen and Wi-Fi. Contact owner for a visit.","green"],
  ["rentals","Shared PG Bed","Girls PG · Demo listing","PG","Near Rajpura campus","₹4,200/month","Sample accommodation listing with shared room, basic furniture and meal option. Verify details before booking.","pink"],
  ["rentals","Bicycle — Daily Rental","Student-to-student","Transport","Main gate","₹60/day","Cycle available for short campus-area trips. Helmet and return timing to be coordinated with owner.","cyan"],
  ["rentals","Scientific Calculator Rental","Exam week","Study essentials","CSE block","₹25/day","Borrow a scientific calculator for a short period. Deposit and return condition to be agreed with owner.","orange"],
  ["rentals","DSLR Camera — Weekend","Student equipment","Equipment","Media lab","₹350/day","Camera rental sample for student projects and events. Confirm availability and equipment condition with owner.","blue"],
  ["skills","Python Basics Study Partner","Peer learning","Programming","Online / campus","Skill exchange","Offering beginner Python practice sessions. Looking to exchange help with SQL or Java fundamentals.","cyan"],
  ["skills","React UI Review and Mentoring","Frontend","Web development","Online","Free peer exchange","Can review React components, hooks and responsive UI. Happy to exchange for DSA problem-solving sessions.","violet"],
  ["skills","Java DSA Practice Buddy","Problem solving","DSA","Library / online","Study partner","Looking for a consistent partner to solve Java DSA questions and discuss approaches twice a week.","orange"],
  ["skills","UI/UX Figma Collaboration","Design","UI/UX","Online / campus","Skill swap","Can help with wireframes, design systems and Figma prototypes in exchange for frontend implementation feedback.","pink"],
  ["skills","Video Editing for Beginners","Creative skills","Media","Online","Peer learning","Offering basic editing workflow guidance. Interested in learning presentation design or Python automation.","green"],
  ["projects","Campus Lost & Found Platform","Early-stage team","Web app","Open to collaborators","Looking for 2 teammates","Build a verified campus lost-and-found board with item posts, claim requests and status tracking. Need frontend and backend contributors.","violet"],
  ["projects","AI Study Assistant","Prototype idea","AI / ML","Hybrid","Looking for 3 teammates","Create a study assistant that organises notes, generates quizzes and answers questions with source-grounded retrieval.","cyan"],
  ["projects","Student Marketplace 2.0","MERN stack","Full-stack","Open to collaborators","Looking for 2 teammates","Improve a student marketplace with saved searches, moderation, listing analytics and responsive UX.","orange"],
  ["projects","Campus Event Manager","Web application","Full-stack","Hybrid","Looking for 2 teammates","Build event discovery, registration, QR check-in and organiser dashboards for campus clubs.","pink"],
  ["projects","Placement Preparation Tracker","Productivity tool","Web / mobile","Open to collaborators","Looking for 3 teammates","Create a tracker for DSA progress, mock interviews, application deadlines and peer accountability.","green"]
];
try {
  if (!process.env.MONGODB_URI && !process.env.MONGO_URI) throw new Error("Set MONGODB_URI (or MONGO_URI) in server/.env first.");
  await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
  // Use a dedicated, non-login demo owner so real students can apply, book and request to join demo listings.
  const demoEmail = "ccampus-demo-owner@chitkara.edu.in";
  let owner = await User.findOne({ email: demoEmail }).select("+passwordHash");
  if (!owner) {
    const randomPassword = crypto.randomBytes(32).toString("hex");
    owner = await User.create({
      name: "C.Campus Demo Team",
      email: demoEmail,
      passwordHash: await bcrypt.hash(randomPassword, 12),
      emailVerified: true,
      bio: "System-owned sample listings for the C.Campus demonstration."
    });
  }
  let inserted = 0, skipped = 0;
  for (const [type,title,org,category,location,price,desc,tone] of samples) {
    const seedKey = `ccampus-demo-${type}-${title.toLowerCase().replace(/[^a-z0-9]+/g,"-")}`;
    const exists = await Listing.findOne({ "metadata.seedKey": seedKey });
    if (exists) {
      // Repair samples created by the earlier seeder that incorrectly assigned them to a real student.
      if (String(exists.owner) !== String(owner._id)) { exists.owner = owner._id; await exists.save(); }
      skipped++; continue;
    }
    await Listing.create({ type,title,org,category,location,price,desc,tone,owner:owner._id,metadata:{seedKey,isDemo:true,notice:"Sample listing created for C.Campus demonstration."} });
    inserted++;
  }
  console.log(`C.Campus seed complete. Inserted ${inserted} sample listings; skipped ${skipped} existing samples. Demo owner: ${owner.email}`);
} catch (error) { console.error("C.Campus seed failed:", error.message); process.exitCode = 1; }
finally { await mongoose.disconnect().catch(()=>{}); }
