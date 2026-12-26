import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import connectDB from "../../utils/db";
import userModel from "../../modules/user/user.model";
import CourseModel from "../../modules/course/course.model";
import CategoryModel from "../../modules/course/category.model";
import DepartmentModel from "../../modules/course/department.model";
import { syncModulesAndLessons } from "../../modules/course/courseContent.service";

//   npm run seed               only the admin account
//   npm run seed -- --demo     also demo instructor + student, categories,
//                              departments and three sample courses (dev only)
const DEMO = process.argv.slice(2).includes("--demo");

const ADMIN_EMAIL = "admin@ledger.dev";
const ADMIN_PASSWORD = "admin1234";

// DEV ONLY demo accounts so you can test each role locally.
// Never seed these into a deployed database.
const INSTRUCTOR_EMAIL = "instructor@ledger.dev";
const STUDENT_EMAIL = "student@ledger.dev";
const DEMO_PASSWORD = "demo1234";

// The demo instructor's department. Their sample course is in it too.
const DEMO_INSTRUCTOR_DEPARTMENT = "Computer Science";

const sampleCourses = [
  {
    name: "Complete Web Development with the MERN Stack",
    description:
      "Build and ship full-stack apps with MongoDB, Express, React, and Node — from your first route to a deployed project.",
    price: 49,
    estimatedPrice: 129,
    tags: "Programming",
    department: "Computer Science",
    level: "Beginner",
    demoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    status: "Published",
    thumbnail: { public_id: "", url: "" },
    benefits: [
      { title: "Lifetime access to all lessons" },
      { title: "Certificate of completion" },
      { title: "Downloadable source code" },
    ],
    prerequisites: [{ title: "Basic HTML, CSS, and JavaScript" }],
    courseData: [
      {
        title: "Setting up your development environment",
        description: "Install Node.js, VS Code, and the tools you'll use throughout the course.",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        videoSection: "Getting Started",
        videoLength: 12,
        videoPlayer: "youtube",
        links: [],
        suggestion: "",
        questions: [],
      },
      {
        title: "Building your first Express server",
        description: "Create routes, middleware, and connect to MongoDB.",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        videoSection: "Backend Basics",
        videoLength: 24,
        videoPlayer: "youtube",
        links: [],
        suggestion: "",
        questions: [],
      },
    ],
  },
  {
    name: "Digital Marketing Fundamentals",
    description:
      "Learn SEO, social media strategy, and paid ads well enough to run a real campaign from scratch.",
    price: 39,
    estimatedPrice: 89,
    tags: "Digital Marketing",
    department: "Business School",
    level: "Beginner",
    demoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    status: "Published",
    thumbnail: { public_id: "", url: "" },
    benefits: [{ title: "Real campaign templates" }, { title: "Access to private community" }],
    prerequisites: [{ title: "None — start from zero" }],
    courseData: [
      {
        title: "How search engines actually rank pages",
        description: "The fundamentals of SEO, explained without the jargon.",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        videoSection: "SEO Basics",
        videoLength: 18,
        videoPlayer: "youtube",
        links: [],
        suggestion: "",
        questions: [],
      },
    ],
  },
  {
    name: "UI/UX Design for Developers",
    description:
      "You don't need to be a designer to make things that don't look terrible. Learn the rules that matter.",
    price: 35,
    tags: "Graphic Design",
    department: "Arts & Design",
    level: "Intermediate",
    demoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    status: "Published",
    thumbnail: { public_id: "", url: "" },
    benefits: [{ title: "Figma starter kit included" }],
    prerequisites: [{ title: "Comfortable writing HTML/CSS" }],
    courseData: [
      {
        title: "Typography and spacing that doesn't look like a template",
        description: "Type pairing, scale, and the 8px grid.",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        videoSection: "Foundations",
        videoLength: 15,
        videoPlayer: "youtube",
        links: [],
        suggestion: "",
        questions: [],
      },
    ],
  },
];

