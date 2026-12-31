// Adds 8 instructors and 40 free, published courses. Safe to run twice:
// anything that already exists (by e-mail or course name) is skipped.
//
//   npm run seed:catalog              check only, nothing is written
//   npm run seed:catalog -- --yes     write to the database in DB_URL
//
// SEED_PASSWORD (min 8 characters) is the password for the new instructors.
import mongoose from "mongoose";
import { Redis } from "ioredis";
import dotenv from "dotenv";
dotenv.config();

import userModel from "../../modules/user/user.model";
import CourseModel from "../../modules/course/course.model";
import CategoryModel from "../../modules/course/category.model";
import DepartmentModel from "../../modules/course/department.model";
import { syncModulesAndLessons } from "../../modules/course/courseContent.service";

// Placeholder: replace with real lesson videos from the instructor screens.
const VIDEO = "https://www.youtube.com/embed/dQw4w9WgXcQ";
const LEVELS = ["Beginner", "Beginner", "Intermediate", "Intermediate", "Advanced"];

// [category, department, instructor, 5 course names]
const CATALOG: [string, string, string, string[]][] = [
  [
    "Web Development",
    "Computer Science",
    "Ayesha Khan",
    [
      "HTML and CSS Foundations",
      "Modern JavaScript",
      "React from the Ground Up",
      "Node.js and Express APIs",
      "Full-Stack Apps with Next.js",
    ],
  ],
  [
    "AI and Machine Learning",
    "Artificial Intelligence",
    "Bilal Ahmed",
    [
      "Python for Machine Learning",
      "Math for Machine Learning",
      "Supervised Learning in Practice",
      "Neural Networks and Deep Learning",
      "Natural Language Processing",
    ],
  ],
  [
    "Data Science",
    "Data Science",
    "Sana Malik",
    [
      "Data Analysis with Pandas",
      "SQL for Analysts",
      "Data Visualisation",
      "Applied Statistics",
      "End-to-End Data Projects",
    ],
  ],
  [
    "Programming",
    "Software Engineering",
    "Usman Tariq",
    [
      "Programming Fundamentals in Java",
      "Object-Oriented Design",
      "Data Structures",
      "Algorithms and Problem Solving",
      "Clean Code and Testing",
    ],
  ],
  [
    "Cloud and DevOps",
    "Information Technology",
    "Hamza Sheikh",
    [
      "Linux Command Line",
      "Git and GitHub Workflow",
      "Docker Essentials",
      "CI/CD Pipelines",
      "Deploying to the Cloud",
    ],
  ],
  [
    "Cyber Security",
    "Cyber Security",
    "Mariam Raza",
    [
      "Security Fundamentals",
      "Network Security",
      "Secure Web Development",
      "Practical Cryptography",
      "Incident Response",
    ],
  ],
  [
    "Graphic Design",
    "Arts and Design",
    "Zara Siddiqui",
    [
      "Design Principles",
      "Figma for Beginners",
      "UI Design Systems",
      "UX Research Basics",
      "Portfolio Design",
    ],
  ],
  [
    "Business",
    "Business School",
    "Fahad Ali",
    [
      "Entrepreneurship Basics",
      "Digital Marketing",
      "Project Management",
      "Freelancing Foundations",
      "Communication for Professionals",
    ],
  ],
];

const buildCourse = (name: string, category: string, index: number) => ({
  name,
  description: `${name}: a practical ${category} course with short lessons and hands-on exercises.`,
  price: 0,
  level: LEVELS[index],
  durationHours: 6 + index * 2,
  demoUrl: VIDEO,
  thumbnail: { public_id: "", url: "" },
  status: "Published" as const,
  benefits: [{ title: `Build confidence in ${name}` }, { title: "Certificate of completion" }],
  prerequisites: [{ title: index < 2 ? "None" : `Basic knowledge of ${category}` }],
});

const buildLessons = (name: string) =>
  [
    ["Getting Started", `Introduction to ${name}`],
    ["Core Concepts", "Key ideas, with examples"],
    ["Practice", "Guided exercise"],
  ].map(([videoSection, title]) => ({
    title,
    description: `${title} (${name}).`,
    videoSection,
    videoUrl: VIDEO,
    videoLength: 12,
    videoPlayer: "youtube",
    links: [],
    suggestion: "",
    questions: [],
  }));

const emailFor = (name: string) =>
  `${name.toLowerCase().replace(/\s+/g, ".")}@catalog.ledger.example`;

const findOrCreate = async (model: any, name: string) =>
  (await model.findOne({ name })) || model.create({ name });

const run = async () => {
  if (!process.argv.includes("--yes")) {
    for (const [category, , instructor, names] of CATALOG) {
      await new userModel({
        name: instructor,
        email: emailFor(instructor),
        role: "instructor",
      }).validate();
      for (const [i, name] of names.entries())
        await new CourseModel(buildCourse(name, category, i)).validate();
    }
    console.log("Check passed: 8 instructors, 40 courses. Nothing written. Add --yes to write.");
    return;
  }

  const password = process.env.SEED_PASSWORD || "";
  if (password.length < 8) throw new Error("Set SEED_PASSWORD (at least 8 characters)");
  if (!process.env.DB_URL) throw new Error("Set DB_URL");

  await mongoose.connect(process.env.DB_URL);
  console.log(
    `Database "${mongoose.connection.name}" has ${await userModel.countDocuments()} users`
  );

  let added = 0;
  for (const [categoryName, departmentName, instructorName, names] of CATALOG) {
    const category = await findOrCreate(CategoryModel, categoryName);
    const department = await findOrCreate(DepartmentModel, departmentName);
    const email = emailFor(instructorName);
    const instructor =
      (await userModel.findOne({ email })) ||
      (await userModel.create({
        name: instructorName,
        email,
        password,
        role: "instructor",
        isVerified: true,
        department: department._id,
      }));

    for (const [i, name] of names.entries()) {
      if (await CourseModel.exists({ name })) continue;
      const course = await CourseModel.create({
        ...buildCourse(name, categoryName, i),
        category: category._id,
        department: department._id,
        instructor: instructor._id,
      });
      await syncModulesAndLessons(course._id, buildLessons(name));
      added++;
    }
    console.log(`${instructorName}: done`);
  }
  console.log(`Added ${added} courses.`);

  if (process.env.REDIS_URL) {
    const redis = new Redis(process.env.REDIS_URL);
    await redis.del("allCourses");
    redis.disconnect();
    console.log("Course list cache cleared.");
  }
  await mongoose.disconnect();
};

run().then(
  () => process.exit(0),
  (error) => {
    console.error(error.message);
    process.exit(1);
  }
);