const seed = async () => {
  await connectDB();

  // 1. Create (or find) the admin user
  let admin = await userModel.findOne({ email: ADMIN_EMAIL });
  if (!admin) {
    admin = await userModel.create({
      name: "Admin",
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: "admin",
      isVerified: true,
    });
    console.log(`Created admin user: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  } else if (admin.role !== "admin") {
    admin.role = "admin";
    await admin.save();
    console.log(`Promoted existing user ${ADMIN_EMAIL} to admin`);
  } else {
    console.log(`Admin user already exists: ${ADMIN_EMAIL}`);
  }

  if (!DEMO) {
    console.log("\nSeed complete. Log in with:");
    console.log(`  Email:    ${ADMIN_EMAIL}`);
    console.log(`  Password: ${ADMIN_PASSWORD}`);
    console.log("(change this password once you've logged in)");
    console.log("For demo users and sample courses (dev only): npm run seed -- --demo");
    await mongoose.disconnect();
    process.exit(0);
  }

  // 2. Create demo instructor + student (dev only, --demo)
  const demoUsers = [
    { name: "Demo Instructor", email: INSTRUCTOR_EMAIL, role: "instructor" as const },
    { name: "Demo Student", email: STUDENT_EMAIL, role: "student" as const },
  ];
  const created: Record<string, any> = {};
  for (const demo of demoUsers) {
    let demoUser = await userModel.findOne({ email: demo.email });
    if (!demoUser) {
      demoUser = await userModel.create({
        ...demo,
        password: DEMO_PASSWORD,
        isVerified: true,
      });
      console.log(`Created ${demo.role}: ${demo.email} / ${DEMO_PASSWORD}`);
    }
    created[demo.role] = demoUser;
  }

  // 3. Create (or find) a Category for each sample course's tag
  const categoryByTag: Record<string, any> = {};
  for (const course of sampleCourses) {
    if (categoryByTag[course.tags]) continue;
    let category = await CategoryModel.findOne({ name: course.tags });
    if (!category) {
      category = await CategoryModel.create({ name: course.tags });
      console.log(`Created category: ${course.tags}`);
    }
    categoryByTag[course.tags] = category;
  }

  // 3b. Create (or find) the sample departments, and put the demo instructor
  // in one (only if they have none yet - an admin's choice is kept).
  const departmentByName: Record<string, any> = {};
  const departmentNames = new Set([
    DEMO_INSTRUCTOR_DEPARTMENT,
    ...sampleCourses.map((c) => c.department),
  ]);
  for (const name of departmentNames) {
    let department = await DepartmentModel.findOne({ name });
    if (!department) {
      department = await DepartmentModel.create({ name });
      console.log(`Created department: ${name}`);
    }
    departmentByName[name] = department;
  }
  if (!created.instructor.department) {
    created.instructor.department = departmentByName[DEMO_INSTRUCTOR_DEPARTMENT]._id;
    await created.instructor.save();
    console.log(`Put ${created.instructor.name} in department: ${DEMO_INSTRUCTOR_DEPARTMENT}`);
  }

  // 4. Create sample courses (skip any that already exist by name).
  // The first course belongs to the demo instructor; the rest are unassigned,
  // which lets you test "instructor can edit own course but not others".
  for (const [index, course] of sampleCourses.entries()) {
    const owner = index === 0 ? created.instructor._id : undefined;
    const { tags, department: departmentName, ...courseFields } = course;
    const category = categoryByTag[tags];
    const department = departmentByName[departmentName];

    const exists = await CourseModel.findOne({ name: course.name });
    if (exists) {
      let changed = false;
      if (owner && !exists.instructor) {
        exists.instructor = owner;
        changed = true;
      }
      if (!exists.category) {
        exists.category = category._id;
        changed = true;
      }
      if (!exists.department) {
        exists.department = department._id;
        changed = true;
      }
      if (changed) {
        await exists.save();
        console.log(`Updated existing course: ${course.name}`);
      } else {
        console.log(`Skipping (already exists): ${course.name}`);
      }
      continue;
    }
    const { courseData, ...courseFieldsNoLessons } = courseFields;
    const newCourse = await CourseModel.create({
      ...courseFieldsNoLessons,
      status: courseFieldsNoLessons.status as "Published",
      category: category._id,
      department: department._id,
      instructor: owner,
    });
    await syncModulesAndLessons(newCourse._id, courseData);
    console.log(`Created course: ${course.name}`);
  }

  console.log("\nSeed complete. Log in with:");
  console.log(`  Email:    ${ADMIN_EMAIL}`);
  console.log(`  Password: ${ADMIN_PASSWORD}`);
  console.log("(change this password once you've logged in)");
  console.log(`Demo instructor: ${INSTRUCTOR_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`Demo student:    ${STUDENT_EMAIL} / ${DEMO_PASSWORD}`);

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
